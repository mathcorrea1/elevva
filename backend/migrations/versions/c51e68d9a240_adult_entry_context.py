"""Separate the operator-selected starting context from institutional permissions."""
from alembic import op
import sqlalchemy as sa

revision = 'c51e68d9a240'
down_revision = 'c0978f2fca14'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('adults', sa.Column('entry_context', sa.String(20), nullable=False, server_default=''))


def downgrade():
    op.drop_column('adults', 'entry_context')
