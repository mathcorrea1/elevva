from alembic import context
from app.core.database import Base, make_engine
from app.core.config import settings
from app.features import models

target_metadata = Base.metadata
schema = settings().database_schema if settings().database_url.startswith('postgresql') else None
version_options = {'version_table_schema': schema} if schema and schema != 'public' else {}
if context.is_offline_mode():
    context.configure(url=settings().database_url, target_metadata=target_metadata, literal_binds=True, **version_options)
    with context.begin_transaction():
        context.run_migrations()
else:
    with make_engine(settings().database_url).connect() as connection:
        if schema and schema != 'public':
            # Only the explicitly configured Eleva namespace; never neon_auth.
            connection.exec_driver_sql(f'CREATE SCHEMA IF NOT EXISTS "{schema}"')
            connection.commit()
        context.configure(connection=connection, target_metadata=target_metadata, compare_type=True, transactional_ddl=True, **version_options)
        with context.begin_transaction():
            context.run_migrations()
