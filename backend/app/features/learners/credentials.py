"""Student username/password access, provisioned and recovered by a linked adult."""
import re
import unicodedata
from secrets import randbelow, token_urlsafe
from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from pydantic import Field
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from app.core import auth
from app.core.database import session
from app.features import models as m
from app.features.contracts import Input
from app.features.learning import grant, command
from . import limits
from .access import digest, new_token, origin_check, remembered_preferences, signed_in

router = APIRouter()
UNAVAILABLE = 'O acesso com usuário e senha está indisponível neste ambiente.'
WRONG = 'Usuário ou senha não conferem. Confira o cartão ou peça ajuda a um adulto.'
def provider(path, body):
    try:
        return auth.identity_internal(path, body)
    except auth.IdentityUnavailable:
        raise HTTPException(503, UNAVAILABLE)


def username_for(name):
    plain = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode().lower()
    first = (re.findall(r'[a-z0-9]+', plain) or ['aluno'])[0][:20]
    return f'{first}.{1000 + randbelow(9000)}'


def end_password_sessions(db, student_id):
    db.execute(update(m.LearnerAccess).where(m.LearnerAccess.student_id == student_id,
               m.LearnerAccess.request_key.like('password:%')).values(revoked=True))


def audit(db, adult, student_id, action, resource):
    db.add(m.AuditEvent(student_id=student_id, adult_id=adult.id, action=action, resource_id=resource))


def card(student, row, password):
    return {'student_id': student.id, 'name': student.name, 'username': row.username, 'password': password}


def login_of(db, student_id):
    return db.scalar(select(m.StudentLogin).where(m.StudentLogin.student_id == student_id))


def create_login(db, adult, student):
    """First provisioning only. The password is returned once and never stored here."""
    for _ in range(5):
        status, data = provider('/internal/students/provision',
                                {'username': username_for(student.name), 'name': student.name.split()[0]})
        if status == 200:
            break
    else:
        raise HTTPException(503, UNAVAILABLE)
    row = m.StudentLogin(student_id=student.id, identity_user_id=data['user_id'],
                         username=data['username'], created_by=adult.id)
    db.add(row)
    db.flush()
    audit(db, adult, student.id, 'student.login_created', row.id)
    return card(student, row, data['password'])


def reset_login(db, adult, student, row):
    """Deliberate replacement: the previous password and its sessions stop working."""
    status, data = provider('/internal/students/reset', {'user_id': row.identity_user_id})
    if status != 200:
        raise HTTPException(503, UNAVAILABLE)
    row.active = True
    end_password_sessions(db, student.id)
    audit(db, adult, student.id, 'student.password_reset', row.id)
    return card(student, row, data['password'])


def once(db, adult, key, route, payload, work):
    """Idempotent command whose stored receipt never contains passwords.

    A replay returns the same receipt with no password and changes nothing.
    """
    secrets = {}

    def action():
        result = work()
        for item in result['items']:
            password = item.pop('password', None)
            if password:
                secrets[item['student_id']] = password
        return result
    receipt = command(db, adult, key, route, payload, action)
    return [{**item, 'password': secrets.get(item['student_id'])} for item in receipt['items']]


@router.get('/students/{sid}/credentials')
def current(sid: str, adult=Depends(auth.identity), db: Session = Depends(session, scope='function')):
    grant(db, adult, sid)
    row = db.scalar(select(m.StudentLogin).where(m.StudentLogin.student_id == sid))
    return {'username': row.username if row else None, 'active': bool(row and row.active)}


@router.post('/students/{sid}/credentials')
def issue(sid: str, response: Response, adult=Depends(auth.identity), db: Session = Depends(session, scope='function')):
    grant(db, adult, sid)
    response.headers['Cache-Control'] = 'no-store'
    exists = 'Este estudante já tem acesso. Para trocar a senha, use "Gerar nova senha".'
    if login_of(db, sid):
        raise HTTPException(409, exists)
    return create_login(db, adult, db.get(m.Student, sid))


@router.post('/students/{sid}/credentials/reset')
def reset(sid: str, response: Response, adult=Depends(auth.identity), db: Session = Depends(session, scope='function'),
          key: str = Header('', alias='Idempotency-Key')):
    grant(db, adult, sid)
    response.headers['Cache-Control'] = 'no-store'
    row = login_of(db, sid)
    if not row:
        raise HTTPException(404, 'Este estudante ainda não tem acesso com senha.')
    return once(db, adult, key, 'credential-reset:' + sid, {},
                lambda: {'items': [reset_login(db, adult, db.get(m.Student, sid), row)]})[0]


@router.post('/students/{sid}/credentials/disable')
def disable(sid: str, adult=Depends(auth.identity), db: Session = Depends(session, scope='function')):
    grant(db, adult, sid)
    row = db.scalar(select(m.StudentLogin).where(m.StudentLogin.student_id == sid))
    if not row:
        raise HTTPException(404, 'Este estudante ainda não tem acesso com senha.')
    row.active = False
    end_password_sessions(db, sid)
    audit(db, adult, sid, 'student.login_disabled', row.id)
    return {'username': row.username, 'active': False}


class Login(Input):
    username: str = Field(min_length=3, max_length=40)
    password: str = Field(min_length=4, max_length=80)


@router.post('/learner/login')
def login(body: Login, request: Request, response: Response, db: Session = Depends(session, scope='function')):
    origin_check(request)
    username = body.username.lower()
    address = request.client.host if request.client else 'unknown'
    if not limits.reserve(db, username, address):
        raise HTTPException(429, 'Muitas tentativas. Peça ajuda a um adulto ou aguarde alguns minutos.',
                            headers={'Retry-After': str(limits.WINDOW)})
    try:
        status, data = provider('/internal/students/verify', {'username': username, 'password': body.password})
    except HTTPException:
        limits.refund(db, username, address)
        raise
    user_id = data.get('user_id') if status == 200 else None
    row = db.scalar(select(m.StudentLogin).where(m.StudentLogin.identity_user_id == user_id,
                    m.StudentLogin.active == True)) if user_id else None
    # The session is anchored to an adult who still has an active link to this student.
    links = list(db.scalars(select(m.Grant).where(m.Grant.student_id == row.student_id,
                                                  m.Grant.active == True))) if row else []
    if not links:
        raise HTTPException(401, WRONG)
    anchor = next((g for g in links if g.adult_id == row.created_by), None) \
        or next((g for g in links if g.role == 'owner'), links[0])
    token, expires = new_token()
    db.add(m.LearnerAccess(student_id=row.student_id, issuer_id=anchor.adult_id,
                           request_key='password:' + token_urlsafe(18), code_hash=digest(token_urlsafe(32)),
                           code_expires_at=m.now(), redeemed_at=m.now(), session_hash=digest(token),
                           session_expires_at=expires.isoformat(),
                           preferences=remembered_preferences(db, row.student_id)))
    limits.succeeded(db, username, address)
    return signed_in(response, token, db.get(m.Student, row.student_id), expires)
