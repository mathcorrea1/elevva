import pytest
from app.core.config import Settings

def test_railway_private_identity_does_not_replace_public_https_requirement():
    cfg = Settings(_env_file=None, eleva_env='production', database_url='postgresql://example/db',
                   enable_test_identities=False,
                   database_schema='eleva', auth_base_url='https://app.example.org',
                   auth_internal_url='http://identity.railway.internal:3001')
    cfg.validate_environment()
    cfg.auth_base_url = 'http://public.example.org'
    with pytest.raises(RuntimeError): cfg.validate_environment()

@pytest.mark.parametrize('value', ['http://evil.example.org', 'https://identity.railway.internal',
                                    'http://identity.railway.internal.evil.org', 'http://user@identity.railway.internal',
                                    'http://identity.railway.internal/private'])
def test_private_identity_origin_is_constrained(value):
    with pytest.raises(RuntimeError): Settings(_env_file=None, auth_internal_url=value).validate_environment()

@pytest.mark.parametrize('value', ['neon_auth', 'eleva;DROP SCHEMA public', 'eleva"', ''])
def test_schema_is_validated_before_interpolation(value):
    with pytest.raises(RuntimeError): Settings(_env_file=None, database_schema=value).validate_environment()
