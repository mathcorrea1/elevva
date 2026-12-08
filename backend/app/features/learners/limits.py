"""Student sign-in attempt limits, stored in the database.

A username is limited on its own, so one child's typos never lock a classroom. Behind the gateway
every school shares one address, so a high volume of failures does not block the address: it only
lowers how many guesses each username gets, which still lets correct passwords in.
"""
import hashlib
from datetime import datetime, timedelta, timezone
from sqlalchemy import delete, select, update
from sqlalchemy.exc import IntegrityError
from app.features import models as m

WINDOW, USER_LIMIT, SPRAY_THRESHOLD, SPRAY_USER_LIMIT = 600, 8, 300, 3


def _key(kind, value):
    return kind + ':' + hashlib.sha256(value.encode()).hexdigest()


def _add(db, key, amount):
    row = update(m.LoginAttempt).where(m.LoginAttempt.key == key).values(count=m.LoginAttempt.count + amount)
    if not db.execute(row).rowcount and amount > 0:
        try:
            with db.begin_nested():
                db.add(m.LoginAttempt(key=key, started_at=m.now(), count=amount))
                db.flush()
        except IntegrityError:
            db.execute(row)
    return db.scalar(select(m.LoginAttempt.count).where(m.LoginAttempt.key == key)) or 0


def reserve(db, username, address):
    """Counts the attempt before checking the password, so parallel guesses cannot slip through."""
    expired = (datetime.now(timezone.utc) - timedelta(seconds=WINDOW)).isoformat()
    db.execute(delete(m.LoginAttempt).where(m.LoginAttempt.started_at < expired))
    spraying = _add(db, _key('origin', address), 1) > SPRAY_THRESHOLD
    used = _add(db, _key('user', username), 1)
    db.commit()  # Must survive the error response that follows a failure.
    return used <= (SPRAY_USER_LIMIT if spraying else USER_LIMIT)


def refund(db, username, address):
    """The provider was unreachable: nothing was guessed."""
    _add(db, _key('user', username), -1)
    _add(db, _key('origin', address), -1)
    db.commit()


def succeeded(db, username, address):
    db.execute(delete(m.LoginAttempt).where(m.LoginAttempt.key == _key('user', username)))
    _add(db, _key('origin', address), -1)
