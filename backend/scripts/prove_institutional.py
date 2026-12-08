"""Opt-in synthetic institutional proof against the existing demonstration deployment.

Creates a separate test school/class and students. Reads ignored operator accounts,
never emails, publishes lessons, prints passwords or edits existing school memberships.
"""
import argparse
import json
from pathlib import Path
from datetime import datetime, timezone
import uuid
import httpx

ROOT = Path(__file__).resolve().parents[2]
ORIGIN = 'https://web-production-56933b0d.up.railway.app'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--expected-origin', required=True)
    parser.add_argument('--apply', required=True, action='store_true')
    args = parser.parse_args()
    if args.expected_origin != ORIGIN:
        raise SystemExit('Unexpected origin; no credentials submitted.')
    accounts = json.loads((ROOT / '.eleva-local/railway/demo-accounts.local.json').read_text())
    assert all(accounts[k]['email'].endswith('.demo@eleva.example.invalid') for k in 'GPQB')
    run = uuid.uuid4().hex[:10]
    tokens, checks, cards = {}, {}, {}
    with httpx.Client(base_url=ORIGIN, timeout=45) as client:
        def req(actor, method, path, body=None, expected=200, key=None):
            headers = {'Authorization': 'Bearer ' + tokens[actor]} if actor in tokens else {}
            headers['Origin'] = ORIGIN
            headers['Idempotency-Key'] = 'institutional-proof:' + run + ':' + (key or str(uuid.uuid4()))
            result = client.request(method, '/api' + path, headers=headers, json=body)
            if result.status_code != expected:
                raise RuntimeError(f'{method} {path}: HTTP {result.status_code}; expected {expected}')
            return result.json()

        try:
            health = req(None, 'GET', '/health/ready')
            assert health['environment'] == 'demo' and health['capabilities']['student_password_login']
            for actor in 'GPQB':
                signed = req(None, 'POST', '/auth/sign-in/email',
                             {k: accounts[actor][k] for k in ('email', 'password')})
                tokens[actor] = signed['token']
                client.cookies.clear()
            school = req('G', 'POST', '/schools', {'name': 'Verificação técnica ' + run})['id']
            room = req('G', 'POST', '/classrooms', {'school_id': school, 'name': 'Turma de verificação'})['id']
            req('G', 'POST', f'/schools/{school}/staff', {'adult_id': accounts['P']['id'], 'role': 'teacher', 'active': True})
            req('G', 'POST', f'/classrooms/{room}/teacher', {'adult_id': accounts['P']['id']})
            teacher_csv = {'csv': f"identificador;turma;titular\n{accounts['Q']['id']};Turma de verificação;não\n"}
            preview = req('G', 'POST', f'/schools/{school}/teacher-imports/preview', teacher_csv)
            assert preview['summary']['new'] == 1
            req('G', 'POST', f'/schools/{school}/teacher-imports', teacher_csv)
            checks['teacher_import_existing_subject'] = True
            sheet = {'csv': 'referencia;nome;nascimento;turma\nTEST-A;Aluno de verificação A;;Turma de verificação\nTEST-B;Aluno de verificação B;;Turma de verificação\n'}
            preview = req('G', 'POST', f'/schools/{school}/imports/preview', sheet)
            assert preview['summary']['new'] == 2
            imported = req('G', 'POST', f'/schools/{school}/imports', sheet, key='import')
            replay = req('G', 'POST', f'/schools/{school}/imports', sheet, key='import')
            assert replay == imported and len(imported['created']) == 2
            sid = imported['created'][0]['id']
            second = imported['created'][1]['id']
            req('P', 'GET', f'/students/{sid}')
            req('B', 'GET', f'/students/{sid}/report', expected=404)
            req('Q', 'GET', f'/students/{sid}/report', expected=404)
            checks['student_import_retry_and_isolation'] = True
            card = req('P', 'POST', f'/students/{sid}/credentials')
            req('P', 'POST', f'/students/{sid}/credentials', expected=409)
            cards[sid] = card
            signed = req(None, 'POST', '/learner/login', {k: card[k] for k in ('username', 'password')})
            tokens['L'] = signed['token']; client.cookies.clear()
            req('L', 'GET', '/learner/me')
            req('L', 'GET', '/students', expected=401)
            checks['real_identity_student_password_and_restricted_session'] = True
            renewed = req('P', 'POST', f'/students/{sid}/credentials/reset', {}, key='reset')
            replay = req('P', 'POST', f'/students/{sid}/credentials/reset', {}, key='reset')
            assert renewed['password'] and replay['password'] is None
            req('L', 'GET', '/learner/me', expected=401)
            req(None, 'POST', '/learner/login', {k: card[k] for k in ('username', 'password')}, expected=401)
            signed = req(None, 'POST', '/learner/login', {k: renewed[k] for k in ('username', 'password')})
            tokens['L'] = signed['token']; client.cookies.clear(); cards[sid] = renewed
            checks['reset_retry_does_not_change_password_and_revokes_session'] = True
            batch = req('G', 'POST', f'/schools/{school}/imports/credentials', {'student_ids': [second]}, key='batch')
            assert batch['items'][0]['status'] == 'created'
            cards[second] = batch['items'][0]
            req('G', 'POST', f'/schools/{school}/staff', {'adult_id': accounts['P']['id'], 'role': 'teacher', 'active': False})
            req('P', 'GET', f'/students/{sid}', expected=404)
            req('P', 'GET', f'/students/{sid}/report', expected=404)
            req('L', 'GET', '/learner/me', expected=401)
            # The original P0: a later import must not grant access back to the former teacher.
            later = req('G', 'POST', f'/schools/{school}/imports',
                        {'csv': 'referencia;nome;nascimento;turma\nTEST-C;Aluno de verificação C;;Turma de verificação\n'})
            later_id = later['created'][0]['id']
            req('P', 'GET', f'/students/{later_id}', expected=404)
            req('P', 'GET', f'/students/{later_id}/report', expected=404)
            req('G', 'GET', f'/students/{sid}/report')
            checks['institution_revocation_and_later_import_do_not_restore_access'] = True
            (ROOT / '.eleva-local/railway/institutional-proof-cards.local.json').write_text(
                json.dumps({'school_id': school, 'cards': cards}, ensure_ascii=False, indent=2), encoding='utf-8')
            receipt = {'at': datetime.now(timezone.utc).isoformat(), 'scope': 'Synthetic isolated scenario on authorized demo deployment',
                       'checks': checks, 'passed': all(checks.values()), 'email_sent': False,
                       'private_cards_file': '.eleva-local/railway/institutional-proof-cards.local.json'}
            (ROOT / 'Eleva V2/evidencias/deploy-2026-12-08-institutional.json').write_text(json.dumps(receipt, indent=2), encoding='utf-8')
            print(json.dumps(receipt), flush=True)
        finally:
            for actor, token in tokens.items():
                endpoint = '/api/learner/logout' if actor == 'L' else '/api/auth/sign-out'
                client.post(endpoint, headers={'Authorization': 'Bearer ' + token, 'Origin': ORIGIN}, json={})


if __name__ == '__main__':
    main()
