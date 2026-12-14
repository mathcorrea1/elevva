"""Who can receive content, where it is in use, and removal of drafts nothing depends on.

Listings show only students the requesting adult has an active link with. Sharing content with
another teacher never appears here as access to anyone's students.
"""
from fastapi import APIRouter, Depends, Header, HTTPException, Query
from sqlalchemy import select, func, cast, Text, or_, update
from sqlalchemy.orm import Session
from app.core.auth import identity
from app.core.database import session
from app.features import models as m
from app.features.contracts import Version
from app.features.learning import command
from app.features.records import grants_for
from app.features.classrooms.access import rooms_query, room_access
from app.features.display import content_title
from app.features.lessons.service import lesson_access, revision_for
from app.features.trails.service import catalog_query

router = APIRouter()


def teacher(adult):
    if adult.profession != 'teacher':
        raise HTTPException(403, 'Distribuição de conteúdo exige contexto docente.')


def linked(adult):
    return select(m.Grant.student_id).where(m.Grant.adult_id == adult.id, m.Grant.active == True)


def assessed_among(db, student_ids):
    return set(db.scalars(select(m.Assessment.student_id).where(m.Assessment.student_id.in_(student_ids)).distinct()))


@router.get('/distribution/classrooms')
def classrooms(adult=Depends(identity), db: Session = Depends(session, scope='function')):
    teacher(adult)
    rooms = db.execute(rooms_query(adult).join(m.School, m.School.id == m.Classroom.school_id)
                       .add_columns(m.School.name).order_by(m.School.name, m.Classroom.name)).all()
    pairs = db.execute(select(m.Enrollment.classroom_id, m.Enrollment.student_id).where(
        m.Enrollment.classroom_id.in_([room.id for room, _ in rooms]),
        m.Enrollment.student_id.in_(linked(adult)))).all()
    assessed = assessed_among(db, [sid for _, sid in pairs])
    members = {}
    for room_id, sid in pairs:
        members.setdefault(room_id, []).append(sid)
    return {'items': [{'id': room.id, 'name': room.name, 'school_id': room.school_id, 'school_name': school,
                       'students': len(members.get(room.id, [])),
                       'pending_assessment': sum(sid not in assessed for sid in members.get(room.id, []))}
                      for room, school in rooms]}


@router.get('/distribution/classrooms/{cid}/students')
def classroom_students(cid: str, adult=Depends(identity), db: Session = Depends(session, scope='function')):
    teacher(adult)
    room_access(db, adult, cid)
    rows = db.execute(select(m.Student.id, m.Student.name).join(m.Enrollment, m.Enrollment.student_id == m.Student.id)
                      .where(m.Enrollment.classroom_id == cid, m.Student.id.in_(linked(adult)))
                      .order_by(m.Student.name, m.Student.id).limit(200)).all()
    assessed = assessed_among(db, [sid for sid, _ in rows])
    return {'items': [{'id': sid, 'name': name, 'pending_assessment': sid not in assessed} for sid, name in rows]}


def recipients_overview(db, adult, assignments, offset, limit):
    """Summarises assignments already restricted to the adult's linked students."""
    ids = list({a.student_id for a in assignments})
    started = set(db.scalars(select(m.Attempt.assignment_id).where(m.Attempt.assignment_id.in_([a.id for a in assignments]))))
    assessed = assessed_among(db, ids)
    names = dict(db.execute(select(m.Student.id, m.Student.name).where(m.Student.id.in_(ids))).all())
    by_student = {}
    for task in sorted(assignments, key=lambda a: a.position):
        by_student.setdefault(task.student_id, []).append(task)
    people = {}
    for sid, tasks in by_student.items():
        done = sum(bool(t.completed_at) for t in tasks)
        state = 'completed' if done == len(tasks) else 'in_progress' if done or any(t.id in started for t in tasks) else 'not_started'
        people[sid] = {'id': sid, 'name': names[sid], 'state': state, 'pending_assessment': sid not in assessed,
                       'version': tasks[-1].content_version}
    rooms = db.execute(rooms_query(adult).join(m.School, m.School.id == m.Classroom.school_id)
                       .join(m.Enrollment, m.Enrollment.classroom_id == m.Classroom.id)
                       .where(m.Enrollment.student_id.in_(ids))
                       .add_columns(m.School.name, m.Enrollment.student_id)).all()
    groups = {}
    for room, school, sid in rooms:
        group = groups.setdefault(room.id, {'id': room.id, 'name': room.name, 'school_name': school,
                                           'students': 0, 'completed': 0})
        group['students'] += 1
        group['completed'] += people[sid]['state'] == 'completed'
    ordered = sorted(people.values(), key=lambda p: (p['name'], p['id']))
    counts = {state: sum(p['state'] == state for p in ordered) for state in ('completed', 'in_progress', 'not_started')}
    return {'recipients': {'total': len(ordered), **counts,
                           'pending_assessment': sum(p['pending_assessment'] for p in ordered)},
            'classrooms': sorted(groups.values(), key=lambda g: (g['school_name'], g['name'])),
            'students': ordered[offset:offset + limit],
            'next_offset': offset + limit if offset + limit < len(ordered) else None}, by_student


