from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field
import re
from urllib.parse import urlsplit


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')
    eleva_env: str = 'development'
    database_url: str = 'sqlite:///./eleva-development.db'
    database_schema: str = 'public'
    auth_base_url: str = ''
    auth_internal_url: str = ''
    api_root_path: str = ''
    cors_origins: str = 'http://localhost:8081'
    enable_test_identities: bool = False
    test_identity_secret: str = ''
    groq_api_key: str = ''
    groq_model: str = 'openai/gpt-oss-120b'
    ai_timeout_seconds: int = 45
    ai_project_daily_limit: int = 20
    ai_user_daily_limit: int = 5
    ai_allow_synthetic: bool = False
    ai_min_start_interval_seconds: int = 60
    ai_max_snapshot_characters: int = 6000
    ai_max_completion_tokens: int = Field(default=1500, ge=128, le=3000)
    ai_lesson_max_completion_tokens: int = Field(default=6000, ge=1000, le=10000)
    pedagogical_reviewer_subjects: str = ''
    learner_access_secret: str = ''
    # Shared only with the identity service; enables student username/password access.
    student_identity_secret: str = ''
    # Commercial contacts older than this are deleted.
    presentation_retention_days: int = Field(default=180, ge=1, le=730)
    learner_code_minutes: int = Field(default=15, ge=1, le=60)
    learner_session_hours: int = Field(default=8, ge=1, le=24)
    demo_synthetic_content: bool = False

    def synthetic_content_enabled(self):
        # Remote demonstration still requires PostgreSQL, HTTPS identity and disabled test tokens.
        return self.eleva_env in ('development', 'test') or (self.eleva_env == 'demo' and self.demo_synthetic_content)

    def validate_environment(self):
        if not re.fullmatch(r'[a-z][a-z0-9_]{0,62}', self.database_schema) or self.database_schema == 'neon_auth':
            raise RuntimeError('Invalid application database schema')
        if self.auth_internal_url:
            internal = urlsplit(self.auth_internal_url)
            if internal.scheme != 'http' or not internal.hostname or not internal.hostname.endswith('.railway.internal') or internal.username or internal.password or internal.path not in ('', '/') or internal.query or internal.fragment:
                raise RuntimeError('AUTH_INTERNAL_URL must be a private Railway HTTP service origin')
        if self.eleva_env not in ('development', 'test'):
            trusted_identity = self.auth_base_url.startswith('https://') or self.auth_base_url == 'http://127.0.0.1:3001'
            if self.enable_test_identities or not self.database_url.startswith('postgresql') or not trusted_identity:
                raise RuntimeError('Production requires PostgreSQL, HTTPS Better Auth and disabled test identities')
        if self.enable_test_identities and len(self.test_identity_secret) < 32:
            raise RuntimeError('Use a random TEST_IDENTITY_SECRET of at least 32 characters')


@lru_cache
def settings():
    value = Settings()
    value.validate_environment()
    return value
