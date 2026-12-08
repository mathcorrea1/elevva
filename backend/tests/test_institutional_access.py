import itertools
import pytest
from test_flows import client, headers
from app.core import auth
from app.core.config import settings
from app.features.learners import access, limits
from app.features.commercial import router as commercial


@pytest.fixture
def provider(monkeypatch):
    """Stand-in for the identity service contract; the real library is tested in identity/tests."""
    users, counter = {}, itertools.count(1)

    def call(path, body):
        if path.endswith('provision'):
            if any(u['username'] == body['username'] for u in users.values()):
                return 409, {}
            uid = f'student-user-{next(counter)}'
            users[uid] = {'username': body['username'], 'password': f'sol-lua-{next(counter)}0'}
            return 200, {'user_id': uid, **users[uid]}
        if path.endswith('reset'):
            users[body['user_id']]['password'] = f'mar-rio-{next(counter)}0'
            return 200, {'user_id': body['user_id'], **users[body['user_id']]}
        if path.endswith('verify'):
            found = [uid for uid, u in users.items() if u == body]
            return 200, {'user_id': found[0] if found else None}
        return 200, {'sent': False}

    monkeypatch.setattr(auth, 'identity_internal', call)
    commercial._requests.clear()
    access._attempts.clear()
    return users


def test_password_login_is_restricted_recoverable_and_keeps_preferences(client, provider):
    assert client.post('/students/synthetic-lia/credentials', headers=headers('B')).status_code == 404
    issued = client.post('/students/synthetic-lia/credentials', headers=headers('A')).json()
    assert issued['username'].startswith('lia.') and issued['password']
    assert 'password' not in client.get('/students/synthetic-lia/credentials', headers=headers('A')).json()
    wrong = {'username': issued['username'], 'password': 'errada-errada'}
    assert client.post('/learner/login', json=wrong).status_code == 401
    good = {'username': issued['username'].upper(), 'password': issued['password']}
    response = client.post('/learner/login', json=good)
    assert response.status_code == 200, response.text
    assert response.json()['student']['role'] == 'learner'
    learner = {'Authorization': 'Bearer ' + response.json()['token']}
    for path in ('/me', '/schools', '/students/synthetic-lia/credentials', '/students/synthetic-lia/report'):
        assert client.get(path, headers=learner).status_code == 401
    chosen = {'theme': 'dark', 'contrast': True, 'font_scale': 1.5, 'read_enabled': False, 'reduce_motion': True}
    assert client.put('/learner/me/preferences', json=chosen, headers=learner).status_code == 200
    client.cookies.clear()
    again = client.post('/learner/login', json=good).json()['token']
    assert client.get('/learner/me', headers={'Authorization': 'Bearer ' + again}).json()['preferences'] == chosen
    client.cookies.clear()
    # Assisted recovery ends existing sessions and the old password.
    new = client.post('/students/synthetic-lia/credentials/reset', headers=headers('P', 'reset-1')).json()
    assert new['username'] == issued['username'] and new['password'] != issued['password']
    assert client.get('/learner/me', headers=learner).status_code == 401
    assert client.post('/learner/login', json=good).status_code == 401
    fresh = {'username': new['username'], 'password': new['password']}
    assert client.post('/learner/login', json=fresh).status_code == 200
    client.cookies.clear()
    assert client.post('/students/synthetic-lia/credentials/disable', headers=headers('A')).status_code == 200
    assert client.post('/learner/login', json=fresh).status_code == 401


def test_failures_lock_one_username_without_locking_the_classroom(client, provider):
    issued = client.post('/students/synthetic-lia/credentials', headers=headers('A')).json()
    wrong = {'username': 'outro.1111', 'password': 'nada-nada'}
    for _ in range(limits.USER_LIMIT):
        assert client.post('/learner/login', json=wrong).status_code == 401
    assert client.post('/learner/login', json=wrong).status_code == 429
    good = {'username': issued['username'], 'password': issued['password']}
    assert client.post('/learner/login', json=good).status_code == 200