def mentions(db, model, column, values):
    """Whether any stored JSON references one of these ids."""
    return bool(values) and db.scalar(select(model.id).where(or_(*(cast(column, Text).contains(v) for v in values))).limit(1)) is not None


def lesson_delete_block(db, row):
    """Why this draft must be kept; None when nothing depends on it."""
    revisions = list(db.scalars(select(m.ContentRevision).where(m.ContentRevision.content_id == row.id)))
    ids = [r.id for r in revisions]
    exists = lambda model, *where: db.scalar(select(model.id).where(*where).limit(1)) is not None
    if row.status != 'draft' or any(r.publication_status != 'draft' for r in revisions):
        return 'Esta aula já foi disponibilizada. Arquive para retirá-la das novas escolhas; o histórico é preservado.'
    if (exists(m.Assignment, m.Assignment.content_id == row.id)
            or exists(m.LearningStage, m.LearningStage.lesson_revision_id.in_(ids))
            or exists(m.LessonAssignmentBatch, m.LessonAssignmentBatch.revision_id.in_(ids))):
        return 'Há estudantes ou registros ligados a esta aula. Arquive em vez de excluir.'
    if exists(m.ContentShare, m.ContentShare.content_id == row.id):
        return 'Esta aula foi compartilhada com outro professor. Arquive em vez de excluir.'
    if exists(m.Content, m.Content.origin_content_id == row.id):
        return 'Existem cópias criadas a partir desta aula. Arquive em vez de excluir.'
    if exists(m.ContentReview, m.ContentReview.content_id == row.id):
        return 'Há revisão pedagógica registrada para esta aula. Arquive em vez de excluir.'
    if (mentions(db, m.TrailDefinition, m.TrailDefinition.body, ids)
            or mentions(db, m.TrailRevision, m.TrailRevision.snapshot, ids)
            or mentions(db, m.TrailEnrollment, m.TrailEnrollment.snapshot, ids)):
        return 'Esta aula faz parte de uma trilha. Arquive em vez de excluir.'
    return None


def trail_delete_block(db, row):
    revisions = db.scalars(select(m.TrailRevision.snapshot).where(m.TrailRevision.trail_id == row.id))
    if row.status != 'draft' or any(s.get('status') != 'draft' for s in revisions):
        return 'Esta trilha já foi disponibilizada. Arquive em vez de excluir.'
    if db.scalar(select(m.TrailEnrollment.id).where(m.TrailEnrollment.trail_id == row.id).limit(1)):
        return 'Há estudantes ligados a esta trilha. Arquive em vez de excluir.'
    return None


def permission(row, adult, reason):
    if row.author_id != adult.id:
        return {'allowed': False, 'reason': 'Somente o autor pode excluir.'}
    return {'allowed': reason is None, 'reason': reason}


@router.get('/lessons/{lid}/usage')
def lesson_usage(lid: str, offset: int = Query(0, ge=0), limit: int = Query(20, ge=1, le=50),
                 adult=Depends(identity), db: Session = Depends(session, scope='function')):
    teacher(adult)
    row = db.get(m.Content, lid)
    if not row or row.kind != 'lesson':
        raise HTTPException(404, 'Aula indisponível.')
    # Author, accepted share or public lesson: the same rule that allows opening it.
    if row.author_id != adult.id:
        share = db.scalar(select(m.ContentShare).where(m.ContentShare.content_id == lid, m.ContentShare.recipient_id == adult.id,
                                                       m.ContentShare.status == 'accepted').limit(1))
        lesson_access(db, adult, row, db.get(m.ContentRevision, share.revision_id) if share else revision_for(db, row))
    assignments = list(db.scalars(select(m.Assignment).where(m.Assignment.content_id == lid,
                                                             m.Assignment.student_id.in_(linked(adult)))))
    result, by_student = recipients_overview(db, adult, assignments, offset, limit)
    stage_ids = [a.stage_id for a in assignments if a.stage_id]
    stages = {s.id: s for s in db.scalars(select(m.LearningStage).where(m.LearningStage.id.in_(stage_ids)))}
    for person in result['students']:
        first = stages.get(by_student[person['id']][0].stage_id)
        person['assigned_at'] = first.created_at if first else None
    revision_ids = list(db.scalars(select(m.ContentRevision.id).where(m.ContentRevision.content_id == lid)))
    trails = [t for t in db.scalars(catalog_query(db, adult))
              if any(l.get('lesson_revision_id') in revision_ids for l in t.body['lessons'])]
    return {**result,
            'trails': [{'id': t.id, 'title': content_title(t.title, t.status), 'status': t.status,
                        'archived': bool(t.archived_at)} for t in trails],
            'shares': db.scalar(select(func.count()).select_from(m.ContentShare).where(
                m.ContentShare.content_id == lid, m.ContentShare.created_by == adult.id, m.ContentShare.status != 'revoked')),
            'delete': permission(row, adult, lesson_delete_block(db, row))}


