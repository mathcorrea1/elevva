"""Collective (classroom) AI analyses with human review.

Revision ID: c9d4e1f7a230
Revises: b3c8d2e6a914
"""
from alembic import op
import sqlalchemy as sa

revision = 'c9d4e1f7a230'
down_revision = 'b3c8d2e6a914'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'classroom_analyses',
        sa.Column('id', sa.String(36), primary_key=True),
        sa.Column('classroom_id', sa.String(36), sa.ForeignKey('classrooms.id'), nullable=False),
        sa.Column('adult_id', sa.String(128), sa.ForeignKey('adults.id'), nullable=False),
        sa.Column('status', sa.String(30), nullable=False),
        sa.Column('snapshot', sa.JSON(), nullable=False),
        sa.Column('snapshot_hash', sa.String(64), nullable=False),
        sa.Column('prompt_version', sa.String(64), nullable=False),
        sa.Column('model', sa.String(100), nullable=False),
        sa.Column('origin', sa.String(20), nullable=False),
        sa.Column('result', sa.JSON(), nullable=True),
        sa.Column('usage', sa.JSON(), nullable=True),
        sa.Column('request_id', sa.String(150), nullable=True),
        sa.Column('command_key', sa.String(64), nullable=False),
        sa.Column('review', sa.String(20), nullable=True),
        sa.Column('reviewed_at', sa.String(40), nullable=True),
        sa.Column('revised_result', sa.JSON(), nullable=True),
        sa.Column('review_note', sa.String(1000), nullable=True),
        sa.Column('created_at', sa.String(40), nullable=False),
    )
    op.create_index('ix_classroom_analyses_command_key', 'classroom_analyses', ['command_key'], unique=True)
    op.create_index('ix_classroom_analyses_room_adult', 'classroom_analyses', ['classroom_id', 'adult_id', 'created_at'])


def downgrade():
    op.drop_table('classroom_analyses')
