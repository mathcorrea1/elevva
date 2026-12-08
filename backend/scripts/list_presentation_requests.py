"""Operator-only handling of commercial requests in the configured database. Prints personal contact data.

    python -m scripts.list_presentation_requests                    list, after removing expired ones
    python -m scripts.list_presentation_requests --delete PROTOCOL  delete one on request
"""
import json
import sys
from sqlalchemy import select
from app.core.database import SessionLocal
from app.features import models as m
from app.features.commercial.router import purge_expired

if __name__ == '__main__':
    with SessionLocal() as db:
        purge_expired(db)
        rows = list(db.scalars(select(m.PresentationRequest).order_by(m.PresentationRequest.created_at.desc())))
        if len(sys.argv) == 3 and sys.argv[1] == '--delete':
            found = [r for r in rows if r.id[:8].upper() == sys.argv[2].upper()]
            for row in found:
                db.delete(row)
            print(f'{len(found)} solicitação(ões) excluída(s).')
        else:
            for row in rows:
                print(json.dumps({'protocol': row.id[:8].upper(), 'created_at': row.created_at,
                                  'delivery': row.delivery, **row.details}, ensure_ascii=False))
        db.commit()
