"""Classroom-level AI reading over aggregated answers, always subject to teacher review.

Sends counts per shared activity item: no names, ids of students, free text, supports or levels.
It never suggests a literacy level and never writes to any student's record.
"""
import asyncio
import hashlib
import json
import logging
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Literal, Annotated
import httpx
from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field, ValidationError
from sqlalchemy import select, update, or_
from sqlalchemy.orm import Session
from app.core.auth import identity
from app.core.config import settings
from app.core.database import session
from app.features import models as m
from app.features import ai, knowledge
from app.features.ai_budget import size, excerpt, outbound, MAX_ACTIVITIES
from app.features.classrooms.access import room_access
from app.features.contracts import Review
from app.features.display import content_title
from app.features.records import Records
from app.features.reports.overview import evidence_rows, groups_for

router = APIRouter()
PROMPT = Path(__file__).resolve().parents[2] / 'ia' / 'instrucoes-analise-coletiva.md'
MINIMUM_STUDENTS = 2
Identifier = Annotated[str, Field(min_length=1, max_length=100)]
Groups = Annotated[list[Identifier], Field(min_length=1, max_length=8)]


class Point(BaseModel):
    model_config = ConfigDict(extra='forbid')
    group_ids: Groups
    note: str = Field(min_length=1, max_length=400)


class Suggestion(BaseModel):
    model_config = ConfigDict(extra='forbid')
    activity_id: Identifier
    reason: str = Field(min_length=1, max_length=400)
    group_ids: Groups


class ClassResult(BaseModel):
    model_config = ConfigDict(extra='forbid')
    state: Literal['insufficient', 'suggestion']
    summary: str = Field(min_length=1, max_length=1000)
    attention_points: list[Point] = Field(max_length=5)
    recommendations: list[Suggestion] = Field(max_length=3)
    limitations: list[Annotated[str, Field(min_length=1, max_length=500)]] = Field(min_length=1, max_length=10)


def validate_result(value, snapshot):
    # Titles added by the server are presentation data, not part of the model contract.
    if isinstance(value, dict) and isinstance(value.get('recommendations'), list):
        value = {**value, 'recommendations': [{k: v for k, v in r.items() if k != 'activity_title'} if isinstance(r, dict) else r
                                              for r in value['recommendations']]}
    parsed = ClassResult.model_validate(value)
    groups = {g['id'] for g in snapshot['groups']}
    titles = {a['id']: a['title'] for a in snapshot['allowed_activities']}
    for entry in [*parsed.attention_points, *parsed.recommendations]:
        if not set(entry.group_ids) <= groups:
            raise ValueError('unknown group')
    if any(r.activity_id not in titles for r in parsed.recommendations):
        raise ValueError('unknown activity')
    if parsed.state == 'insufficient' and parsed.recommendations:
        raise ValueError('insufficiency cannot recommend')
    text = json.dumps(value, ensure_ascii=False).lower()
    if any(w in text for w in ('diagnóstico de', 'diagnostico de', 'tem autismo', 'tem dislexia', 'tem tdah')):
        raise ValueError('clinical claim')
    result = parsed.model_dump()
    for entry in result['recommendations']:
        entry['activity_title'] = titles[entry['activity_id']]
    return result


def cohort(db, adult, cid):
    return list(db.scalars(select(m.Student.id).join(m.Enrollment, m.Enrollment.student_id == m.Student.id)
                           .join(m.Grant, m.Grant.student_id == m.Student.id)
                           .where(m.Enrollment.classroom_id == cid, m.Grant.adult_id == adult.id, m.Grant.active == True)
                           .order_by(m.Student.id)))


def visible(db, adult, row):
    """A saved aggregate is readable only while the requester is still linked to everyone counted in it."""
    audience = set(row.snapshot.get('audience') or [])
    return bool(audience) and audience <= set(db.scalars(select(m.Grant.student_id).where(
        m.Grant.adult_id == adult.id, m.Grant.active == True, m.Grant.student_id.in_(audience))))


def candidates(db, adult):
    """Lessons of this teacher first (they can be sent right away), then shared catalogue activities."""
    statuses = ['published'] + (['synthetic'] if settings().synthetic_content_enabled() else [])
    rows = db.scalars(select(m.Content).where(
        m.Content.archived_at.is_(None), m.Content.status.in_(statuses),
        or_((m.Content.kind == 'lesson') & (m.Content.author_id == adult.id), m.Content.kind == 'activity'))
        .order_by(m.Content.title, m.Content.id))
    ordered = sorted(rows, key=lambda c: c.kind != 'lesson')
    return [{'id': c.id, 'title': content_title(c.title, c.status),
             'instructions': c.body.get('instructions') or c.body.get('objective') or ''} for c in ordered]


