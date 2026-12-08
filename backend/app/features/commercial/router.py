"""Presentation requests from institutions. Registration and delivery are reported separately."""
import re
import time
from collections import OrderedDict
from threading import Lock
from datetime import datetime, timedelta, timezone
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import Field, field_validator
from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from app.core import auth
from app.core.config import settings
from app.core.database import session
from app.features import models as m
from app.features.contracts import Input
from app.features.learners.access import origin_check

router = APIRouter()
_requests = OrderedDict()
_lock = Lock()
NOTICE_VERSION = 'contato-comercial-1'
STATES = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split()


class Presentation(Input):
    client_key: str = Field(min_length=16, max_length=64)
    name: str = Field(min_length=3, max_length=100)
    email: str = Field(min_length=6, max_length=160)
    phone: str = Field(default='', max_length=30)
    institution: str = Field(min_length=2, max_length=160)
    role: str = Field(min_length=2, max_length=80)
    city: str = Field(min_length=2, max_length=80)
    state: str = Field(min_length=2, max_length=2)
    institution_type: Literal['municipal_department', 'state_department', 'public_school',
                              'private_school', 'school_network', 'other']
    students: int = Field(ge=1, le=2_000_000)
    schools: int | None = Field(default=None, ge=1, le=10_000)
    notes: str = Field(default='', max_length=1000)
    consent: Literal[True]

    @field_validator('email')
    @classmethod
    def valid_email(cls, value):
        if not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]{2,}', value):
            raise ValueError('Informe um e-mail profissional válido.')
        return value.lower()

    @field_validator('phone')
    @classmethod
    def valid_phone(cls, value):
        if value and not 10 <= len(re.sub(r'\D', '', value)) <= 13:
            raise ValueError('Informe o telefone com DDD.')
        return value

    @field_validator('state')
    @classmethod
    def valid_state(cls, value):
        if value.upper() not in STATES:
            raise ValueError('Informe a sigla do estado.')
        return value.upper()


def throttle(request):
    now = time.monotonic()
    address = request.client.host if request.client else 'unknown'
    with _lock:
        while _requests and (next(iter(_requests.values()))[0] < now - 3600 or len(_requests) >= 4096):
            _requests.popitem(last=False)
        start, count = _requests.get(address, (now, 0))
        if count >= 60:
            raise HTTPException(429, 'Recebemos muitas solicitações deste acesso. Tente novamente mais tarde.')
        _requests[address] = (start, count + 1)


def purge_expired(db):
    """Contacts are kept for a limited, configured period. Not a statement of legal compliance."""
    limit = (datetime.now(timezone.utc) - timedelta(days=settings().presentation_retention_days)).isoformat()
    return db.execute(delete(m.PresentationRequest).where(m.PresentationRequest.created_at < limit)).rowcount


def receipt(row):
    return {'protocol': row.id[:8].upper(), 'delivery': row.delivery}


@router.post('/commercial/presentation-requests', status_code=201)
def create(body: Presentation, request: Request, db: Session = Depends(session, scope='function')):
    origin_check(request)
    purge_expired(db)
    row = db.scalar(select(m.PresentationRequest).where(m.PresentationRequest.client_key == body.client_key))
    if row:
        return receipt(row)
    throttle(request)
    details = body.model_dump(exclude={'client_key', 'consent'})
    row = m.PresentationRequest(client_key=body.client_key, details={**details, 'notice_version': NOTICE_VERSION})
    db.add(row)
    db.commit()  # The request is safe before any delivery attempt.
    try:
        status, data = auth.identity_internal('/internal/commercial',
                                              {'text': '\n'.join(f'{k}: {v}' for k, v in details.items())})
        if status == 200 and data.get('sent'):
            row.delivery = 'sent'
    except auth.IdentityUnavailable:
        pass
    return receipt(row)
