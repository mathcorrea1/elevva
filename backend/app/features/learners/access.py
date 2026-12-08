import base64
import hashlib
import hmac
import secrets
import time
from collections import OrderedDict
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from threading import Lock
from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from pydantic import Field, field_validator
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.auth import identity
from app.core.config import settings
from app.core.database import session
from app.features import models as m
from app.features.contracts import Input
from app.features.learning import grant

router = APIRouter()
COOKIE = 'eleva_learner'
_attempts = OrderedDict()
REDEEM_LIMIT = 120
_lock = Lock()


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def code_for(row):
    config = settings()
    secret = config.learner_access_secret or (config.test_identity_secret if config.eleva_env in ('development', 'test') else '')
    if len(secret) < 32:
        raise HTTPException(503, 'Acesso do estudante aguarda configuração segura no servidor.')
    return base64.b32encode(hmac.digest(secret.encode(), ('learner-code:v1:' + row.id).encode(), 'sha256')).decode()[:12]


def origin_check(request):
    origin = request.headers.get('origin')
    if origin and origin not in settings().cors_origins.split(','):
        raise HTTPException(403, 'Origem não autorizada.')
    if request.method != 'GET' and not request.headers.get('authorization') and request.cookies.get(COOKIE) and not origin:
        raise HTTPException(403, 'Origem necessária para esta operação.')


def throttle(request):
    now = time.monotonic()
    address = request.client.host if request.client else 'unknown'
    with _lock:
        while _attempts and (next(iter(_attempts.values()))[0] < now - 60 or len(_attempts) >= 4096):
            _attempts.popitem(last=False)
        start, count = _attempts.get(address, (now, 0))
        # Behind the gateway a whole school shares one address; codes carry 60 random bits.
        if count >= REDEEM_LIMIT:
            raise HTTPException(429, 'Aguarde antes de tentar outro código.', headers={'Retry-After': '60'})
        _attempts[address] = (start, count + 1)


def student_projection(student):
    return {'id': student.id, 'name': student.name.split()[0], 'version': student.version,
            'role': 'learner', 'supports': [], 'confirmed_level': None}


@dataclass
class LearnerContext:
    access: m.LearnerAccess
    adult: m.Adult
    student: m.Student


def learner(request: Request, db: Session = Depends(session, scope='function')):
    origin_check(request)
    header = request.headers.get('authorization', '')
    token = header[7:] if header.lower().startswith('bearer ') else request.cookies.get(COOKIE, '')
    if not token.startswith('learner.'):
        raise HTTPException(401, 'Entre novamente como estudante.')
    row = db.scalar(select(m.LearnerAccess).where(m.LearnerAccess.session_hash == digest(token),
            m.LearnerAccess.revoked == False, m.LearnerAccess.session_expires_at > m.now()))
    if not row:
        raise HTTPException(401, 'Acesso encerrado. Entre novamente ou peça ajuda a um adulto.')
    adult = db.get(m.Adult, row.issuer_id)
    g = db.scalar(select(m.Grant).where(m.Grant.adult_id == row.issuer_id, m.Grant.student_id == row.student_id, m.Grant.active == True))
    if not adult or not g:
        raise HTTPException(401, 'Este vínculo não está mais disponível.')
    sid = request.path_params.get('sid')
    if sid and sid != row.student_id:
        raise HTTPException(404, 'Recurso indisponível.')
    return LearnerContext(row, adult, db.get(m.Student, row.student_id))


@router.post('/students/{sid}/learner-access')
def issue(sid: str, key: str = Header(alias='Idempotency-Key', min_length=16, max_length=128),
          adult=Depends(identity), db: Session = Depends(session, scope='function')):
    grant(db, adult, sid)
    row = db.scalar(select(m.LearnerAccess).where(m.LearnerAccess.issuer_id == adult.id, m.LearnerAccess.request_key == key))
    if not row:
        row = m.LearnerAccess(id=m.uid(), student_id=sid, issuer_id=adult.id, request_key=key,
                             code_expires_at=(datetime.now(timezone.utc) + timedelta(minutes=settings().learner_code_minutes)).isoformat())
        row.code_hash = digest(code_for(row))
        try:
            with db.begin_nested():
                db.add(row)
                db.flush()
        except IntegrityError:
            row = db.scalar(select(m.LearnerAccess).where(m.LearnerAccess.issuer_id == adult.id, m.LearnerAccess.request_key == key))
            if not row:
                raise HTTPException(409, 'Não foi possível gerar o código. Tente novamente.')
    if row.student_id != sid or row.revoked or row.redeemed_at or row.code_expires_at <= m.now() or row.code_hash != digest(code_for(row)):
        raise HTTPException(409, 'Este pedido já foi utilizado ou expirou. Gere um novo código.')
    return {'id': row.id, 'code': code_for(row), 'expires_at': row.code_expires_at,
            'session_hours': settings().learner_session_hours,
            'student': student_projection(db.get(m.Student, sid))}


