"""Opt-in Neon proof in disposable namespaces; never seeds or drops existing schemas.

Run from backend with --expected-host and --expected-database. Credentials are read
from .env.neon (ignored by git). Only schemas created by this invocation are removed.
The loopback identity process is temporary development, not final hosting.
"""
import argparse
import json
import os
from pathlib import Path
import secrets
import shutil
import socket
import subprocess
import sys
import time
from urllib.parse import urlsplit
import uuid

import httpx
import psycopg
from psycopg import sql
from dotenv import dotenv_values

ROOT = Path(__file__).resolve().parents[2]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--expected-host', required=True)
    parser.add_argument('--expected-database', required=True)
    args = parser.parse_args()
    url = dotenv_values(ROOT / 'backend/.env.neon').get('DATABASE_URL', '')
    target = urlsplit(url)
    if target.scheme not in ('postgres', 'postgresql') or target.hostname != args.expected_host or target.path[1:] != args.expected_database:
        raise SystemExit('Target guard rejected the configuration. No writes executed.')
    nonce = uuid.uuid4().hex[:16]
    schemas = ['eleva_probe_' + nonce, 'eleva_auth_probe_' + nonce]
    created, checks, accounts = [], [], {}
    process = None
    runtime = ROOT / '.eleva-local'
    runtime.mkdir(exist_ok=True)
    receipt = {'scope': 'synthetic integration in disposable Neon schemas', 'checks': checks,
               'hosting': 'temporary local development identity/API; PostgreSQL hosted by Neon',
               'groq_live': False, 'email_sent': False, 'cleanup': False}
    with psycopg.connect(url, autocommit=True, connect_timeout=15) as control, (runtime / 'postgres-proof.log').open('w', encoding='utf-8') as log:
        baseline = control.execute("SELECT tablename FROM pg_tables WHERE schemaname='neon_auth' ORDER BY tablename").fetchall()
        try:
            for schema in schemas:
                # No IF NOT EXISTS: a collision must stop rather than claim another namespace.
                control.execute(sql.SQL('CREATE SCHEMA {}').format(sql.Identifier(schema)))
                created.append(schema)
            os.environ.update(ELEVA_ENV='development', DATABASE_URL=url, DATABASE_SCHEMA=schemas[0],
                              ENABLE_TEST_IDENTITIES='false', GROQ_API_KEY='', AI_ALLOW_SYNTHETIC='true',
                              AUTH_INTERNAL_URL='')
            # Use a free loopback port, not the regular development identity service.
            with socket.socket() as sock:
                sock.bind(('127.0.0.1', 0))
                port = sock.getsockname()[1]
            auth_origin = f'http://127.0.0.1:{port}'
            os.environ['AUTH_BASE_URL'] = auth_origin
            identity_env = {**os.environ, 'NODE_ENV': 'development', 'BETTER_AUTH_URL': auth_origin,
                            'BETTER_AUTH_SECRET': secrets.token_urlsafe(48), 'DATABASE_SCHEMA': schemas[1],
                            # Synthetic accounts only: never inherit the operator's email sender or policy.
                            'HOST': '127.0.0.1', 'PORT': str(port), 'EMAIL_TRANSPORT': 'disabled', 'SMTP_HOST': '',
                            'MAIL_FROM': '', 'SMTP_FROM': '', 'REGISTRATION_OPEN': 'true',
                            'TRUSTED_ORIGINS': 'http://localhost:8081,alfabeta://'}
            node = shutil.which('node')
            subprocess.run([node, 'migrate-postgres.mjs', '--expected-host', args.expected_host,
                            '--expected-database', args.expected_database, '--apply'],
                           cwd=ROOT / 'identity', env=identity_env, stdout=log, stderr=log, check=True, timeout=90)
            print('Identity migrations passed in isolated PostgreSQL schema.', flush=True)
            subprocess.run([sys.executable, '-m', 'alembic', 'upgrade', 'head'], cwd=ROOT / 'backend',
                           env=os.environ.copy(), stdout=log, stderr=log, check=True, timeout=90)
            checks.append('Full Alembic chain and real Better Auth PostgreSQL migrations')
            print('Application migrations passed in isolated PostgreSQL schema.', flush=True)
            process = subprocess.Popen([node, 'server.mjs'], cwd=ROOT / 'identity', env=identity_env,
                                       stdout=log, stderr=log,
                                       creationflags=subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0)
            for _ in range(40):
                try:
                    if httpx.get(auth_origin + '/__eleva/health', timeout=1).status_code == 200:
                        break
                except httpx.HTTPError:
                    pass
                if process.poll() is not None: raise RuntimeError('identity_start_failed')
                time.sleep(0.5)
            else: raise RuntimeError('identity_start_timeout')
            from fastapi.testclient import TestClient
            from sqlalchemy import select
            from app.main import app
            from app.core.database import SessionLocal, engine
            from app.features import models as m
            sessions = {}
            for label in ('A', 'B', 'P', 'Q'):
                result = httpx.post(auth_origin + '/api/auth/sign-up/email', timeout=20,
                    json={'name': 'Synthetic adult ' + label, 'email': f'{label.lower()}-{nonce}@example.invalid',
                          'password': secrets.token_urlsafe(24)})
                assert result.status_code == 200, 'postgres_signup_failed'
                accounts[label] = result.json()['user']['id']
                sessions[label] = {'Authorization': 'Bearer ' + result.json()['token']}

            def request(client, label, method, path, body=None, key=None):
                return client.request(method, path, headers={**sessions[label], 'Idempotency-Key': key or str(uuid.uuid4())}, json=body)

            with TestClient(app) as client:
                for label in accounts:
                    r = request(client, label, 'PATCH', '/me', {'display_name': 'Synthetic adult ' + label,
                                'profession': 'teacher' if label in ('P', 'Q') else 'guardian'})
                    assert r.status_code == 200, 'profile_failed'
                checks.append('Four real Better Auth accounts and FastAPI session introspection using Neon')
                sid = None
                for label in ('A', 'B'):
                    key = str(uuid.uuid4())
                    body = {'name': 'Synthetic student ' + label, 'supports': []}
                    r = request(client, label, 'POST', '/students', body, key)
                    assert r.status_code == 201, 'student_create_failed'
                    repeated = request(client, label, 'POST', '/students', body, key)
                    assert repeated.json()['id'] == r.json()['id'], 'retry_duplicated_student'
                    if label == 'A': sid = r.json()['id']
                assert len(request(client, 'A', 'GET', '/students').json()) == 1
                for label in ('B', 'P', 'Q'):
                    assert request(client, label, 'GET', f'/students/{sid}/report').status_code == 404
                invite = request(client, 'A', 'POST', f'/students/{sid}/invitations', {'role': 'teacher', 'recipient_id': accounts['P']}).json()
                assert request(client, 'Q', 'POST', '/invitations/accept', {'token': invite['token']}).status_code == 409
                assert request(client, 'P', 'POST', '/invitations/accept', {'token': invite['token']}).status_code == 200
                checks.append('Isolation, explicit recipient grants, forbidden invitation acceptance, retry without duplication')
                assessment = request(client, 'P', 'POST', f'/students/{sid}/assessments', {
                    'instrument': 'synthetic-integration-v1', 'synthetic': True,
                    'evidence': [{'item': 'som-inicial', 'response': 'A', 'support': 'Synthetic only'}]})
                assert assessment.status_code == 200, 'assessment_failed'
                with SessionLocal.begin() as db:
                    db.add(m.Content(id='probe-activity', author_id=accounts['P'], kind='activity',
                        title='Synthetic PostgreSQL proof', status='synthetic', body={
                            'instructions': 'Technical test only.', 'items': [
                                {'id': 'item-1', 'prompt': 'Select A', 'choices': ['A', 'B'], 'answer': 0, 'reading_allowed': True}]}))
                task = request(client, 'A', 'POST', f'/students/{sid}/assignments', {'content_id': 'probe-activity'}).json()
                attempt = request(client, 'A', 'POST', f"/students/{sid}/assignments/{task['id']}/start", {}).json()
                path = f"/students/{sid}/attempts/{attempt['id']}"
                assert request(client, 'A', 'POST', path + '/finish', {'version': 1}).status_code == 422
                assert request(client, 'A', 'POST', path + '/responses', {'version': 1, 'item_id': 'item-1', 'choice': 0}).status_code == 200
                assert request(client, 'A', 'POST', path + '/finish', {'version': 2}).status_code == 200
                assert request(client, 'A', 'POST', f'/students/{sid}/observations', {'context': 'Synthetic oral activity', 'text': 'Fictitious adult observation.'}).status_code == 200
                report = request(client, 'P', 'GET', f'/students/{sid}/report').json()
                assert report['completed_tasks'] == 1 and report['observations'] == 1 and report['comparable_results'][0]['correct'] == 1
                checks.append('Assessment, response, completion validation and report calculated from persisted events')
                assert request(client, 'A', 'POST', f'/students/{sid}/analyses', {}).status_code == 503
                assert request(client, 'A', 'GET', f'/students/{sid}/history').status_code == 200
            engine.dispose()  # Force reopening real PostgreSQL connections, no in-memory persistence.
            with TestClient(app) as reopened:
                after = request(reopened, 'P', 'GET', f'/students/{sid}/report').json()
                assert after['completed_tasks'] == report['completed_tasks']
                grants = request(reopened, 'A', 'GET', f'/students/{sid}/grants').json()
                gid = next(g['id'] for g in grants if g['adult_id'] == accounts['P'])
                assert request(reopened, 'A', 'DELETE', f'/students/{sid}/grants/{gid}').status_code == 200
                assert request(reopened, 'P', 'GET', f'/students/{sid}/report').status_code == 404
                assert httpx.post(auth_origin + '/api/auth/sign-out', headers=sessions['Q'], json={}, timeout=15).status_code == 200
                assert request(reopened, 'Q', 'GET', '/students').status_code == 401
                checks.append('Reopened PostgreSQL connections preserve progress; revocation and logout immediately block access; AI failure preserves core')
            engine.dispose()
            assert baseline == control.execute("SELECT tablename FROM pg_tables WHERE schemaname='neon_auth' ORDER BY tablename").fetchall()
            checks.append('Existing neon_auth schema untouched')
            receipt['passed'] = True
        except Exception as error:
            receipt.update(passed=False, failure_type=type(error).__name__)
            # Exception text may contain provider URLs/SQL parameters; keep it in private local logs.
            import traceback
            traceback.print_exc(file=log)
            print('PostgreSQL proof incomplete; inspect private .eleva-local/postgres-proof.log.', flush=True)
        finally:
            if process:
                process.terminate()
                process.wait(timeout=15)
            for schema in reversed(created):
                control.execute(sql.SQL('DROP SCHEMA {} CASCADE').format(sql.Identifier(schema)))
            receipt['cleanup'] = True
            path = ROOT / 'Eleva V2/evidencias/postgres-live.json'
            path.write_text(json.dumps(receipt, indent=2) + '\n', encoding='utf-8')
            print(json.dumps(receipt), flush=True)
    if not receipt.get('passed'): raise SystemExit(1)


if __name__ == '__main__': main()