def test_unconfigured_provider_fails_closed(client, monkeypatch):
    monkeypatch.setattr(settings(), 'student_identity_secret', '')
    assert client.post('/students/synthetic-lia/credentials', headers=headers('A')).status_code == 503


def test_identity_marked_as_student_never_becomes_an_adult(client, monkeypatch):
    class Reply:
        status_code = 200

        def json(self):
            return {'session': {'id': 's'}, 'user': {'id': 'kid', 'email': 'lia.1@alunos.eleva.invalid', 'name': 'Lia'}}

    monkeypatch.setattr(settings(), 'auth_base_url', 'https://identity.example.test')
    monkeypatch.setattr(auth, 'introspect', lambda url, sent: Reply())
    assert client.get('/me', headers={'Authorization': 'Bearer x'}).status_code == 403


def school_with_room(client):
    school = client.post('/schools', json={'name': 'Escola Aurora'}, headers=headers('P', 'sch')).json()
    client.post('/classrooms', json={'school_id': school['id'], 'name': '1º ano A'}, headers=headers('P', 'room'))
    return school['id']


def test_import_previews_applies_once_and_never_overwrites(client, provider):
    sid = school_with_room(client)
    sheet = ('referencia;nome;nascimento;turma\n'
             'M-001;Ana Clara;10/03/2019;1º ano A\n'
             'M-002;Bento Lima;;1º ano a\n'
             'M-002;Repetido;;1º ano A\n'
             'M-003;Cora;31/02/2019;1º ano A\n'
             'M-004;Davi;;Turma inexistente\n'
             'M-005;=CMD();;1º ano A\n')
    url = f'/schools/{sid}/imports'
    assert client.post(url + '/preview', json={'csv': sheet}, headers=headers('Q')).status_code == 404
    preview = client.post(url + '/preview', json={'csv': sheet}, headers=headers('P')).json()
    assert preview['summary'] == {'new': 2, 'unchanged': 0, 'conflict': 0, 'error': 4}
    before = len(client.get('/students', headers=headers('P')).json())
    done = client.post(url, json={'csv': sheet}, headers=headers('P', 'import-1')).json()
    assert len(done['created']) == 2
    assert client.post(url, json={'csv': sheet}, headers=headers('P', 'import-1')).json()['created'] == done['created']
    assert len(client.get('/students', headers=headers('P')).json()) == before + 2
    changed = 'referencia,nome,nascimento,turma\nM-001,Ana Beatriz,,1º ano A\nM-002,Bento Lima,,1º ano A\n'
    again = client.post(url, json={'csv': changed}, headers=headers('P', 'import-2')).json()
    assert again['summary'] == {'new': 0, 'unchanged': 1, 'conflict': 1, 'error': 0} and again['created'] == []
    ids = [row['id'] for row in done['created']]
    batch = client.post(url + '/credentials', json={'student_ids': ids}, headers=headers('P')).json()
    assert [i['status'] for i in batch['items']] == ['created', 'created']
    assert client.post(url + '/credentials', json={'student_ids': ids}, headers=headers('P')).json()['items'][0]['status'] == 'existing'
    assert client.post(url + '/credentials', json={'student_ids': ['synthetic-lia']}, headers=headers('P')).status_code == 404
    assert client.post(url + '/preview', json={'csv': 'nome\nA'}, headers=headers('P')).status_code == 422


def test_presentation_request_is_registered_without_claiming_delivery(client, provider):
    body = {'client_key': 'k' * 20, 'name': 'Marina Alves', 'email': 'marina@rede.example', 'institution': 'Rede Exemplo',
            'role': 'Diretora', 'city': 'Campinas', 'state': 'sp', 'institution_type': 'municipal_department',
            'students': 800, 'schools': 6, 'consent': True}
    first = client.post('/commercial/presentation-requests', json=body)
    assert first.status_code == 201, first.text
    assert first.json()['delivery'] == 'registered'
    assert client.post('/commercial/presentation-requests', json=body).json() == first.json()
    for change in ({'consent': False}, {'email': 'x'}, {'state': 'ZZ'}, {'students': 0}):
        response = client.post('/commercial/presentation-requests', json={**body, **change, 'client_key': 'z' * 20})
        assert response.status_code == 422
