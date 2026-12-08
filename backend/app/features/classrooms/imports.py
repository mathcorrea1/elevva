"""Add-only CSV import by a school manager. Existing records are never silently changed or relinked."""
import csv
import io
import re
from datetime import date, datetime
from fastapi import APIRouter, Depends, Header, HTTPException, Response
from pydantic import Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.auth import identity
from app.core.database import session
from app.features import models as m
from app.features.contracts import Input
from app.features.learning import command, grant
from app.features.learners.credentials import issue_credentials
from .access import school_access

router = APIRouter()
COLUMNS = ('referencia', 'nome', 'nascimento', 'turma')
MAX_ROWS = 1000


class Sheet(Input):
    csv: str = Field(min_length=1, max_length=200_000)


def parse(text):
    text = text.lstrip('﻿')
    header = text.split('\n', 1)[0]
    delimiter = ';' if header.count(';') >= header.count(',') else ','
    try:
        rows = [[cell.strip() for cell in row]
                for row in csv.reader(io.StringIO(text), delimiter=delimiter, strict=True)]
    except csv.Error:
        raise HTTPException(422, 'Não foi possível ler o arquivo. Salve a planilha como CSV UTF-8.')
    if not rows or [c.lower().replace('ê', 'e') for c in rows[0]] != list(COLUMNS):
        raise HTTPException(422, 'A primeira linha deve ser: referencia;nome;nascimento;turma')
    body = [(number, row) for number, row in enumerate(rows[1:], start=2) if any(row)]
    if not body or len(body) > MAX_ROWS:
        raise HTTPException(422, f'Envie de 1 a {MAX_ROWS} estudantes por arquivo.')
    return body


def birth(value):
    if not value:
        return None
    for pattern in ('%d/%m/%Y', '%Y-%m-%d'):
        try:
            found = datetime.strptime(value, pattern).date()
        except ValueError:
            continue
        if date(1900, 1, 1) <= found <= date.today():
            return found
    raise ValueError


def analyse(db, school_id, text):
    rooms = {}
    for room in db.scalars(select(m.Classroom).where(m.Classroom.school_id == school_id)):
        rooms.setdefault(room.name.strip().casefold(), []).append(room)
    known = {r.reference: r.student_id for r in db.scalars(
        select(m.StudentReference).where(m.StudentReference.school_id == school_id))}
    seen, result = set(), []
    for line, cells in parse(text):
        item = {'line': line, 'reference': cells[0], 'name': cells[1] if len(cells) > 1 else '',
                'classroom': cells[3] if len(cells) > 3 else '', 'status': 'error', 'message': ''}
        result.append(item)
        if len(cells) != len(COLUMNS):
            item['message'] = 'A linha precisa ter exatamente 4 colunas.'
            continue
        reference, name, born, classroom = cells
        repeated = reference in seen
        seen.add(reference)
        if not re.fullmatch(r'[A-Za-z0-9._-]{1,40}', reference):
            item['message'] = 'Referência obrigatória: letras, números, ponto, hífen ou sublinhado (até 40).'
            continue
        if repeated:
            item['message'] = 'Referência repetida neste arquivo.'
            continue
        if not 2 <= len(name) <= 60 or name[0] in '=+-@':
            item['message'] = 'Nome deve ter de 2 a 60 caracteres e começar por letra.'
            continue
        try:
            born = birth(born)
        except ValueError:
            item['message'] = 'Nascimento inválido. Use DD/MM/AAAA ou deixe vazio.'
            continue
        found = rooms.get(classroom.casefold(), [])
        if len(found) != 1:
            item['message'] = 'Há mais de uma turma com este nome.' if found else 'Turma não encontrada nesta escola.'
        elif reference in known:
            student = db.get(m.Student, known[reference])
            enrolled = db.scalar(select(m.Enrollment.id).where(m.Enrollment.student_id == student.id,
                                                              m.Enrollment.classroom_id == found[0].id))
            differs = [label for label, changed in (
                ('nome', student.name != name), ('nascimento', bool(born) and student.birth_date != born),
                ('turma', not enrolled)) if changed]
            item.update(status='conflict' if differs else 'unchanged',
                        message='Já cadastrado com outro dado (' + ', '.join(differs) + '). Nada será alterado.'
                        if differs else 'Já cadastrado. Nada será alterado.')
        else:
            item.update(status='new', message='Será cadastrado.', room=found[0], born=born)
    return result


def public(items):
    summary = {status: sum(i['status'] == status for i in items) for status in ('new', 'unchanged', 'conflict', 'error')}
    return {'summary': summary, 'rows': [{k: v for k, v in i.items() if k not in ('room', 'born')} for i in items]}


@router.post('/schools/{sid}/imports/preview')
def preview(sid: str, body: Sheet, adult=Depends(identity), db: Session = Depends(session, scope='function')):
    school_access(db, adult, sid, True)
    return public(analyse(db, sid, body.csv))


@router.post('/schools/{sid}/imports')
def apply(sid: str, body: Sheet, adult=Depends(identity), db: Session = Depends(session, scope='function'),
          key: str = Header('', alias='Idempotency-Key')):
    school_access(db, adult, sid, True)

    def action():
        items = analyse(db, sid, body.csv)
        created = []
        for item in items:
            if item['status'] != 'new':
                continue
            room = item['room']
            student = m.Student(name=item['name'], birth_date=item['born'], supports=[])
            db.add(student)
            db.flush()
            db.add(m.Grant(student_id=student.id, adult_id=adult.id, role='owner'))
            if room.teacher_id != adult.id:
                db.add(m.Grant(student_id=student.id, adult_id=room.teacher_id, role='teacher'))
            db.add(m.Enrollment(classroom_id=room.id, student_id=student.id))
            db.add(m.StudentReference(school_id=sid, student_id=student.id, reference=item['reference'],
                                      created_by=adult.id))
            db.add(m.AuditEvent(student_id=student.id, adult_id=adult.id, action='student.imported', resource_id=sid))
            created.append({'id': student.id, 'name': student.name, 'reference': item['reference']})
        db.flush()
        return {**public(items), 'created': created}
    return command(db, adult, key, 'import:' + sid, body.model_dump(), action)


class Batch(Input):
    student_ids: list[str] = Field(min_length=1, max_length=40)


@router.post('/schools/{sid}/imports/credentials')
def credentials(sid: str, body: Batch, response: Response, adult=Depends(identity),
                db: Session = Depends(session, scope='function')):
    school_access(db, adult, sid, True)
    ids = list(dict.fromkeys(body.student_ids))
    for student_id in ids:
        if not db.scalar(select(m.StudentReference.id).where(m.StudentReference.school_id == sid,
                                                             m.StudentReference.student_id == student_id)):
            raise HTTPException(404, 'Estudante não pertence a uma importação desta escola.')
        grant(db, adult, student_id)
    response.headers['Cache-Control'] = 'no-store'
    items, skipped = [], []
    for student_id in ids:
        # A batch never resets a password that may already be in use.
        if db.scalar(select(m.StudentLogin.id).where(m.StudentLogin.student_id == student_id)):
            skipped.append(student_id)
            continue
        items.append(issue_credentials(db, adult, db.get(m.Student, student_id)))
        db.commit()  # Each delivered password keeps its link even if a later one fails.
    return {'items': items, 'skipped': skipped}