@router.get('/trails/{tid}/usage')
def trail_usage(tid: str, offset: int = Query(0, ge=0), limit: int = Query(20, ge=1, le=50),
                adult=Depends(identity), db: Session = Depends(session, scope='function')):
    teacher(adult)
    row = db.scalar(catalog_query(db, adult).where(m.TrailDefinition.id == tid))
    if not row:
        raise HTTPException(404, 'Trilha indisponível.')
    enrollments = {e.id: e for e in db.scalars(select(m.TrailEnrollment).where(
        m.TrailEnrollment.trail_id == tid, m.TrailEnrollment.student_id.in_(linked(adult))))}
    pairs = db.execute(select(m.Assignment, m.LearningStage.enrollment_id, m.LearningStage.id)
                       .join(m.LearningStage, m.LearningStage.id == m.Assignment.stage_id)
                       .where(m.LearningStage.enrollment_id.in_(list(enrollments)))).all()
    result, _ = recipients_overview(db, adult, [task for task, _, _ in pairs], offset, limit)
    for person in result['students']:
        own = [e for e in enrollments.values() if e.student_id == person['id']]
        latest = max(own, key=lambda e: (e.trail_version, e.created_at))
        lessons = {}
        for task, enrollment_id, stage_id in pairs:
            if enrollment_id == latest.id:
                lessons.setdefault(stage_id, []).append(bool(task.completed_at))
        person.update(version=latest.trail_version, assigned_at=latest.created_at,
                      completed_lessons=sum(all(v) for v in lessons.values()), total_lessons=len(lessons))
    return {**result, 'delete': permission(row, adult, trail_delete_block(db, row))}


@router.post('/lessons/{lid}/delete')
def delete_lesson(lid: str, body: Version, adult=Depends(identity), db: Session = Depends(session, scope='function'),
                  key: str = Header('', alias='Idempotency-Key')):
    teacher(adult)

    def action():
        # Looked up inside the command so that retrying a confirmed deletion returns the same answer.
        row = db.scalar(select(m.Content).where(m.Content.id == lid).with_for_update())
        if not row or row.kind != 'lesson' or row.author_id != adult.id:
            raise HTTPException(404, 'Aula indisponível.')
        if row.version != body.version:
            raise HTTPException(409, 'Dados alterados; recarregue antes de excluir')
        reason = lesson_delete_block(db, row)
        if reason:
            raise HTTPException(409, reason)
        # The generation record stays (provenance and quota); only its pointer to the draft is cleared.
        db.execute(update(m.LessonGeneration).where(m.LessonGeneration.content_id == lid).values(content_id=None))
        for revision in db.scalars(select(m.ContentRevision).where(m.ContentRevision.content_id == lid)):
            db.delete(revision)
        db.flush()
        db.delete(row)
        db.flush()
        return {'id': lid, 'deleted': True}
    return command(db, adult, key, 'delete-lesson:' + lid, body.model_dump(), action)


@router.post('/trails/{tid}/delete')
def delete_trail(tid: str, body: Version, adult=Depends(identity), db: Session = Depends(session, scope='function'),
                 key: str = Header('', alias='Idempotency-Key')):
    teacher(adult)

    def action():
        row = db.scalar(select(m.TrailDefinition).where(m.TrailDefinition.id == tid).with_for_update())
        if not row or row.author_id != adult.id:
            raise HTTPException(404, 'Trilha indisponível.')
        if row.version != body.version:
            raise HTTPException(409, 'Dados alterados; recarregue antes de excluir')
        reason = trail_delete_block(db, row)
        if reason:
            raise HTTPException(409, reason)
        for revision in db.scalars(select(m.TrailRevision).where(m.TrailRevision.trail_id == tid)):
            db.delete(revision)
        db.flush()
        db.delete(row)
        db.flush()
        return {'id': tid, 'deleted': True}
    return command(db, adult, key, 'delete-trail:' + tid, body.model_dump(), action)
