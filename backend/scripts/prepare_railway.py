"""Generate ignored Railway configuration files; never provisions, deploys or prints secrets."""
import argparse
import json
from pathlib import Path
import secrets
from urllib.parse import urlsplit
from dotenv import dotenv_values, set_key

ROOT = Path(__file__).resolve().parents[2]

def https_origin(value):
    u = urlsplit(value)
    if u.scheme != 'https' or not u.hostname or u.hostname in ('localhost', '127.0.0.1', '::1') or u.username or u.password or u.path not in ('', '/') or u.query or u.fragment:
        raise argparse.ArgumentTypeError('Use the public HTTPS origin, without path, credentials or query.')
    return value.rstrip('/')

def main():
    p = argparse.ArgumentParser(description=__doc__)
    mode = p.add_mutually_exclusive_group(required=True)
    mode.add_argument('--web-url', type=https_origin)
    mode.add_argument('--railway-references', action='store_true', help='Use Railway variable references; requires service named web and a generated domain.')
    args = p.parse_args()
    web_url = args.web_url or 'https://${{web.RAILWAY_PUBLIC_DOMAIN}}'
    output = ROOT / '.eleva-local/railway'
    output.mkdir(parents=True, exist_ok=True)
    neon = dotenv_values(ROOT / 'backend/.env.neon').get('DATABASE_URL', '')
    db = urlsplit(neon)
    if db.scheme not in ('postgres', 'postgresql') or not db.hostname or not db.path.strip('/'):
        raise SystemExit('Configure DATABASE_URL in backend/.env.neon. No configuration generated.')
    backend = dotenv_values(ROOT / 'backend/.env')
    identity = dotenv_values(ROOT / 'identity/.env')
    existing = dotenv_values(output / 'identity.env')
    secret = existing.get('BETTER_AUTH_SECRET') or secrets.token_urlsafe(48)
    learner_secret = dotenv_values(output / 'api.env').get('LEARNER_ACCESS_SECRET') or secrets.token_urlsafe(48)
    overrides = {
        'web': {'EXPO_PUBLIC_API_URL': web_url + '/api', 'EXPO_PUBLIC_AUTH_URL': web_url},
        'api': {'DATABASE_URL': neon, 'AUTH_BASE_URL': web_url, 'CORS_ORIGINS': web_url,
                'GROQ_API_KEY': backend.get('GROQ_API_KEY', ''), 'LEARNER_ACCESS_SECRET': learner_secret},
        'identity': {'DATABASE_URL': neon, 'DATABASE_EXPECTED_HOST': db.hostname,
                     'DATABASE_EXPECTED_NAME': db.path.strip('/'), 'BETTER_AUTH_SECRET': secret,
                     'BETTER_AUTH_URL': web_url, 'TRUSTED_ORIGINS': web_url + ',alfabeta://',
                     'RESEND_API_KEY': identity.get('RESEND_API_KEY', ''),
                     'MAIL_FROM': identity.get('MAIL_FROM') or identity.get('SMTP_FROM') or existing.get('MAIL_FROM') or ''},
    }
    for service, values in overrides.items():
        target = output / (service + '.env')
        # Preserve any previously supplied cloud-only options, including an isolated Libras URL.
        prior = dotenv_values(target) if target.exists() else {}
        template = dotenv_values(ROOT / 'deployment' / f'.env.{service}.example')
        target.touch(exist_ok=True)
        for name, value in {**template, **prior, **values}.items():
            set_key(target, name, value or '')
    android = output / 'android.env'
    android.touch(exist_ok=True)
    # Railway references are interpreted by Railway only, never by Expo on this computer.
    if args.web_url:
        for name, value in {'EXPO_PUBLIC_API_URL': web_url + '/api', 'EXPO_PUBLIC_AUTH_URL': web_url}.items():
            set_key(android, name, value)
    else:
        android.write_text('# Pending public HTTPS origin. Re-run with --web-url before building an APK.\n', encoding='utf-8')
    missing = []
    for service, names in {'api': ['GROQ_API_KEY'], 'identity': ['RESEND_API_KEY', 'MAIL_FROM']}.items():
        values = dotenv_values(output / (service + '.env'))
        missing.extend(f'{service}:{name}' for name in names if not values.get(name))
    print(json.dumps({'generated': ['web.env','api.env','identity.env','android.env'],
                      'directory': '.eleva-local/railway (private, ignored by git)',
                      'missing': missing, 'deployed': False, 'local_env_unchanged': True}))

if __name__ == '__main__': main()
