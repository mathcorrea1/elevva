"""Who may still read a saved classroom analysis, the shared AI quota and competing reviews."""
import pytest
from sqlalchemy import update

from tests.test_flows import client, headers
from tests.test_lesson_screens import create
from tests.test_stabilization import enrol, send, answer_single, database, commit
from app.core.config import settings
from app.features import ai_collective, models as m


@pytest.fixture
def analysed(client, monkeypatch):
    """A classroom with three answered students and one completed analysis (provider replaced)."""
    room, school, ids = enrol(client, 3)
    row = create(client)
    for index, task in enumerate(send(client, row, 'class', student_ids=ids)['tasks']):
        answer_single(client, task['student_id'], task['id'], 'a', f'x{index}-')
    monkeypatch.setattr(settings(), 'groq_api_key', 'test-only')
    monkeypatch.setattr(settings(), 'ai_min_start_interval_seconds', 0)
    calls = []

    def fake(snapshot, instruction):
        calls.append(snapshot)
        return 'completed', {'state': 'insufficient', 'summary': 'Teste.', 'attention_points': [],
                             'recommendations': [], 'limitations': ['Teste.']}, {}, 'request'

    monkeypatch.setattr(ai_collective, 'provider', fake)
    url = f'/classrooms/{room}/analyses'
    result = client.post(url, json={}, headers=headers('P', 'first'))
    assert result.status_code == 200, result.text
    return {'url': url, 'school': school, 'ids': ids, 'result': result.json(), 'calls': calls}


def revoke(student, adult='test-P'):
    generator, db = database()
    db.execute(update(m.Grant).where(m.Grant.student_id == student, m.Grant.adult_id == adult).values(active=False))
    commit(generator)


def test_saved_analysis_is_withheld_once_a_counted_student_link_is_revoked(client, analysed):
    url, result = analysed['url'], analysed['result']
    revoke(analysed['ids'][0])
    assert client.get(url, headers=headers('P')).json() == []
    review = client.post(url + '/' + result['id'] + '/review', json={'decision': 'accepted'}, headers=headers('P', 'late'))
    assert review.status_code == 404
    # Retrying the original request must not hand the old aggregate back either.
    assert client.post(url, json={}, headers=headers('P', 'first')).status_code == 404
    fresh = client.post(url, json={}, headers=headers('P', 'after')).json()
    assert fresh['origin'] == 'live' and fresh['evidence']['students_with_evidence'] == 2
    assert [r['id'] for r in client.get(url, headers=headers('P')).json()] == [fresh['id']]


def test_a_manager_without_student_links_sees_nobody_elses_analysis(client, analysed):
    url = analysed['url']
    added = client.post(f'/schools/{analysed["school"]}/staff', json={'adult_id': 'test-Q', 'role': 'manager'},
                        headers=headers('P', 'manager'))
    assert added.status_code in (200, 201), added.text
    assert client.get(url, headers=headers('Q')).json() == []
    assert client.post(url + '/' + analysed['result']['id'] + '/review', json={'decision': 'accepted'},
                       headers=headers('Q', 'm')).status_code == 404
    assert client.post(url, json={}, headers=headers('Q', 'mine')).status_code == 422
    assert len(analysed['calls']) == 1


def test_classroom_and_individual_analyses_share_one_daily_quota(client, analysed, monkeypatch):
    monkeypatch.setattr(settings(), 'ai_project_daily_limit', 1)
    individual = client.post('/students/synthetic-lia/analyses', json={}, headers=headers('A', 'over'))
    assert individual.status_code == 429, individual.text


def test_competing_review_cannot_overwrite_an_earlier_decision(client, analysed, monkeypatch):
    url, result = analysed['url'], analysed['result']
    seen = {}
    access, original = ai_collective.room_access, ai_collective.validate_result

    def capture(db, adult, cid):
        seen['db'] = db
        return access(db, adult, cid)

    def competing(value, snapshot):
        # Another review lands after this request read the row as unreviewed.
        seen['db'].execute(update(m.ClassroomAnalysis).where(m.ClassroomAnalysis.id == result['id'])
                           .values(review='rejected').execution_options(synchronize_session=False))
        return original(value, snapshot)

    monkeypatch.setattr(ai_collective, 'room_access', capture)
    monkeypatch.setattr(ai_collective, 'validate_result', competing)
    late = client.post(url + '/' + result['id'] + '/review', headers=headers('P', 'late'),
                       json={'decision': 'edited', 'note': 'Ajuste feito pelo docente.', 'revised_result': result['result']})
    assert late.status_code == 409, late.text
    assert client.get(url, headers=headers('P')).json()[0]['revised_result'] is None
