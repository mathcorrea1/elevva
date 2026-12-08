"""Operator-only reading of commercial requests in the configured database. Prints personal contact data."""
import json
from sqlalchemy import select
from app.core.database import SessionLocal
from app.features import models as m

if __name__ == '__main__':
    with SessionLocal() as db:
        for row in db.scalars(select(m.PresentationRequest).order_by(m.PresentationRequest.created_at.desc())):
            print(json.dumps({'protocol': row.id[:8].upper(), 'created_at': row.created_at,
                              'delivery': row.delivery, **row.details}, ensure_ascii=False))
