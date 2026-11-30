import pytest
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.core.database import Base, make_engine
from app.features import models as m
from scripts.institution_import import ImportRow, import_rows


@pytest.fixture
def db():
    engine = make_engine('sqlite://')
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        for label in ('A', 'P', 'G', 'Q'):
            db.add(m.Adult(id='operator-' + label, display_name='Fictício ' + label))
        db.flush()
        yield db
    engine.dispose()


actors = {k: 'operator-' + k for k in ('A', 'P', 'G', 'Q')}


def row(**patch):
    return ImportRow.model_validate({'student_key': 'aluno-1', 'student_name': 'Pessoa fictícia',
        'guardian_label': 'A', 'teacher_label': 'P', 'manager_label': 'G',
        'school_key': 'escola-1', 'school_name': 'Escola fictícia', 'school_owner_label': 'P',
        'classroom_key': 'turma-1', 'classroom_name': 'Turma fictícia', **patch})


def test_dry_run_is_read_only_and_apply_is_idempotent_preserving_edits_and_revocations(db):
    rows = [row(), row(student_key='aluno-2', student_name='Outra pessoa fictícia')]
    preview = import_rows(db, rows, actors, 'test-fixture')
    assert preview['unique_students'] == 2
    assert db.scalar(select(func.count()).select_from(m.Student)) == 0
    first = import_rows(db, rows, actors, 'test-fixture', apply=True)
    sid = first['students']['aluno-1']
    db.get(m.Student, sid).name = 'Edição preservada'
    grant = db.scalar(select(m.Grant).where(m.Grant.student_id == sid, m.Grant.adult_id == actors['G']))
    grant.active = False
    second = import_rows(db, rows, actors, 'test-fixture', apply=True)
    assert second['created'] == {}
    assert db.get(m.Student, sid).name == 'Edição preservada'
    assert not grant.active
    assert db.scalar(select(func.count()).select_from(m.Enrollment)) == 2


def test_invalid_last_row_does_not_provision_the_valid_first_row(db):
    rows = [row(), row(student_key='aluno-2', guardian_label='UNKNOWN')]
    with pytest.raises(ValueError):
        import_rows(db, rows, actors, 'invalid', apply=True)
    assert db.scalar(select(func.count()).select_from(m.Student)) == 0
    assert db.scalar(select(func.count()).select_from(m.School)) == 0
    with pytest.raises(ValueError):
        import_rows(db, [row(), row(student_name='Conflito de chave')], actors, 'invalid', apply=True)


def test_independent_student_has_no_enrollment_or_institutional_grant(db):
    independent = ImportRow(student_key='familia', student_name='Fictício independente', guardian_label='A')
    result = import_rows(db, [independent], actors, 'family', apply=True)
    assert db.scalar(select(func.count()).select_from(m.Enrollment)) == 0
    assert db.scalar(select(func.count()).select_from(m.School)) == 0
    grants = list(db.scalars(select(m.Grant).where(m.Grant.student_id == result['students']['familia'])))
    assert len(grants) == 1 and grants[0].adult_id == actors['A']


def test_explicit_existing_binding_cannot_cross_school_ownership(db):
    school = m.School(id='existing-school', name='Escola de outra pessoa', owner_id=actors['Q'])
    db.add(school); db.flush()
    with pytest.raises(ValueError):
        import_rows(db, [row()], actors, 'bound', apply=True, bindings={'schools': {'escola-1': school.id}})
    assert db.scalar(select(func.count()).select_from(m.Student)) == 0
