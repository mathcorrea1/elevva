"""Add-only CSV import by a school manager. Existing records are never silently changed or relinked."""
import csv
import io
import re
from datetime import date, datetime
from fastapi import APIRouter, Depends, Header, HTTPException, Response
from sqlalchemy.exc import SQLAlchemyError
from pydantic import Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.auth import identity
from app.core.database import session
from app.features import models as m
from app.features.contracts import Input
from app.features.learning import command, grant
from app.features.learners.credentials import create_login, reset_login, login_of, once
from .access import school_access
from .links import active_teacher, link, is_manager, assign_teacher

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
    school = db.get(m.School, school_id)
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
            teacher = active_teacher(db, school, found[0])
            item.update(status='new', room=found[0], born=born, teacher=teacher, without_teacher=not teacher,
                        message='Será cadastrado.' if teacher else
                        'Será cadastrado sem professor: a turma não tem titular ativo. Só a gestão terá acesso.')
    return result


def public(items):
    summary = {status: sum(i['status'] == status for i in items) for status in ('new', 'unchanged', 'conflict', 'error')}
    return {'summary': summary,
            'without_teacher': sorted({i['classroom'] for i in items if i.get('without_teacher')}),
            'rows': [{k: v for k, v in i.items() if k not in ('room', 'born', 'teacher', 'without_teacher')}
                     for i in items]}


@router.post('/schools/{sid}/imports/preview')
def preview(sid: str, body: Sheet, adult=Depends(identity), db: Session = Depends(session, scope='function')):
    school_access(db, adult, sid, True)
    return public(analyse(db, sid, body.csv))


@router.post('/schools/{sid}/imports')
def apply(sid: str, body: Sheet, adult=Depends(identity), db: Session = Depends(session, scope='function'),
          key: str = Header('', alias='Idempotency-Key')):
    school = school_access(db, adult, sid, True)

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
            link(db, school, student.id, adult.id, 'owner')
            # Checked now, not at preview time: a teacher may have left since then.
            teacher = active_teacher(db, school, room)
            if teacher and teacher != adult.id:
                link(db, school, student.id, teacher, 'teacher')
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


def batch_ids(db, adult, sid, body):
    school_access(db, adult, sid, True)
    ids = list(dict.fromkeys(body.student_ids))
    for student_id in ids:
        if not db.scalar(select(m.StudentReference.id).where(m.StudentReference.school_id == sid,
                                                             m.StudentReference.student_id == student_id)):
            raise HTTPException(404, 'Estudante não pertence a uma importação desta escola.')
        grant(db, adult, student_id)
    return ids


@router.post('/schools/{sid}/imports/credentials')
def credentials(sid: str, body: Batch, response: Response, adult=Depends(identity),
                db: Session = Depends(session, scope='function')):
    """First provisioning, one result per student. Repeating it never changes an existing password."""
    ids = batch_ids(db, adult, sid, body)
    response.headers['Cache-Control'] = 'no-store'
    items, unavailable = [], False
    for student_id in ids:
        student = db.get(m.Student, student_id)
        base = {'student_id': student_id, 'name': student.name, 'username': None, 'password': None}
        row = login_of(db, student_id)
        if row:
            items.append({**base, 'username': row.username, 'status': 'existing'})
            continue
        if unavailable:
            items.append({**base, 'status': 'failed'})
            continue
        try:
            card = create_login(db, adult, student)
            db.commit()  # Each delivered password keeps its link even if a later one fails.
            items.append({**card, 'status': 'created'})
        except (HTTPException, SQLAlchemyError):
            db.rollback()
            unavailable = True
            items.append({**base, 'status': 'failed'})
    return {'items': items}


@router.post('/schools/{sid}/imports/credentials/recover')
def recover(sid: str, body: Batch, response: Response, adult=Depends(identity),
            db: Session = Depends(session, scope='function'), key: str = Header('', alias='Idempotency-Key')):
    """New passwords for cards that never reached anyone. Accesses already used are left alone."""
    ids = batch_ids(db, adult, sid, body)
    response.headers['Cache-Control'] = 'no-store'

    def work():
        items = []
        for student_id in ids:
            student = db.get(m.Student, student_id)
            base = {'student_id': student_id, 'name': student.name, 'username': None, 'password': None}
            row = login_of(db, student_id)
            used = db.scalar(select(m.LearnerAccess.id).where(
                m.LearnerAccess.student_id == student_id,
                m.LearnerAccess.request_key.like('password:%')).limit(1))
            if not row:
                items.append({**base, 'status': 'missing'})
            elif used:
                items.append({**base, 'username': row.username, 'status': 'in_use'})
            else:
                try:
                    with db.begin_nested():
                        items.append({**reset_login(db, adult, student, row), 'status': 'reset'})
                except HTTPException:
                    items.append({**base, 'username': row.username, 'status': 'failed'})
        return {'items': items}
    return {'items': once(db, adult, key, 'credential-recover:' + sid, body.model_dump(), work)}


TEACHER_COLUMNS = ['identificador', 'turma', 'titular']


