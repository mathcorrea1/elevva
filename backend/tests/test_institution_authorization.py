import pytest
from fastapi import HTTPException
from sqlalchemy import select
from test_flows import client, headers
from test_institutional_access import provider
from app.core import auth
from app.core.database import session
from app.features import models as m
from app.features.learners import limits
from app.main import app


def db_scope():
    return app.dependency_overrides[session]()


def institution(client):
    """Q manages a school; P is the teacher of its only room."""
    sid = client.post('/schools', json={'name': 'Escola Norte'}, headers=headers('Q', 's')).json()['id']
    room = client.post('/classrooms', json={'school_id': sid, 'name': '2º ano'}, headers=headers('Q', 'c')).json()['id']
    assert staff(client, sid, True, 'join').status_code == 200
    done = client.post(f'/classrooms/{room}/teacher', json={'adult_id': 'test-P'}, headers=headers('Q', 'titular'))
    assert done.status_code == 200, done.text
    return sid, room


def staff(client, sid, active, key, role='teacher', person='test-P'):
    return client.post(f'/schools/{sid}/staff', json={'adult_id': person, 'role': role, 'active': active},
                       headers=headers('Q', key))


def sheet(*references):
    return {'csv': 'referencia;nome;nascimento;turma\n' + ''.join(f'{r};Aluno {r};;2º ano\n' for r in references)}


def bring(client, sid, *references, key='import'):
    done = client.post(f'/schools/{sid}/imports', json=sheet(*references), headers=headers('Q', key))
    assert done.status_code == 200, done.text
    return [row['id'] for row in done.json()['created']]


def reads(client, label, student):
    return [client.get(f'/students/{student}{path}', headers=headers(label)).status_code for path in ('', '/report')]


def test_departed_teacher_gets_nothing_and_loses_institutional_access(client):
    sid, room = institution(client)
    [before] = bring(client, sid, 'A1')
    assert reads(client, 'P', before) == [200, 200]
    assert staff(client, sid, False, 'leave').status_code == 200
    assert reads(client, 'P', before) == [404, 404]
    preview = client.post(f'/schools/{sid}/imports/preview', json=sheet('A2'), headers=headers('Q')).json()
    assert preview['without_teacher'] == ['2º ano'] and 'sem professor' in preview['rows'][0]['message']
    [after] = bring(client, sid, 'A2', key='second')
    assert reads(client, 'P', after) == [404, 404]
    assert reads(client, 'Q', after) == [200, 200]
    # Coming back to the team alone restores nothing; assigning the room is an explicit decision.
    assert staff(client, sid, True, 'return').status_code == 200
    assert reads(client, 'P', before) == [404, 404]
    assert client.post(f'/classrooms/{room}/teacher', json={'adult_id': 'test-P'},
                       headers=headers('Q', 'again')).json()['students_linked'] == 2
    assert reads(client, 'P', after) == [200, 200]


def test_removal_from_the_room_revokes_but_keeps_independent_links(client):
    sid, room = institution(client)
    [student] = bring(client, sid, 'B1')
    family = client.post(f'/students/{student}/invitations', json={'role': 'guardian', 'recipient_id': 'test-A'},
                         headers=headers('Q', 'invite')).json()
    assert client.post('/invitations/accept', json={'token': family['token']}, headers=headers('A')).status_code == 200
    # P also has a link of their own, unrelated to the school.
    own = client.post('/students/register', json={'name': 'Aluno proprio', 'classroom_id': room, 'school_id': sid},
                      headers=headers('P', 'own')).json()['id']
    out = client.post(f'/classrooms/{room}/staff', json={'adult_id': 'test-P', 'active': False},
                      headers=headers('Q', 'out'))
    assert out.status_code == 200
    assert reads(client, 'P', student) == [404, 404]
    assert reads(client, 'A', student) == [200, 200]
    assert reads(client, 'P', own) == [200, 200]
    assert room not in [r['id'] for r in client.get('/classrooms', headers=headers('P')).json()]


def test_demoted_manager_hands_ownership_to_the_school(client):
    sid, _ = institution(client)
    assert staff(client, sid, True, 'promote', role='manager').status_code == 200
    done = client.post(f'/schools/{sid}/imports', json=sheet('C1'), headers=headers('P', 'by-manager')).json()
    student = done['created'][0]['id']
    assert reads(client, 'Q', student) == [404, 404]
    assert staff(client, sid, False, 'dismiss', role='manager').status_code == 200
    assert reads(client, 'P', student) == [404, 404]
    assert client.get(f'/students/{student}', headers=headers('Q')).json()['role'] == 'owner'


def test_repeated_creation_never_replaces_a_delivered_password(client, provider):
    first = client.post('/students/synthetic-lia/credentials', headers=headers('A')).json()
    assert client.post('/students/synthetic-lia/credentials', headers=headers('A')).status_code == 409
    login = {'username': first['username'], 'password': first['password']}
    assert client.post('/learner/login', json=login).status_code == 200
    client.cookies.clear()
    reset = client.post('/students/synthetic-lia/credentials/reset', headers=headers('A', 'r1')).json()
    replay = client.post('/students/synthetic-lia/credentials/reset', headers=headers('A', 'r1')).json()
    assert reset['password'] and replay['password'] is None
    assert client.post('/learner/login', json={**login, 'password': reset['password']}).status_code == 200
    for scope in db_scope():
        stored = str([row.response for row in scope.scalars(select(m.Command))])
        assert reset['password'] not in stored and first['password'] not in stored


