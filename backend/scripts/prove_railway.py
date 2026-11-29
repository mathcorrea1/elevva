"""Opt-in live authoring proof with the authorized adult account; never student data.

Reads ignored operator credentials, restores the user's original profession and
logs out. Does not publish lessons, seed students, provision or change billing.
"""
import argparse
import hashlib
import json
import getpass
import sys
from pathlib import Path
import uuid
import httpx

ROOT = Path(__file__).resolve().parents[2]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--live-ai', action='store_true', required=True)
    parser.parse_args()
    account = json.loads((ROOT / '.eleva-local/railway/owner.local.json').read_text(encoding='utf-8'))
    base = account['base_url']
    if base != 'https://web-production-56933b0d.up.railway.app':
        raise SystemExit('Unexpected deployment origin; no credential submitted.')
    if not account.get('password'):
        if not sys.stdin.isatty():
            raise SystemExit('Run from an interactive terminal to enter the account password privately. Never send it in chat.')
        account['password'] = getpass.getpass('Senha da conta adulta (nao sera gravada): ')
    receipt = {'scope': 'adult-operated real Railway integrations; no student data submitted', 'checks': {}}
    expected = hashlib.sha256((ROOT / 'backend/ia/instrucoes-criacao.md').read_text(encoding='utf-8').encode()).hexdigest()
    original = None
    with httpx.Client(base_url=base, timeout=65) as client:
        signed = client.post('/api/auth/sign-in/email', json={k: account[k] for k in ('email', 'password')})
        if signed.status_code != 200:
            raise SystemExit(f'Adult login not ready: HTTP {signed.status_code}. No AI request executed.')
        headers = {'Authorization': 'Bearer ' + signed.json()['token']}
        try:
            response = client.get('/api/me', headers=headers)
            response.raise_for_status()
            original = response.json()
            receipt['checks']['verified_adult_login'] = True
            if original['profession'] != 'teacher':
                response = client.patch('/api/me', headers=headers, json={
                    'display_name': original['display_name'], 'profession': 'teacher'})
                response.raise_for_status()
            response = client.post('/api/ai/lesson-generations',
                headers={**headers, 'Idempotency-Key': str(uuid.uuid4())}, json={
                    'objective': 'Teste tecnico adulto e inteiramente ficticio: criar duas atividades de selecao e ordenacao de silabas sobre um jardim, sem estudantes reais.',
                    'literacy_level': 'silabico-com-valor', 'mechanics': ['single', 'order'],
                    'activity_count': 2, 'privacy_confirmed': True})
            response.raise_for_status()
            result = response.json()
            receipt['authoring'] = {k: result.get(k) for k in (
                'status', 'origin', 'model', 'request_id', 'prompt_version', 'created_at', 'usage')}
            receipt['checks']['deployed_prompt_matches_workspace'] = result['prompt_version'] == expected
            receipt['checks']['completed_live_generation'] = result['status'] == 'completed' and result['origin'] == 'live'
            if result.get('result'):
                screens = result['result']['lesson']['screens']
                receipt['checks']['complete_lesson_sequence'] = [s['type'] for s in screens] == ['text','activity','activity','completion']
                receipt['checks']['requested_mechanics'] = {s['question']['kind'] for s in screens if s['question']} == {'single','order'}
                receipt['checks']['human_review_required'] = result['result']['review_required'] is True
            receipt['published'] = False
        finally:
            if original and original['profession'] != 'teacher':
                restored = client.patch('/api/me', headers=headers, json={
                    'display_name': original['display_name'], 'profession': original['profession']})
                receipt['checks']['original_profession_restored'] = restored.status_code == 200
            signed_out = client.post('/api/auth/sign-out', headers={**headers, 'Origin': base}, json={})
            receipt['checks']['logout_revokes_session'] = signed_out.status_code == 200 and client.get('/api/me', headers=headers).status_code == 401
            target = ROOT / 'Eleva V2/evidencias/railway-authoring-v2.json'
            target.write_text(json.dumps(receipt, indent=2) + '\n', encoding='utf-8')
            print(json.dumps(receipt))
    if not all(receipt['checks'].values()): raise SystemExit(1)


if __name__ == '__main__': main()
