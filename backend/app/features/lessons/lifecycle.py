"""Library lifecycle changes preserve assigned revisions and response history."""
from fastapi import HTTPException
from app.features import models as m
from app.features.learning import check_version


def change_archive(db, row, adult, version, archived):
    if bool(row.archived_at) == archived:
        raise HTTPException(409, 'A aula já está arquivada.' if archived else 'A aula já está na biblioteca.')
    check_version(db, m.Content, row.id, version)
    db.refresh(row)
    row.archived_at = m.now() if archived else None
    if not archived and row.status == 'published':
        row.status = 'draft'
    db.flush()
    from app.features.catalog.router import capture_revision
    from .service import revision_for
    capture_revision(db, row, adult)
    revision_for(db, row).publication_status = row.status
    db.flush()
