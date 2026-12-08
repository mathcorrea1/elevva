import uuid
import pytest
from test_flows import client, headers
from tests.test_lesson_screens import create, assign
from app.features.learners import access


@pytest.fixture(autouse=True)
def clear_throttle():
    access._attempts.clear()
    yield
    access._attempts.clear()


def issue(client, actor='A', key=None):
    response = client.post('/students/synthetic-lia/learner-access', headers=headers(actor, key or str(uuid.uuid4())))
    assert response.status_code == 200, response.text
    return response.json()


def enter(client, code):
    response = client.post('/learner/redeem', json={'code': code})
    assert response.status_code == 200, response.text
    return {'Authorization': 'Bearer ' + response.json()['token']}


def test_code_idempotency_single_use_scope_and_native_logout(client):
    assert client.post('/students/synthetic-lia/learner-access', headers=headers('B', str(uuid.uuid4()))).status_code == 404
    key = str(uuid.uuid4())
    code = issue(client, key=key)
    assert issue(client, key=key)['code'] == code['code']
    learner = enter(client, code['code'].lower())
    assert client.post('/learner/redeem', json={'code': code['code']}, headers={'Origin': 'http://localhost:8081'}).status_code == 401
    me = client.get('/learner/me', headers=learner)
    assert me.status_code == 200 and me.json()['student']['name'] == 'Lia'
    assert me.json()['student']['role'] == 'learner'
    assert client.get('/learner/students/synthetic-caio/care', headers=learner).status_code == 404
    for path in ('/me', '/schools', '/students/synthetic-lia/report', '/students/synthetic-lia/analyses'):
        assert client.get(path, headers=learner).status_code == 401
    assert client.get('/me').status_code == 401  # A learner cookie blocks any latent adult cookie session.
    assert client.get('/learner/students/synthetic-lia/report', headers=learner).status_code == 404
    care = client.get('/learner/students/synthetic-lia/care', headers=learner).json()
    assert not care['can_view_sensitive'] and 'sensitive_notes' not in care and 'characteristics' not in care
    assert client.post('/learner/logout', json={}).status_code == 403
    assert client.post('/learner/logout', json={}, headers=learner).status_code == 200
    assert client.get('/learner/me', headers=learner).status_code == 401


def test_revoking_issuer_grant_invalidates_learning_session(client):
    code = issue(client, actor='P')
    learner = enter(client, code['code'])
    grants = client.get('/students/synthetic-lia/grants', headers=headers('A')).json()
    gid = next(g['id'] for g in grants if g['adult_id'] == 'test-P')
    assert client.delete('/students/synthetic-lia/grants/' + gid, headers=headers('A')).status_code == 200
    assert client.get('/learner/me', headers=learner).status_code == 401
    assert client.get('/learner/students/synthetic-lia/journey', headers=learner).status_code == 401
    invitation = client.post('/students/synthetic-lia/invitations', json={'recipient_id': 'test-P', 'role': 'teacher'}, headers=headers('A', 'restore-link')).json()
    assert client.post('/invitations/accept', json={'token': invitation['token']}, headers=headers('P', 'accept-restored')).status_code == 200
    assert client.get('/learner/me', headers=learner).status_code == 401


def test_adult_revoke_and_cookie_origin_validation(client):
    code = issue(client)
    learner = enter(client, code['code'])
    assert client.post('/learner/logout', json={}, headers={'Origin': 'https://hostile.invalid'}).status_code == 403
    assert client.post('/students/synthetic-lia/learner-access/' + code['id'] + '/revoke', headers=headers('B')).status_code == 404
    assert client.post('/students/synthetic-lia/learner-access/' + code['id'] + '/revoke', headers=headers('A')).status_code == 200
    assert client.get('/learner/me', headers=learner).status_code == 401
    assert client.post('/learner/exit', json={}, headers={'Origin': 'http://localhost:8081'}).status_code == 200
    assert access.COOKIE not in client.cookies


def test_invalid_codes_are_throttled(client):
    for _ in range(access.REDEEM_LIMIT):
        assert client.post('/learner/redeem', json={'code': 'AAAAAAAAAAAA'}).status_code == 401
    assert client.post('/learner/redeem', json={'code': 'AAAAAAAAAAAA'}).status_code == 429


def test_code_and_session_expiry_are_enforced_on_server(client, monkeypatch):
    from datetime import datetime, timedelta, timezone
    first = issue(client)
    learner = enter(client, first['code'])
    unused = issue(client)
    future = (datetime.now(timezone.utc) + timedelta(days=2)).isoformat()
    monkeypatch.setattr(access.m, 'now', lambda: future)
    assert client.get('/learner/me', headers=learner).status_code == 401
    assert client.post('/learner/redeem', json={'code': unused['code']}, headers={'Origin': 'http://localhost:8081'}).status_code == 401


def test_real_lesson_execution_resume_and_report_share_events(client):
    lesson = create(client)
    task = assign(client, lesson)
    code = issue(client)
    learner = enter(client, code['code'])
    def h(): return {**learner, 'Idempotency-Key': str(uuid.uuid4())}
    prefix = '/learner/students/synthetic-lia'
    state = client.post(prefix + '/assignments/' + task['id'] + '/start', headers=h()).json()
    assert 'adult_id' not in state
    assert all('answer' not in item for item in state['items'])
    path = prefix + '/attempts/' + state['id']
    for item, value in [('single', 'a'), ('multiple', ['a', 'b']), ('order', ['a', 'b']), ('matching', {'a': 'x', 'b': 'y'}), ('text', 'casa')]:
        response = client.post(path + '/responses', json={'version': state['version'], 'item_id': item, 'value': value}, headers=h())
        assert response.status_code == 200, response.text
        state = response.json()
    resumed = client.get(path, headers=learner).json()
    assert resumed['responses']['text'] == 'casa'
    response = client.post(path + '/progress', json={'version': state['version'], 'cursor': 6, 'acknowledge_screen': 'intro'}, headers=h())
    assert response.status_code == 200, response.text
    state = response.json()
    response = client.post(path + '/finish', json={'version': state['version']}, headers=h())
    assert response.status_code == 200, response.text
    assert response.json()['status'] == 'finished'
    report = client.get('/students/synthetic-lia/report', headers=headers('A')).json()
    assert report['completed_tasks'] == 1
    assert report['comparable_results'][0]['correct'] == 5
    audit = client.get('/students/synthetic-lia/audit', headers=headers('A')).json()
    assert any(e['action'] == 'learner.finish' for e in audit)
