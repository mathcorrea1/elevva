from alembic import context
from app.core.database import Base, make_engine
from app.core.config import settings
from app.features import models

target_metadata = Base.metadata
schema = settings().database_schema if settings().database_url.startswith('postgresql') else None
version_options = {'version_table_schema': schema} if schema and schema != 'public' else {}


def include_object(obj, name, type_, reflected, compare_to):
    # With a transaction-local search_path PostgreSQL reflects the version table
    # without its schema. It is Alembic infrastructure, never an application diff.
    return not (type_ == 'table' and name == 'alembic_version')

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
        context.configure(connection=connection, target_metadata=target_metadata, compare_type=True,
                          transactional_ddl=True, include_object=include_object, **version_options)
        with context.begin_transaction():
            context.run_migrations()
