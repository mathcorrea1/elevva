"""Validated add-only CSV provisioning by a local operator; never a public permission endpoint."""
import argparse
import csv
import json
import uuid
from pathlib import Path
from pydantic import Field
from sqlalchemy import select
from app.features import models as m
from app.features.contracts import Input
from app.core.database import SessionLocal
from scripts.prepare_local import require_local_database, ROOT


class ImportRow(Input):
    student_key: str = Field(pattern=r'^[a-z0-9-]{2,40}$')
    student_name: str = Field(min_length=2, max_length=100)
    guardian_label: str = Field(min_length=1, max_length=20)
    teacher_label: str = Field(default='', max_length=20)
    manager_label: str = Field(default='', max_length=20)
    school_key: str = Field(default='', max_length=40, pattern=r'^[a-z0-9-]*$')
    school_name: str = Field(default='', max_length=120)
    school_owner_label: str = Field(default='', max_length=20)
    classroom_key: str = Field(default='', max_length=40, pattern=r'^[a-z0-9-]*$')
    classroom_name: str = Field(default='', max_length=100)


def load_rows(path):
    with Path(path).open(encoding='utf-8-sig', newline='') as source:
        rows = [ImportRow.model_validate(row) for row in csv.DictReader(source)]
    if not rows or len(rows) > 5000:
        raise ValueError('O arquivo deve conter de1 a5000 linhas.')
    return rows


def import_rows(db, rows, actors, namespace, *, apply=False, bindings=None):
    bindings = bindings or {'schools': {}, 'classrooms': {}}
    named = {'student': {}, 'school': {}, 'classroom': {}}
    for row in rows:
        institutional = bool(row.school_key)
        if institutional != bool(row.classroom_key) or (institutional and not all((row.school_name, row.school_owner_label, row.classroom_name, row.teacher_label))):
            raise ValueError('Escola/turma exigem seus nomes, titular e professor.')
        if not institutional and any((row.school_name, row.school_owner_label, row.classroom_name, row.teacher_label, row.manager_label)):
            raise ValueError('Experiência independente não recebe vínculos institucionais implícitos.')
        for label in filter(None, (row.guardian_label, row.teacher_label, row.manager_label, row.school_owner_label)):
            if label not in actors or not db.get(m.Adult, actors[label]):
                raise ValueError('Há adulto não provisionado no mapa de identidades.')
        for kind, key, definition in [
            ('student', row.student_key, (row.student_name, row.guardian_label)),
            ('school', row.school_key, (row.school_name, row.school_owner_label)),
            ('classroom', row.classroom_key, (row.classroom_name, row.school_key, row.teacher_label)),
        ]:
            if not key:
                continue
            if key in named[kind] and named[kind][key] != definition:
                raise ValueError('A mesma chave externa contém relacionamentos ou nomes conflitantes.')
            named[kind][key] = definition
        if row.school_key in bindings.get('schools', {}):
            school = db.get(m.School, bindings['schools'][row.school_key])
            if not school or school.owner_id != actors[row.school_owner_label]:
                raise ValueError('O vínculo existente da escola não corresponde ao titular declarado.')
        if row.classroom_key in bindings.get('classrooms', {}):
            room = db.get(m.Classroom, bindings['classrooms'][row.classroom_key])
            if not room or room.teacher_id != actors[row.teacher_label] or room.school_id != bindings.get('schools', {}).get(row.school_key):
                raise ValueError('A turma existente não corresponde à escola/professor declarados.')
    if not apply:
        return {'dry_run': True, 'rows': len(rows), 'unique_students': len(named['student']),
                'schools': len(named['school']), 'classrooms': len(named['classroom'])}
    created = {}
    def identify(key): return str(uuid.uuid5(uuid.NAMESPACE_URL, namespace + ':' + key))
    def put(model, key, **fields):
        found = db.get(model, identify(key))
        if found is None:
            found = model(id=identify(key), **fields)
            db.add(found); db.flush()
            created[model.__tablename__] = created.get(model.__tablename__, 0) + 1
        return found
    students = {}
    for row in rows:
        student = put(m.Student, 'student:' + row.student_key, name=row.student_name, supports=[])
        students[row.student_key] = student.id
        def link(label, role):
            if not label:
                return
            if not db.scalar(select(m.Grant.id).where(m.Grant.student_id == student.id, m.Grant.adult_id == actors[label])):
                put(m.Grant, 'grant:' + row.student_key + ':' + label, student_id=student.id, adult_id=actors[label], role=role, active=True)
        link(row.guardian_label, 'owner')
        link(row.teacher_label, 'teacher')
        link(row.manager_label, 'teacher')
        if row.school_key:
            school = db.get(m.School, bindings.get('schools', {}).get(row.school_key)) if row.school_key in bindings.get('schools', {}) else put(m.School, 'school:' + row.school_key, owner_id=actors[row.school_owner_label], name=row.school_name)
            room = db.get(m.Classroom, bindings.get('classrooms', {}).get(row.classroom_key)) if row.classroom_key in bindings.get('classrooms', {}) else put(m.Classroom, 'classroom:' + row.classroom_key, school_id=school.id, teacher_id=actors[row.teacher_label], name=row.classroom_name)
            for label, role in [(row.teacher_label, 'teacher'), (row.manager_label, 'manager')]:
                if label and actors[label] != school.owner_id and not db.scalar(select(m.SchoolAccess.id).where(m.SchoolAccess.school_id == school.id, m.SchoolAccess.adult_id == actors[label])):
                    put(m.SchoolAccess, 'school-access:' + row.school_key + ':' + label, school_id=school.id, adult_id=actors[label], role=role, active=True)
            if not db.scalar(select(m.Enrollment.id).where(m.Enrollment.classroom_id == room.id, m.Enrollment.student_id == student.id)):
                put(m.Enrollment, 'enrollment:' + row.classroom_key + ':' + row.student_key, classroom_id=room.id, student_id=student.id)
        put(m.AuditEvent, 'provisioned:' + row.student_key, student_id=student.id, adult_id=actors[row.guardian_label], action='demo.provisioned', resource_id=student.id)
    return {'dry_run': False, 'created': created, 'students': students}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv', type=Path)
    parser.add_argument('--local-development', action='store_true', required=True)
    parser.add_argument('--apply', action='store_true')
    parser.add_argument('--namespace', default='institution-local-v1')
    args = parser.parse_args()
    require_local_database()
    accounts = json.loads((ROOT / 'identity/review-accounts.local.json').read_text(encoding='utf-8'))
    rows = load_rows(args.csv)
    with SessionLocal.begin() as db:
        result = import_rows(db, rows, {k: a['id'] for k, a in accounts.items()}, args.namespace, apply=args.apply)
    if args.apply:
        (ROOT / '.eleva-local/institution-import.local.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
    print(json.dumps({k: v for k, v in result.items() if k != 'students'}))


if __name__ == '__main__':
    main()
