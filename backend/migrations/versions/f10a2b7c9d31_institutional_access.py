"""Student logins, institutional references and presentation requests (additive only)."""
from alembic import op
import sqlalchemy as sa

revision = 'f10a2b7c9d31'
down_revision = 'c51e68d9a240'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table('student_logins',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('student_id', sa.String(36), sa.ForeignKey('students.id'), nullable=False, unique=True),
        sa.Column('identity_user_id', sa.String(128), nullable=False, unique=True),
        sa.Column('username', sa.String(40), nullable=False, unique=True),
        sa.Column('created_by', sa.String(128), sa.ForeignKey('adults.id'), nullable=False),
        sa.Column('active', sa.Boolean(), nullable=False),
        sa.Column('created_at', sa.String(40), nullable=False))
    op.create_table('student_references',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('school_id', sa.String(36), sa.ForeignKey('schools.id'), nullable=False),
        sa.Column('student_id', sa.String(36), sa.ForeignKey('students.id'), nullable=False),
        sa.Column('reference', sa.String(40), nullable=False),
        sa.Column('created_by', sa.String(128), sa.ForeignKey('adults.id'), nullable=False),
        sa.Column('created_at', sa.String(40), nullable=False),
        sa.UniqueConstraint('school_id', 'reference'))
    op.create_index('ix_student_references_school_id', 'student_references', ['school_id'])
    op.create_index('ix_student_references_student_id', 'student_references', ['student_id'])
    op.create_table('presentation_requests',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('client_key', sa.String(64), nullable=False, unique=True),
        sa.Column('details', sa.JSON(), nullable=False),
        sa.Column('delivery', sa.String(20), nullable=False),
        sa.Column('created_at', sa.String(40), nullable=False))


def downgrade():
    op.drop_table('presentation_requests')
    op.drop_table('student_references')
    op.drop_table('student_logins')
