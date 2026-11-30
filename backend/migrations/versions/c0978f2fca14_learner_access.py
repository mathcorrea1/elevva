"""Scoped learner access is independent of adult identity/session data."""
from alembic import op
import sqlalchemy as sa

revision = 'c0978f2fca14'
down_revision = 'e16891ac5603'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table('learner_access',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('student_id', sa.String(36), sa.ForeignKey('students.id'), nullable=False),
        sa.Column('issuer_id', sa.String(128), sa.ForeignKey('adults.id'), nullable=False),
        sa.Column('request_key', sa.String(128), nullable=False),
        sa.Column('code_hash', sa.String(64), nullable=False, unique=True),
        sa.Column('code_expires_at', sa.String(40), nullable=False),
        sa.Column('session_hash', sa.String(64), nullable=True, unique=True),
        sa.Column('session_expires_at', sa.String(40), nullable=True),
        sa.Column('redeemed_at', sa.String(40), nullable=True),
        sa.Column('revoked', sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column('preferences', sa.JSON(), nullable=False, server_default='{}'),
        sa.Column('created_at', sa.String(40), nullable=False),
        sa.UniqueConstraint('issuer_id', 'request_key'))
    op.create_index('ix_learner_access_student_id', 'learner_access', ['student_id'])


def downgrade():
    op.drop_table('learner_access')