def analyse_teachers(db, school, text):
    """Associates existing teacher accounts. It creates no account, never promotes and never reactivates."""
    text = text.lstrip('\ufeff')
    delimiter = ';' if text.split('\n', 1)[0].count(';') else ','
    try:
        rows = [[c.strip() for c in r] for r in csv.reader(io.StringIO(text), delimiter=delimiter, strict=True)]
    except csv.Error:
        raise HTTPException(422, 'Não foi possível ler o arquivo. Salve a planilha como CSV UTF-8.')
    if not rows or [c.lower() for c in rows[0]] != TEACHER_COLUMNS:
        raise HTTPException(422, 'A primeira linha deve ser: identificador;turma;titular')
    body = [(n, r) for n, r in enumerate(rows[1:], start=2) if any(r)]
    if not body or len(body) > 200:
        raise HTTPException(422, 'Envie de 1 a 200 linhas por arquivo.')
    rooms = {}
    for room in db.scalars(select(m.Classroom).where(m.Classroom.school_id == school.id)):
        rooms.setdefault(room.name.strip().casefold(), []).append(room)
    seen, leading, result = set(), set(), []
    for line, cells in body:
        item = {'line': line, 'name': cells[0], 'status': 'error', 'message': ''}
        result.append(item)
        if len(cells) != 3 or cells[2].casefold() not in ('sim', 'não', 'nao', ''):
            item['message'] = 'Use 3 colunas; em titular escreva sim ou não.'
            continue
        adult_id, classroom, titular = cells[0], cells[1], cells[2].casefold() == 'sim'
        person = db.get(m.Adult, adult_id)
        found = rooms.get(classroom.casefold(), [])
        if not person or person.profession != 'teacher' or adult_id == school.owner_id:
            item['message'] = 'Identificador não corresponde a outra conta docente.'
        elif len(found) != 1:
            item['message'] = 'Turma não encontrada nesta escola (ou nome repetido).'
        elif (adult_id, found[0].id) in seen:
            item['message'] = 'Linha repetida neste arquivo.'
        else:
            room = found[0]
            seen.add((adult_id, room.id))
            member = db.scalar(select(m.SchoolAccess).where(m.SchoolAccess.school_id == school.id,
                                                            m.SchoolAccess.adult_id == adult_id))
            placed = db.scalar(select(m.ClassroomStaff).where(m.ClassroomStaff.classroom_id == room.id,
                                                              m.ClassroomStaff.adult_id == adult_id))
            current = active_teacher(db, school, room)
            if (member and not member.active) or (placed and not placed.active):
                item.update(status='conflict', message='Conta desligada anteriormente. Reative na equipe, se for o caso.')
            elif titular and (room.id in leading or (current and current != adult_id
                                                     and not is_manager(db, school, current))):
                item.update(status='conflict', message='A turma já tem professor titular. Troque na tela da turma.')
            elif placed and (not titular or current == adult_id):
                item.update(status='unchanged', message='Já associado. Nada será alterado.')
            else:
                if titular:
                    leading.add(room.id)
                item.update(status='new', message='Será associado como titular.' if titular else 'Será associado à turma.',
                            room=room, titular=titular, adult_id=adult_id)
    return result


def public_teachers(items):
    summary = {status: sum(i['status'] == status for i in items) for status in ('new', 'unchanged', 'conflict', 'error')}
    return {'summary': summary, 'rows': [{k: i[k] for k in ('line', 'name', 'status', 'message')} for i in items]}


@router.post('/schools/{sid}/teacher-imports/preview')
def preview_teachers(sid: str, body: Sheet, adult=Depends(identity), db: Session = Depends(session, scope='function')):
    school = school_access(db, adult, sid, True)
    return public_teachers(analyse_teachers(db, school, body.csv))


@router.post('/schools/{sid}/teacher-imports')
def apply_teachers(sid: str, body: Sheet, adult=Depends(identity), db: Session = Depends(session, scope='function'),
                   key: str = Header('', alias='Idempotency-Key')):
    school = school_access(db, adult, sid, True)

    def action():
        items = analyse_teachers(db, school, body.csv)
        for item in items:
            if item['status'] != 'new':
                continue
            room, person = item['room'], item['adult_id']
            if not db.scalar(select(m.SchoolAccess.id).where(m.SchoolAccess.school_id == sid,
                                                             m.SchoolAccess.adult_id == person)):
                db.add(m.SchoolAccess(school_id=sid, adult_id=person, role='teacher'))
            if not db.scalar(select(m.ClassroomStaff.id).where(m.ClassroomStaff.classroom_id == room.id,
                                                               m.ClassroomStaff.adult_id == person)):
                db.add(m.ClassroomStaff(classroom_id=room.id, adult_id=person))
            db.flush()
            if item['titular']:
                assign_teacher(db, school, room, person, adult.id)
            item['name'] = db.get(m.Adult, person).display_name
        db.flush()
        return public_teachers(items)
    return command(db, adult, key, 'teacher-import:' + sid, body.model_dump(), action)
