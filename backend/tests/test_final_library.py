from datetime import date
from sqlalchemy import select, func
from test_flows import client, headers
from app.core.database import session
from app.main import app
from app.features import models as m
from app.features.learning import report
from scripts.final_library import seed_final_library, templates
from scripts.seed_final_library import known_students, natural_seed_names, archive_old_examples
import pytest


def test_final_library_is_complete_idempotent_and_preserves_operator_edits(client):
    for db in app.dependency_overrides[session]():
        actor = db.get(m.Adult, 'test-P')
        result = seed_final_library(db, actor, ['synthetic-lia'], date(2026, 12, 14))
        assert result['created_lessons'] == 6 and len(result['lesson_ids']) == 6
        assert {s.question.kind for _, b in templates() for s in b.screens if s.question} == {'single', 'multiple', 'order', 'matching', 'text'}
        counts = (db.scalar(select(func.count()).select_from(m.Content)), db.scalar(select(func.count()).select_from(m.Assignment)), db.scalar(select(func.count()).select_from(m.Attempt)))
        content = db.get(m.Content, result['lesson_ids'][0]);content.title = 'Título ajustado pelo professor';db.flush()
        again = seed_final_library(db, actor, ['synthetic-lia'], date(2026, 12, 14))
        assert again['created_lessons'] == again['new_attempts'] == 0
        assert counts == (db.scalar(select(func.count()).select_from(m.Content)), db.scalar(select(func.count()).select_from(m.Assignment)), db.scalar(select(func.count()).select_from(m.Attempt)))
        assert db.get(m.Content, content.id).title == 'Título ajustado pelo professor'
        assert report(db, 'synthetic-lia')['assigned_tasks'] >= 6


def test_final_library_histories_use_events_and_preserve_other_people_and_revocations(client):
    for db in app.dependency_overrides[session]():
        actor = db.get(m.Adult, 'test-P')
        ids = ['final-student-' + str(n) for n in range(4)]
        for sid in ids:
            db.add(m.Student(id=sid, name='Estudante de teste', supports=[]))
        db.flush()
        for sid in ids:
            db.add(m.Grant(student_id=sid, adult_id=actor.id, role='teacher', active=True))
        db.flush()
        result = seed_final_library(db, actor, ids + ['synthetic-caio'], date(2026, 12, 14))
        assert result['new_attempts'] > 0
        # Occupation alone must not grant the other family's student an assignment.
        assert db.scalar(select(func.count()).select_from(m.Assignment).where(m.Assignment.student_id == 'synthetic-caio')) == 0
        counts = [report(db, sid)['completed_tasks'] for sid in ids]
        assert len(set(counts)) >= 3 and 0 in counts
        assert db.scalar(select(func.count()).select_from(m.Attempt).where(m.Attempt.status == 'in_progress')) > 0
        for attempt in db.scalars(select(m.Attempt).where(m.Attempt.student_id.in_(ids))):
            task = db.get(m.Assignment, attempt.assignment_id)
            stage = db.get(m.LearningStage, task.stage_id)
            assert stage.created_at <= attempt.created_at
            assert attempt.interactions and all(e['item_id'] in attempt.responses for e in attempt.interactions)
            if attempt.status == 'in_progress':
                assert 'conclusao' not in attempt.visited
        grant = db.scalar(select(m.Grant).where(m.Grant.student_id == ids[1], m.Grant.adult_id == actor.id))
        grant.active = False
        db.flush()
        again = seed_final_library(db, actor, ids, date(2026, 12, 14))
        assert again['new_attempts'] == again['created_lessons'] == 0
        assert grant.active is False


def test_repeat_seed_does_not_distribute_a_new_operator_revision(client):
    from app.features.catalog.router import capture_revision
    for db in app.dependency_overrides[session]():
        actor = db.get(m.Adult, 'test-P')
        first = seed_final_library(db, actor, ['synthetic-lia'], date(2026, 12, 14))
        content = db.get(m.Content, first['lesson_ids'][0])
        content.version += 1
        content.title = 'Versão personalizada pelo professor'
        db.flush()
        capture_revision(db, content, actor)
        newer = db.scalar(select(m.ContentRevision).where(m.ContentRevision.content_id == content.id, m.ContentRevision.version == 2))
        newer.publication_status = 'synthetic'
        db.flush()
        before = db.scalar(select(func.count()).select_from(m.Assignment))
        again = seed_final_library(db, actor, ['synthetic-lia'], date(2026, 12, 14))
        assert again['new_attempts'] == again['created_lessons'] == 0
        assert db.scalar(select(func.count()).select_from(m.Assignment)) == before
        assert db.scalar(select(func.count()).select_from(m.Assignment).where(m.Assignment.content_revision_id == newer.id)) == 0


def test_known_students_never_selects_arbitrary_database_records():
    assert known_students({'base': {'students': {'a': 'one'}}, 'pitch': {'students': {'b': 'two'}}}) == ['one', 'two']
    with pytest.raises(ValueError):
        known_students({'unrelated': {'students': ['private-person']}})


def test_label_cleanup_is_bounded_to_known_synthetic_fixtures(client):
    for db in app.dependency_overrides[session]():
        own = db.get(m.Student, 'synthetic-lia')
        other = db.get(m.Student, 'synthetic-caio')
        own.name = 'Lia · fictícia'
        other.name = 'Nome que deve permanecer · fictício'
        db.flush()
        assert natural_seed_names(db, {}, ['synthetic-lia'], []) == 1
        assert own.name == 'Lia'
        assert other.name.endswith(' · fictício')


def test_old_example_cleanup_preserves_edited_content_and_snapshots(client):
    from test_lesson_screens import create
    first = create(client)
    from test_lesson_screens import lesson
    body = lesson();body['title'] = 'Oficina de palavras · cenário fictício'
    second = client.post('/lessons', json=body, headers=headers('P', 'second-draft')).json()
    second = client.post('/lessons/' + second['id'] + '/publish?synthetic=true', json={'version': 1}, headers=headers('P', 'second-publish')).json()
    for db in app.dependency_overrides[session]():
        # Unchanged fixture is archived through lifecycle; another operator title is preserved.
        prior = db.get(m.ContentRevision, second['revision_id'])
        saved = prior.snapshot.copy()
        db.get(m.Content, first['id']).title = 'Conteúdo editado pelo professor · cenário fictício'
        db.get(m.Content, second['id']).title = 'Oficina de palavras'
        db.flush()
        result = archive_old_examples(db, {'base': {'lessons': [first['id'], second['id']]}}, ['test-P'])
        assert result == [second['id']]
        assert prior.snapshot == saved
        assert db.get(m.Content, first['id']).archived_at is None
        assert db.get(m.Content, second['id']).version == 2
        assert archive_old_examples(db, {'base': {'lessons': [second['id']]}}, ['test-P']) == []