def snapshot_for(db, adult, cid):
    ids = cohort(db, adult, cid)
    records = Records(db, ids)
    rows = [row for sid in ids for row in evidence_rows(db, sid, records=records)]
    audience = sorted({row['student_id'] for row in rows})
    with_evidence = len(audience)
    # A collective pattern needs the same item answered by more than one student.
    shared = [g for g in groups_for(rows) if g['students'] >= MINIMUM_STUDENTS]
    if with_evidence < MINIMUM_STUDENTS or not shared:
        raise HTTPException(422, 'Ainda não há uma mesma atividade respondida por pelo menos 2 estudantes desta turma. '
                                 'A análise coletiva fica disponível depois dessas respostas.')
    # Retomadas first: lowest share of correct answers, then the most answered.
    shared.sort(key=lambda g: (g['correct'] / g['responses'] if g['responses'] else 1, -g['students'],
                               g['content_id'], g['item_id'], g['supports_used']))
    entries = [{'id': 'g' + str(index), 'title': g['title'], 'skill': g['skill'], 'prompt': g['prompt'][:160],
                'students': g['students'], 'responses': g['responses'], 'correct': g['correct'],
                'pending_review': g['pending_review']} for index, g in enumerate(shared, 1)]
    activities = candidates(db, adult)
    budget = settings().ai_max_snapshot_characters
    snapshot = {'schema_version': 'collective-1',
                'cohort': {'students': len(ids), 'students_with_evidence': with_evidence,
                           'pending_assessment': sum(not records.events['assessment'][sid] for sid in ids)},
                'groups': entries[:1], 'allowed_activities': [excerpt(a) for a in activities[:1]],
                'selection': {'rule': 'itens com menor proporção de acertos primeiro', 'groups_total': len(entries),
                              'groups_included': len(entries), 'activities_total': len(activities),
                              'activities_included': len(activities)}}
    for activity in activities[1:MAX_ACTIVITIES]:
        snapshot['allowed_activities'].append(excerpt(activity))
        if size(snapshot) > budget // 2:
            snapshot['allowed_activities'].pop()
            break
    for entry in entries[1:]:
        snapshot['groups'].append(entry)
        if size(snapshot) > budget:
            snapshot['groups'].pop()
            break
    kept = {a['id'] for a in snapshot['allowed_activities']}
    snapshot['selection'].update(groups_included=len(snapshot['groups']), activities_included=len(kept),
                                 omitted_activity_ids=[a['id'] for a in activities if a['id'] not in kept])
    return snapshot, audience


def provider(snapshot, instruction):
    try:
        return asyncio.run(ai._provider_request(outbound(snapshot), instruction, ClassResult.model_json_schema(), 'eleva_classroom'))
    except TimeoutError:
        raise httpx.ReadTimeout('AI total deadline exceeded')


def view(row):
    snapshot = row.snapshot
    return {**{key: getattr(row, key) for key in ('id', 'classroom_id', 'status', 'origin', 'model', 'created_at', 'result',
                                                  'review', 'reviewed_at', 'revised_result', 'review_note')},
            'evidence': {**{k: snapshot['cohort'][k] for k in ('students', 'students_with_evidence')}, 'groups': snapshot['groups']},
            'selection': {k: v for k, v in snapshot['selection'].items() if not k.startswith('omitted_')}}


