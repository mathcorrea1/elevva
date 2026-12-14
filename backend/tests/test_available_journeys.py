from test_flows import client, headers


def journeys(client, label):
    response = client.get('/me', headers=headers(label))
    assert response.status_code == 200
    return response.json()['available_journeys']


def test_teacher_and_guardian_only_see_linked_roles(client):
    assert journeys(client, 'A') == ['guardian']
    assert journeys(client, 'B') == ['guardian']
    assert journeys(client, 'P') == ['teacher', 'manager']
    assert journeys(client, 'Q') == ['teacher']
    # Self-declaration never makes a family account a teacher.
    assert client.patch('/me', json={'display_name': 'Responsável', 'profession': 'teacher'}, headers=headers('A')).status_code == 200
    assert journeys(client, 'A') == ['guardian']


def test_manager_role_is_not_automatically_teacher_or_guardian(client):
    from app.main import app
    from app.core.database import session
    from app.features import models as m
    from sqlalchemy import update
    with next(app.dependency_overrides[session]()) as db:
        db.execute(update(m.Grant).where(m.Grant.adult_id == 'test-Q').values(active=False))
        db.commit()
    client.post('/schools/synthetic-school/staff', json={'adult_id': 'test-Q', 'role': 'manager'}, headers=headers('P', 'grant-only-manager'))
    assert journeys(client, 'Q') == ['manager']
    assert client.get('/students/synthetic-lia/report', headers=headers('Q')).status_code == 404


def test_family_invitation_adds_role_and_revocation_removes_it(client):
    invite = client.post('/students/synthetic-lia/invitations', json={'role': 'guardian', 'recipient_id': 'test-Q'}, headers=headers('A', 'invite-family')).json()
    assert client.post('/invitations/accept', json={'token': invite['token']}, headers=headers('Q', 'accept-family')).status_code == 200
    assert journeys(client, 'Q') == ['guardian', 'teacher']
    grants = client.get('/students/synthetic-lia/grants', headers=headers('A')).json()
    grant = next(row for row in grants if row['adult_id'] == 'test-Q')
    assert client.delete('/students/synthetic-lia/grants/' + grant['id'], headers=headers('A')).status_code == 200
    assert journeys(client, 'Q') == ['teacher']
