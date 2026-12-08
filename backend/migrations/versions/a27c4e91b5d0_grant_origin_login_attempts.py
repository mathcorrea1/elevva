"""Origin of institutional grants and shared student sign-in limits (additive only)."""
from alembic import op
import sqlalchemy as sa

revision = 'a27c4e91b5d0'
down_revision = 'f10a2b7c9d31'
branch_labels = None
depends_on = None

# Grants written by the CSV import: the importer's own, or the room teacher's without any invitation.
BACKFILL = """
UPDATE grants SET institution_id = (
    SELECT r.school_id FROM student_references r WHERE r.student_id = grants.student_id LIMIT 1)
WHERE EXISTS (
    SELECT 1 FROM audit_events a WHERE a.student_id = grants.student_id AND a.action = 'student.imported'
    AND ((grants.role = 'owner' AND a.adult_id = grants.adult_id)
      OR (grants.role = 'teacher' AND EXISTS (
            SELECT 1 FROM enrollments e JOIN classrooms c ON c.id = e.classroom_id
            WHERE e.student_id = grants.student_id AND c.teacher_id = grants.adult_id)
          AND NOT EXISTS (
            SELECT 1 FROM invitations i
            WHERE i.student_id = grants.student_id AND i.accepted_by = grants.adult_id))))
"""

# Teacher access that the earlier import gave to people who had already left the school.
CLOSE_STALE = """
UPDATE grants SET active = FALSE, can_view_care = FALSE
WHERE institution_id IS NOT NULL AND role = 'teacher'
AND NOT EXISTS (SELECT 1 FROM schools s WHERE s.id = grants.institution_id AND s.owner_id = grants.adult_id)
AND NOT EXISTS (SELECT 1 FROM school_access a WHERE a.school_id = grants.institution_id
                AND a.adult_id = grants.adult_id AND a.active = TRUE)
"""


def upgrade():
    op.add_column('grants', sa.Column('institution_id', sa.String(36), nullable=True))
    op.create_table('login_attempts',
        sa.Column('key', sa.String(80), primary_key=True),
        sa.Column('started_at', sa.String(40), nullable=False),
        sa.Column('count', sa.Integer(), nullable=False))
    op.execute(BACKFILL)
    op.execute(CLOSE_STALE)


def downgrade():
    op.drop_table('login_attempts')
    op.drop_column('grants', 'institution_id')