@router.post('/students/{sid}/learner-access/{access_id}/revoke')
def revoke(sid: str, access_id: str, adult=Depends(identity), db: Session = Depends(session, scope='function')):
    g = grant(db, adult, sid)
    row = db.get(m.LearnerAccess, access_id)
    if not row or row.student_id != sid or (row.issuer_id != adult.id and g.role != 'owner'):
        raise HTTPException(404)
    row.revoked = True
    return {'revoked': True}


class Redeem(Input):
    code: str = Field(min_length=12, max_length=18)

    @field_validator('code', mode='before')
    @classmethod
    def normalize(cls, value):
        if not isinstance(value, str):
            raise ValueError('Informe o código do estudante.')
        value = value.replace(' ', '').replace('-', '').upper()
        if len(value) != 12 or any(c not in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567' for c in value):
            raise ValueError('O código deve conter os12 caracteres informados pelo adulto.')
        return value


@router.post('/learner/redeem')
def redeem(body: Redeem, request: Request, response: Response, db: Session = Depends(session, scope='function')):
    origin_check(request)
    throttle(request)
    row = db.scalar(select(m.LearnerAccess).where(m.LearnerAccess.code_hash == digest(body.code)))
    if not row or row.revoked or row.redeemed_at or row.code_expires_at <= m.now():
        raise HTTPException(401, 'Código indisponível. Peça um novo código ao adulto.')
    issuer = db.get(m.Adult, row.issuer_id)
    if not issuer or not db.scalar(select(m.Grant.id).where(m.Grant.adult_id == row.issuer_id,
            m.Grant.student_id == row.student_id, m.Grant.active == True)):
        raise HTTPException(401, 'Código indisponível. Peça um novo código ao adulto.')
    token, expires = new_token()
    changed = db.execute(update(m.LearnerAccess).where(m.LearnerAccess.id == row.id,
                m.LearnerAccess.redeemed_at.is_(None), m.LearnerAccess.revoked == False,
                m.LearnerAccess.code_expires_at > m.now()).values(
                    redeemed_at=m.now(), session_hash=digest(token), session_expires_at=expires.isoformat(),
                    preferences=remembered_preferences(db, row.student_id)))
    if changed.rowcount != 1:
        raise HTTPException(401, 'Código indisponível. Peça um novo código ao adulto.')
    return signed_in(response, token, db.get(m.Student, row.student_id), expires)


def new_token():
    return 'learner.' + secrets.token_urlsafe(32), datetime.now(timezone.utc) + timedelta(hours=settings().learner_session_hours)


def remembered_preferences(db, student_id):
    """Accessibility choices belong to the student, not to one short-lived session."""
    for value in db.scalars(select(m.LearnerAccess.preferences).where(m.LearnerAccess.student_id == student_id,
            m.LearnerAccess.redeemed_at.is_not(None)).order_by(m.LearnerAccess.redeemed_at.desc()).limit(10)):
        if value:
            return value
    return {}


def signed_in(response, token, student, expires):
    response.set_cookie(COOKIE, token, httponly=True, secure=settings().auth_base_url.startswith('https://'),
                        samesite='lax', max_age=settings().learner_session_hours * 3600,
                        path=(settings().api_root_path or '') + '/')
    response.headers['Cache-Control'] = 'no-store'
    return {'token': token, 'student': student_projection(student), 'expires_at': expires.isoformat()}


@router.get('/learner/me')
def me(context=Depends(learner)):
    return {'student': student_projection(context.student), 'expires_at': context.access.session_expires_at,
            'preferences': context.access.preferences}


@router.post('/learner/logout')
def logout(response: Response, context=Depends(learner)):
    context.access.revoked = True
    response.delete_cookie(COOKIE, path=(settings().api_root_path or '') + '/')
    return {'signed_out': True}


@router.post('/learner/exit')
def exit_learner(request: Request, response: Response, db: Session = Depends(session, scope='function')):
    origin_check(request)
    token = request.cookies.get(COOKIE, '')
    if token:
        db.execute(update(m.LearnerAccess).where(m.LearnerAccess.session_hash == digest(token)).values(revoked=True))
    response.delete_cookie(COOKIE, path=(settings().api_root_path or '') + '/')
    return {'signed_out': True}
