import pytest
from app.core.config import Settings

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
