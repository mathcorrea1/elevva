"""Explicit learning-only surface; never delegate arbitrary routes or adult permissions."""
import base64
import uuid
from fastapi import APIRouter, Depends, Header, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.database import session
from app.features import contracts as c, models as m
from app.features.activities import router as activities
from app.features.activities.journey import journey
from app.features.lessons import player
from app.features.lessons.contracts import Progress, AnswerDraft
from app.features.students.care import Presentation
from app.features.trails.router import student_trails, map_detail
from app.features.trails.media import references
from .access import learner, student_projection

router = APIRouter(prefix='/learner')


@router.get('/home')
def home(context=Depends(learner), db: Session = Depends(session, scope='function')):
    path = journey(db, context.student.id)
    tasks = [task for stage in path['stages'] for task in stage['tasks']]
    next_task = next((t for t in tasks if t['state'] == 'in_progress'), None)
    if not next_task:
        next_task = next((t for t in tasks if t['state'] == 'available'), None)
    return {'student': student_projection(context.student), 'next_task': next_task,
            'completed_tasks': path['completed_tasks'], 'total_tasks': path['total_tasks'],
            'assessment_required': path['assessment_required'], 'achievements': path['achievements']}


def safe_attempt(value):
    result = {k: v for k, v in value.items() if k not in ('adult_id', 'interactions')}
    if 'interactions' in value:
        result['interactions'] = [{k: v for k, v in e.items() if k in ('kind', 'item_id', 'correct')} for e in value['interactions']]
    return result


def audit(db, context, action, key):
    event_id = str(uuid.uuid5(uuid.NAMESPACE_URL, context.access.id + ':' + action + ':' + key))
    if not db.get(m.AuditEvent, event_id):
        db.add(m.AuditEvent(id=event_id, student_id=context.student.id, adult_id=context.adult.id,
                           action='learner.' + action, resource_id=context.access.id + ':' + key[:80]))


@router.get('/students/{sid}')
def student(sid: str, context=Depends(learner)):
    return student_projection(context.student)


@router.put('/me/preferences')
def preferences(body: c.Preferences, context=Depends(learner)):
    context.access.preferences = body.model_dump()
    return context.access.preferences


@router.get('/students/{sid}/care')
def presentation(sid: str, context=Depends(learner), db: Session = Depends(session, scope='function')):
    row = db.get(m.StudentCare, sid)
    return {'presentation': Presentation.model_validate(row.presentation if row else {}).model_dump(),
            'version': row.version if row else 0, 'can_view_sensitive': False, 'can_edit': False}


@router.get('/students/{sid}/trails')
def trails(sid: str, context=Depends(learner), db: Session = Depends(session, scope='function')):
    return student_trails(sid, context.adult, db)


@router.get('/students/{sid}/trails/{eid}')
def trail(sid: str, eid: str, context=Depends(learner), db: Session = Depends(session, scope='function')):
    return map_detail(sid, eid, context.adult, db)


@router.get('/students/{sid}/journey')
def progress_summary(sid: str, context=Depends(learner), db: Session = Depends(session, scope='function')):
    return journey(db, sid)


@router.get('/students/{sid}/lesson-assignments')
def lessons(sid: str, offset: int = Query(0, ge=0), limit: int = Query(20, ge=1, le=50),
            context=Depends(learner), db: Session = Depends(session, scope='function')):
    return player.assigned_lessons(sid, offset, limit, context.adult, db)


@router.get('/students/{sid}/attempts/{aid}')
def attempt(sid: str, aid: str, context=Depends(learner), db: Session = Depends(session, scope='function')):
    return safe_attempt(player.get_attempt(sid, aid, context.adult, db))


@router.post('/students/{sid}/assignments/{aid}/start')
def start(sid: str, aid: str, context=Depends(learner), db: Session = Depends(session, scope='function'), key: str = Header('', alias='Idempotency-Key')):
    result = activities.start(sid, aid, context.adult, db, key)
    audit(db, context, 'start', key)
    return safe_attempt(result)


@router.post('/students/{sid}/assignments/{aid}/retry')
def retry(sid: str, aid: str, context=Depends(learner), db: Session = Depends(session, scope='function'), key: str = Header('', alias='Idempotency-Key')):
    result = activities.retry(sid, aid, context.adult, db, key)
    audit(db, context, 'retry', key)
    return safe_attempt(result)


@router.post('/students/{sid}/attempts/{aid}/responses')
def answer(sid: str, aid: str, body: c.ResponseCommand, context=Depends(learner), db: Session = Depends(session, scope='function'), key: str = Header('', alias='Idempotency-Key')):
    result = activities.response(sid, aid, body, context.adult, db, key)
    audit(db, context, 'answer', key)
    return safe_attempt(result)


@router.post('/students/{sid}/attempts/{aid}/finish')
def finish(sid: str, aid: str, body: c.Version, context=Depends(learner), db: Session = Depends(session, scope='function'), key: str = Header('', alias='Idempotency-Key')):
    result = activities.finish(sid, aid, body, context.adult, db, key)
    audit(db, context, 'finish', key)
    return safe_attempt(result)


@router.post('/students/{sid}/attempts/{aid}/progress')
def advance(sid: str, aid: str, body: Progress, context=Depends(learner), db: Session = Depends(session, scope='function'), key: str = Header('', alias='Idempotency-Key')):
    return safe_attempt(player.progress(sid, aid, body, context.adult, db, key))


@router.post('/students/{sid}/attempts/{aid}/draft')
def draft(sid: str, aid: str, body: AnswerDraft, context=Depends(learner), db: Session = Depends(session, scope='function'), key: str = Header('', alias='Idempotency-Key')):
    return safe_attempt(player.draft(sid, aid, body, context.adult, db, key))


@router.get('/media/{mid}')
def media(mid: str, context=Depends(learner), db: Session = Depends(session, scope='function')):
    from itertools import chain
    assignments = db.scalars(select(m.Assignment).where(m.Assignment.student_id == context.student.id))
    trails = db.scalars(select(m.TrailEnrollment.snapshot).where(m.TrailEnrollment.student_id == context.student.id))
    if not any(references(body, mid) for body in chain((a.snapshot for a in assignments), trails)):
        raise HTTPException(404)
    asset = db.get(m.MediaAsset, mid)
    if not asset:
        raise HTTPException(404)
    return {'id': asset.id, 'alt': asset.alt, 'width': asset.width, 'height': asset.height,
            'uri': 'data:image/png;base64,' + base64.b64encode(asset.data).decode()}
