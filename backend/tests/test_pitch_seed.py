from pathlib import Path
import pytest
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.core.database import Base, make_engine
from app.features import models as m
from app.features.learning import report
from scripts.review_data import seed_review_data
from scripts.pitch_data import seed_pitch_data
from scripts.institution_import import load_rows


@pytest.fixture
def dataset():
    engine = make_engine('sqlite://')
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        actors = {label: 'pitch-' + label for label in 'ABPQGH'}
        for label, sid in actors.items():
            db.add(m.Adult(id=sid, display_name='Pessoa fictícia ' + label))
        db.flush()
        base = seed_review_data(db, actors)
        rows = load_rows(Path(__file__).parents[1] / 'demo/estudantes-pitch.csv')
        result = seed_pitch_data(db, actors, base, rows)
        yield db, actors, base, rows, result
    engine.dispose()


def test_pitch_repeated_seed_preserves_edits_revocations_and_no_duplicate_events(dataset):
    db, actors, base, rows, first = dataset
    sid = next(iter(first['students'].values()))
    db.get(m.Student, sid).name = 'Nome editado'
    link = db.scalar(select(m.Grant).where(m.Grant.student_id == sid, m.Grant.adult_id == actors['P']))
    link.active = False
    before = {t.name: db.scalar(select(func.count()).select_from(t)) for t in Base.metadata.sorted_tables}
    second = seed_pitch_data(db, actors, base, rows)
    assert second['created'] == {}
    assert before == {t.name: db.scalar(select(func.count()).select_from(t)) for t in Base.metadata.sorted_tables}
    assert db.get(m.Student, sid).name == 'Nome editado' and not link.active
    assert len(first['students']) + len(base['students']) == 22
    assert db.get(m.Adult, actors['P']).entry_context == 'teacher'
    assert db.get(m.Adult, actors['G']).entry_context == 'manager'


def test_pitch_reports_come_from_attempts_and_keep_comparison_conditions(dataset):
    db, _, _, _, result = dataset
    finished_counts = set()
    for key, sid in result['students'].items():
        value = report(db, sid)
        attempts = list(db.scalars(select(m.Attempt).where(m.Attempt.student_id == sid)))
        finished = [a for a in attempts if a.status == 'finished']
        finished_counts.add(len(finished))
        assert value['finished_attempts'] == len(finished)
        assert sum(p['activities'] for p in value['series']) == len(finished)
        assert value['completed_tasks'] == db.scalar(select(func.count()).select_from(m.Assignment).where(m.Assignment.student_id == sid, m.Assignment.completed_at.is_not(None)))
        assert db.get(m.Student, sid).confirmed_level is None
        for attempt in attempts:
            assert all(e['supports_used'] == attempt.supports_used for e in attempt.interactions)
            assert all(e['at'] >= attempt.created_at for e in attempt.interactions)
            if attempt.finished_at:
                assert all(e['at'] <= attempt.finished_at for e in attempt.interactions)
        care = db.get(m.StudentCare, sid)
        if care and attempts:
            assert all('large_text' in a.supports_used for a in attempts)
        assert result['reports'][key]['completed_tasks'] == value['completed_tasks']
    assert len(finished_counts) >= 3  # Different evidence profiles, not just different names.
    assert db.scalar(select(func.count()).select_from(m.ContentReview)) == 0


def test_independent_family_remains_outside_school_and_initial_states_have_no_fake_results(dataset):
    db, actors, _, _, result = dataset
    independent = result['students']['familia']
    assert db.scalar(select(func.count()).select_from(m.Enrollment).where(m.Enrollment.student_id == independent)) == 0
    grants = list(db.scalars(select(m.Grant).where(m.Grant.student_id == independent)))
    assert [(g.adult_id, g.role) for g in grants] == [(actors['A'], 'owner')]
    empty = [sid for sid in result['students'].values() if not report(db, sid)['assessments']]
    assert empty
    for sid in empty:
        value = report(db, sid)
        assert value['finished_attempts'] == value['completed_tasks'] == 0
        from app.features.activities.journey import journey
        assert all(task['locked'] for stage in journey(db, sid)['stages'] for task in stage['tasks'])
