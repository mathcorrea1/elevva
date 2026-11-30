import json
from pathlib import Path
import pytest
from dotenv import dotenv_values, set_key
from scripts import prepare_railway as p

@pytest.mark.parametrize('url', ['http://app.example.org', 'https://user:secret@app.example.org',
                                'https://app.example.org/path', 'https://localhost', 'https://app.example.org?token=secret'])
def test_public_origin_rejects_credentials_localhost_and_paths(url):
    with pytest.raises(Exception): p.https_origin(url)

def test_private_profiles_keep_cloud_secret_and_leave_development_unchanged(tmp_path, monkeypatch, capsys):
    for folder in ('backend','identity','deployment'): (tmp_path/folder).mkdir()
    for service in ('web','api','identity'):
        (tmp_path/'deployment'/f'.env.{service}.example').write_bytes((p.ROOT/'deployment'/f'.env.{service}.example').read_bytes())
    (tmp_path/'backend/.env.neon').write_text('DATABASE_URL=postgresql://test:database-secret@example.org/neondb\n')
    (tmp_path/'backend/.env').write_text('GROQ_API_KEY=private-groq\nDATABASE_URL=sqlite:///unchanged.db\n')
    (tmp_path/'identity/.env').write_text('RESEND_API_KEY=private-resend\nMAIL_FROM=sender@example.org\n')
    before=(tmp_path/'backend/.env').read_bytes()
    monkeypatch.setattr(p,'ROOT',tmp_path)
    monkeypatch.setattr('sys.argv',['prepare_railway','--web-url','https://app.example.org'])
    p.main()
    identity_file=tmp_path/'.eleva-local/railway/identity.env'
    first=dotenv_values(identity_file)
    learner_secret=dotenv_values(tmp_path/'.eleva-local/railway/api.env')['LEARNER_ACCESS_SECRET']
    p.main()
    assert dotenv_values(identity_file)['BETTER_AUTH_SECRET']==first['BETTER_AUTH_SECRET']
    assert len(first['BETTER_AUTH_SECRET'])>=32
    assert len(learner_secret)>=32
    assert dotenv_values(tmp_path/'.eleva-local/railway/api.env')['LEARNER_ACCESS_SECRET']==learner_secret
    assert dotenv_values(tmp_path/'.eleva-local/railway/api.env')['DATABASE_SCHEMA']=='eleva'
    assert dotenv_values(tmp_path/'.eleva-local/railway/web.env')['EXPO_PUBLIC_API_URL']=='https://app.example.org/api'
    assert (tmp_path/'backend/.env').read_bytes()==before
    assert not any(secret in capsys.readouterr().out for secret in ('private-groq','private-resend','database-secret',first['BETTER_AUTH_SECRET'],learner_secret))

def test_regeneration_preserves_cloud_sender_when_local_email_is_unconfigured(tmp_path, monkeypatch):
    for folder in ('backend','identity','deployment'): (tmp_path/folder).mkdir()
    for service in ('web','api','identity'):
        (tmp_path/'deployment'/f'.env.{service}.example').write_bytes((p.ROOT/'deployment'/f'.env.{service}.example').read_bytes())
    (tmp_path/'backend/.env.neon').write_text('DATABASE_URL=postgresql://test:fake@example.org/neondb\n')
    (tmp_path/'identity/.env').write_text('MAIL_FROM=\n')
    target=tmp_path/'.eleva-local/railway/identity.env';target.parent.mkdir(parents=True)
    target.write_text('MAIL_FROM="Eleva teste <onboarding@resend.dev>"\n')
    monkeypatch.setattr(p,'ROOT',tmp_path)
    monkeypatch.setattr('sys.argv',['prepare_railway','--web-url','https://app.example.org'])
    p.main()
    assert dotenv_values(target)['MAIL_FROM']=='Eleva teste <onboarding@resend.dev>'
    set_key(tmp_path/'identity/.env','MAIL_FROM','Eleva <novo@example.org>')
    p.main()
    assert dotenv_values(target)['MAIL_FROM']=='Eleva <novo@example.org>'