@router.post('/classrooms/{cid}/analyses')
def analyze(cid: str, adult=Depends(identity), db: Session = Depends(session, scope='function'),
            key: str = Header('', alias='Idempotency-Key')):
    room_access(db, adult, cid)
    cfg = settings()
    if not key or len(key) > 100:
        raise HTTPException(400, 'Idempotency-Key obrigatório, até 100 caracteres')
    command_key = hashlib.sha256((adult.id + ':class:' + cid + ':' + key).encode()).hexdigest()
    existing = db.scalar(select(m.ClassroomAnalysis).where(m.ClassroomAnalysis.command_key == command_key))
    if existing:
        if not visible(db, adult, existing):
            raise HTTPException(404, 'Análise indisponível para os vínculos atuais.')
        return view(existing)
    if not cfg.groq_api_key:
        raise HTTPException(503, 'A análise com IA ainda não está disponível neste ambiente. Os relatórios da turma continuam disponíveis.')
    snapshot, audience = snapshot_for(db, adult, cid)
    # Kept with the record for access checks; never part of what the provider receives.
    stored = {**snapshot, 'audience': audience}
    instruction = PROMPT.read_text(encoding='utf-8') + knowledge.instructions('analysis')
    prompt_hash = hashlib.sha256(instruction.encode()).hexdigest()
    snapshot_hash = hashlib.sha256(json.dumps(stored, sort_keys=True).encode()).hexdigest()
    row = m.ClassroomAnalysis(classroom_id=cid, adult_id=adult.id, snapshot=stored, snapshot_hash=snapshot_hash,
                              prompt_version=prompt_hash, model=cfg.groq_model, command_key=command_key)
    cutoff = (datetime.now(timezone.utc) - timedelta(hours=24)).isoformat()
    cached = db.scalar(select(m.ClassroomAnalysis).where(
        m.ClassroomAnalysis.classroom_id == cid, m.ClassroomAnalysis.adult_id == adult.id,
        m.ClassroomAnalysis.snapshot_hash == snapshot_hash, m.ClassroomAnalysis.prompt_version == prompt_hash,
        m.ClassroomAnalysis.model == cfg.groq_model, m.ClassroomAnalysis.status == 'completed',
        m.ClassroomAnalysis.created_at >= cutoff).order_by(m.ClassroomAnalysis.created_at.desc()))
    if cached:
        row.status, row.origin, row.result = 'completed', 'cached', cached.result
        row.usage = {'cached_from': cached.id, 'source_date': cached.created_at}
        db.add(row)
        db.flush()
        return view(row)
    if ai.live_calls_today(db) >= cfg.ai_project_daily_limit or ai.live_calls_today(db, adult.id) >= cfg.ai_user_daily_limit:
        raise HTTPException(429, 'Limite diário de IA atingido. Os relatórios da turma continuam disponíveis.')
    if not db.get(m.AIGate, 1):
        db.add(m.AIGate(id=1, busy=False))
        db.flush()
    threshold = (datetime.now(timezone.utc) - timedelta(seconds=cfg.ai_min_start_interval_seconds)).isoformat()
    lock = db.execute(update(m.AIGate).where(
        m.AIGate.id == 1, or_(m.AIGate.busy == False, m.AIGate.last_started_at <= ai.lease_deadline()),
        or_(m.AIGate.last_started_at.is_(None), m.AIGate.last_started_at <= threshold)).values(busy=True, last_started_at=m.now()))
    if lock.rowcount != 1:
        raise HTTPException(429, 'Aguarde antes de iniciar outra análise', headers={'Retry-After': str(cfg.ai_min_start_interval_seconds)})
    db.add(row)
    db.commit()  # Persist pending before the external request.
    try:
        status, output, usage, request_id = provider(snapshot, instruction)
        if output is not None:
            row.result = validate_result(output, snapshot)
        row.status, row.usage, row.request_id = status, usage, request_id
    except httpx.TimeoutException:
        row.status = 'timeout'
    except (ValueError, KeyError, IndexError, TypeError, ValidationError):
        row.status = 'invalid_response'
    except httpx.HTTPError:
        row.status = 'unavailable'
    except Exception:
        row.status = 'unavailable'
        logging.getLogger('eleva.ai').exception('classroom analysis failed')
    finally:
        db.execute(update(m.AIGate).where(m.AIGate.id == 1).values(busy=False))
    db.commit()
    # Access may have changed while waiting for the provider.
    room_access(db, adult, cid)
    if not visible(db, adult, row):
        raise HTTPException(404, 'Análise indisponível para os vínculos atuais.')
    return view(row)


@router.get('/classrooms/{cid}/analyses')
def analyses(cid: str, adult=Depends(identity), db: Session = Depends(session, scope='function')):
    room_access(db, adult, cid)
    rows = list(db.scalars(select(m.ClassroomAnalysis).where(
        m.ClassroomAnalysis.classroom_id == cid, m.ClassroomAnalysis.adult_id == adult.id)
        .order_by(m.ClassroomAnalysis.created_at.desc()).limit(10)))
    for row in rows:
        # A request interrupted by a restart must not look as if it were still running.
        if row.status == 'pending' and row.created_at <= ai.lease_deadline():
            row.status = 'interrupted'
    return [view(row) for row in rows if visible(db, adult, row)]


@router.post('/classrooms/{cid}/analyses/{aid}/review')
def review(cid: str, aid: str, body: Review, adult=Depends(identity), db: Session = Depends(session, scope='function')):
    room_access(db, adult, cid)
    row = db.get(m.ClassroomAnalysis, aid)
    if not row or row.classroom_id != cid or row.adult_id != adult.id or not visible(db, adult, row):
        raise HTTPException(404)
    revised = None
    if body.decision == 'edited':
        if not body.revised_result or len(body.note) < 10:
            raise HTTPException(422, 'Ajuste exige resultado completo e justificativa de pelo menos 10 caracteres')
        try:
            revised = validate_result(body.revised_result, row.snapshot)
        except ValueError:
            raise HTTPException(422, 'Ajuste contém referência ou conteúdo inválido')
    if row.review and row.review == body.decision and row.review_note == body.note and row.revised_result == revised:
        return view(row)
    if row.status != 'completed' or row.review:
        raise HTTPException(409, 'Análise indisponível para revisão')
    result = db.execute(update(m.ClassroomAnalysis).where(m.ClassroomAnalysis.id == aid, m.ClassroomAnalysis.review.is_(None))
                        .values(review=body.decision, reviewed_at=m.now(), revised_result=revised, review_note=body.note))
    if result.rowcount != 1:
        raise HTTPException(409, 'Revisão já registrada')
    db.refresh(row)
    return view(row)
