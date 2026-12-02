import pytest
from app.core.config import Settings
from test_flows import client

def test_remote_demo_is_opt_in_and_never_enables_test_identity_or_sqlite():
    cfg=Settings(_env_file=None,eleva_env='demo',database_url='postgresql://example.invalid/db',auth_base_url='https://identity.example.test',enable_test_identities=False)
    cfg.validate_environment()
    assert not cfg.synthetic_content_enabled()
    cfg.demo_synthetic_content=True
    assert cfg.synthetic_content_enabled()
    cfg.enable_test_identities=True
    with pytest.raises(RuntimeError):cfg.validate_environment()
    cfg.enable_test_identities=False;cfg.database_url='sqlite://'
    with pytest.raises(RuntimeError):cfg.validate_environment()
    cfg.eleva_env='production'
    assert not cfg.synthetic_content_enabled()


def test_readiness_reports_synthetic_demo_without_calling_ai(client, monkeypatch):
    from app.core.config import settings
    from app.features import ai
    monkeypatch.setattr(settings(), 'eleva_env', 'demo')
    monkeypatch.setattr(settings(), 'demo_synthetic_content', True)
    monkeypatch.setattr(settings(), 'ai_allow_synthetic', True)
    monkeypatch.setattr(ai, 'provider', lambda *_: (_ for _ in ()).throw(AssertionError('readiness must not call a provider')))
    assert client.get('/health/ready').json()['technical_ai_test'] is True