def test_provider_failure_midway_reports_each_item_and_is_recoverable(client, provider, monkeypatch):
    sid, _ = institution(client)
    ids = bring(client, sid, 'D1', 'D2', 'D3')
    working, calls = auth.identity_internal, []

    def flaky(path, body):
        calls.append(path)
        if len(calls) == 2:
            raise auth.IdentityUnavailable()
        return working(path, body)
    monkeypatch.setattr(auth, 'identity_internal', flaky)
    url = f'/schools/{sid}/imports/credentials'
    batch = client.post(url, json={'student_ids': ids}, headers=headers('Q'))
    assert batch.status_code == 200, batch.text
    assert [i['status'] for i in batch.json()['items']] == ['created', 'failed', 'failed']
    delivered = batch.json()['items'][0]
    monkeypatch.setattr(auth, 'identity_internal', working)
    again = client.post(url, json={'student_ids': ids}, headers=headers('Q')).json()['items']
    assert [i['status'] for i in again] == ['existing', 'created', 'created']
    first = {'username': delivered['username'], 'password': delivered['password']}
    assert client.post('/learner/login', json=first).status_code == 200
    client.cookies.clear()
    # The whole response got lost: recovery renews only cards nobody has used.
    recovered = client.post(url + '/recover', json={'student_ids': ids}, headers=headers('Q', 'rec')).json()['items']
    assert [i['status'] for i in recovered] == ['in_use', 'reset', 'reset']
    assert recovered[1]['password'] and client.post('/learner/login', json=first).status_code == 200
    client.cookies.clear()
    replay = client.post(url + '/recover', json={'student_ids': ids}, headers=headers('Q', 'rec')).json()['items']
    assert [i['password'] for i in replay] == [None, None, None]


def test_sign_in_limits_are_stored_and_spraying_does_not_lock_the_school(client, provider, monkeypatch):
    issued = client.post('/students/synthetic-lia/credentials', headers=headers('A')).json()
    monkeypatch.setattr(limits, 'SPRAY_THRESHOLD', 5)
    for number in range(12):
        client.post('/learner/login', json={'username': f'nome.{number}', 'password': 'errada-errada'})
    one = {'username': 'alvo.1234', 'password': 'errada-errada'}
    codes = [client.post('/learner/login', json=one).status_code for _ in range(4)]
    assert codes == [401, 401, 401, 429]
    good = {'username': issued['username'], 'password': issued['password']}
    assert client.post('/learner/login', json=good).status_code == 200
    for scope in db_scope():
        rows = list(scope.scalars(select(m.LoginAttempt)))
        assert rows and not any('alvo' in row.key for row in rows)


def test_unreachable_provider_does_not_consume_attempts(client, provider, monkeypatch):
    def down(path, body):
        raise auth.IdentityUnavailable()
    monkeypatch.setattr(auth, 'identity_internal', down)
    body = {'username': 'lia.1111', 'password': 'qualquer-coisa'}
    assert {client.post('/learner/login', json=body).status_code for _ in range(12)} == {503}


def test_teacher_import_only_associates_existing_accounts_and_never_reactivates(client):
    sid = client.post('/schools', json={'name': 'Escola Sul'}, headers=headers('Q', 's2')).json()['id']
    client.post('/classrooms', json={'school_id': sid, 'name': '2º ano'}, headers=headers('Q', 'c2'))
    [student] = bring(client, sid, 'E1')
    url = f'/schools/{sid}/teacher-imports'
    text = {'csv': 'identificador;turma;titular\ntest-P;2º ano;sim\nninguem;2º ano;não\ntest-A;2º ano;não\n'}
    assert client.post(url + '/preview', json=text, headers=headers('P')).status_code == 404
    preview = client.post(url + '/preview', json=text, headers=headers('Q')).json()
    assert preview['summary'] == {'new': 1, 'unchanged': 0, 'conflict': 0, 'error': 2}
    assert reads(client, 'P', student) == [404, 404]
    assert client.post(url, json=text, headers=headers('Q', 't1')).status_code == 200
    assert reads(client, 'P', student) == [200, 200]
    assert staff(client, sid, False, 'off').status_code == 200
    again = client.post(url, json=text, headers=headers('Q', 't2')).json()
    assert again['summary']['conflict'] == 1 and reads(client, 'P', student) == [404, 404]


def test_expired_commercial_contacts_are_deleted(client, provider):
    for scope in db_scope():
        scope.add(m.PresentationRequest(client_key='old' * 8, details={}, created_at='2020-01-01T00:00:00+00:00'))
    body = {'client_key': 'n' * 20, 'name': 'Marina Alves', 'email': 'marina@rede.example', 'institution': 'Rede',
            'role': 'Diretora', 'city': 'Campinas', 'state': 'SP', 'institution_type': 'other', 'students': 10,
            'consent': True}
    assert client.post('/commercial/presentation-requests', json=body).status_code == 201
    for scope in db_scope():
        assert [r.client_key for r in scope.scalars(select(m.PresentationRequest))] == ['n' * 20]
