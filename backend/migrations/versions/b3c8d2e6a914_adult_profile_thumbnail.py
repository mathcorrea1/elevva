"""Optional bounded profile thumbnail; existing accounts and identities stay unchanged."""
from alembic import op
import sqlalchemy as sa

revision = 'b3c8d2e6a914'
down_revision = 'a27c4e91b5d0'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('adults', sa.Column('avatar_uri', sa.Text(), nullable=True))


def downgrade():
    op.drop_column('adults', 'avatar_uri')
