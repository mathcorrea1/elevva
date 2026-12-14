from fastapi import APIRouter, Depends, HTTPException, Request, Header
from pydantic import Field
from sqlalchemy import select, or_
from sqlalchemy.orm import Session
from app.core.auth import identity, test_token
from app.core.config import settings
from app.core.database import session
from app.features import contracts as c
from app.features import models as m
from app.features.learning import dto, command
from app.features.classrooms.access import manager_schools, rooms_query


router = APIRouter()


@router.post('/dev/session/{label}')
def dev_session(label: str, request: Request, db: Session = Depends(session, scope='function')):
    if not settings().enable_test_identities or settings().eleva_env not in ('development', 'test'):
        raise HTTPException(404)
    if request.client.host not in ('127.0.0.1', '::1', 'testclient') or label not in ('A', 'B', 'P', 'Q'):
        raise HTTPException(403)
    adult = db.get(m.Adult, 'test-' + label)
    if not adult:
        raise HTTPException(409, 'Execute o seed sintético local primeiro')
    return {'token': test_token(adult.id), 'adult': dto(adult), 'environment': 'isolated-development'}


@router.get('/me')
def me(adult=Depends(identity), db: Session = Depends(session, scope='function')):
    manager = db.scalar(manager_schools(adult).limit(1)) is not None
    roles = set(db.scalars(select(m.Grant.role).where(m.Grant.adult_id == adult.id, m.Grant.active == True)))
    teacher = 'teacher' in roles or db.scalar(select(m.SchoolAccess.id).where(
        m.SchoolAccess.adult_id == adult.id, m.SchoolAccess.active == True,
        m.SchoolAccess.role == 'teacher').limit(1)) is not None
    if not teacher:
        # Institutional ownership enables management, not an automatic teaching role.
        staff = select(m.ClassroomStaff.id).where(m.ClassroomStaff.classroom_id == m.Classroom.id,
            m.ClassroomStaff.adult_id == adult.id, m.ClassroomStaff.active == True).exists()
        removed = select(m.ClassroomStaff.id).where(m.ClassroomStaff.classroom_id == m.Classroom.id,
            m.ClassroomStaff.adult_id == adult.id, m.ClassroomStaff.active == False).exists()
        teacher = db.scalar(rooms_query(adult).with_only_columns(m.Classroom.id).where(
            or_(staff, (m.Classroom.teacher_id == adult.id) & ~removed)).limit(1)) is not None
    guardian = bool(roles.intersection({'owner', 'guardian'}))
    # Preserve the independent-family registration/empty state. Existing school members
    # do not gain a family role merely from a mutable profession or starting context.
    if not teacher and not manager and not guardian:
        guardian = True
    available = (['guardian'] if guardian else []) + (['teacher'] if teacher else []) + (['manager'] if manager else [])
    default_journey = 'teacher' if adult.profession == 'teacher' and teacher else available[0]
    if adult.entry_context in available:
        default_journey = adult.entry_context
    return {**dto(adult),
            'default_journey': default_journey,
            'available_journeys': available,
            'capabilities': {'manage_institution': manager,
                             'technical_ai_test': settings().ai_allow_synthetic and settings().synthetic_content_enabled(),
                             'review_pedagogy': adult.id in settings().pedagogical_reviewer_subjects.split(',')}}


@router.patch('/me')
def profile(body: c.Profile, adult=Depends(identity), db: Session = Depends(session, scope='function')):
    adult.display_name, adult.profession = body.display_name, body.profession
    db.flush()
    return dto(adult)


@router.put('/me/preferences')
def preferences(body: c.Preferences, adult=Depends(identity)):
    adult.preferences = body.model_dump()
    return adult.preferences


class Avatar(c.Input):
    image_base64: str | None = Field(default=None, max_length=2_800_000)


@router.put('/me/avatar')
def avatar(body: Avatar, adult=Depends(identity), db: Session = Depends(session, scope='function'),
           key: str = Header('', alias='Idempotency-Key')):
    from .avatar import thumbnail

    def update():
        adult.avatar_uri = thumbnail(body.image_base64)
        db.flush()
        # The idempotency record must not duplicate private photo data.
        return {'updated': True}

    return command(db, adult, key, 'profile-avatar', body.model_dump(), update)
