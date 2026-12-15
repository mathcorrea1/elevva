from test_flows import client, headers
from app.main import app
from app.core.database import session
from app.features.models import Adult


def test_operator_starting_context_is_not_a_permission_and_owner_can_remain_teacher(client):
    # Owning a school enables a context, but must not override the teacher's default.
    teacher = client.get('/me', headers=headers('P')).json()
    assert 'manager' in teacher['available_journeys']
    assert teacher['default_journey'] == 'teacher'
    override = app.dependency_overrides[session]
    with next(override()) as db:
        for subject in ('test-P', 'test-Q'):
            db.get(Adult, subject).entry_context = 'manager'
        db.commit()
    assert client.get('/me', headers=headers('P')).json()['default_journey'] == 'manager'
    unlinked = client.get('/me', headers=headers('Q')).json()
    assert unlinked['default_journey'] == 'teacher'
    assert 'manager' not in unlinked['available_journeys']
    school = client.get('/schools', headers=headers('P')).json()[0]['id']
    assert client.get('/institutional/overview?school_id=' + school, headers=headers('Q')).status_code == 404
    assert client.patch('/me', json={'display_name': 'Tentativa', 'profession': 'teacher', 'entry_context': 'manager'}, headers=headers('Q')).status_code == 422


def test_journey_selection_never_grants_institution_or_student_access(client):
    assert 'manager' not in client.get('/me', headers=headers('Q')).json()['available_journeys']


    assert client.patch('/me', json={'display_name': 'Professor de teste', 'profession': 'teacher'}, headers=headers('Q')).status_code == 200
    assert 'manager' not in client.get('/me', headers=headers('Q')).json()['available_journeys']
    school = client.get('/schools', headers=headers('P')).json()[0]['id']
    url = '/institutional/overview?school_id=' + school
    assert client.get(url, headers=headers('Q')).status_code == 404
    command = '/schools/' + school + '/staff'
    assert client.post(command, json={'adult_id': 'test-Q', 'role': 'manager'}, headers=headers('P', 'grant-manager')).status_code == 200
    assert 'manager' in client.get('/me', headers=headers('Q')).json()['available_journeys']
    data = client.get(url, headers=headers('Q'))
    assert data.status_code == 200, data.text
    assert data.json()['summary']['classrooms'] > 0
    assert data.json()['summary']['students'] == 0
    assert data.json()['summary']['completed_tasks'] == 0
    assert client.get('/students/synthetic-lia', headers=headers('Q')).status_code == 404
    assert client.post(command, json={'adult_id': 'test-Q', 'role': 'manager', 'active': False}, headers=headers('P', 'revoke-manager')).status_code == 200
    assert client.get(url, headers=headers('Q')).status_code == 404
    assert 'manager' not in client.get('/me', headers=headers('Q')).json()['available_journeys']


def test_institutional_authorization_is_independent_of_self_declared_profession(client):
    assert client.patch('/me', json={'display_name': 'Titular fictício', 'profession': 'guardian'}, headers=headers('P')).status_code == 200
    me = client.get('/me', headers=headers('P')).json()
    assert 'manager' in me['available_journeys']
    overview = client.get('/reports/overview?school_id=synthetic-school', headers=headers('P'))
    assert overview.status_code == 200 and overview.json()['scope'] == 'school'
    assert overview.json()['totals']['students'] == 1
    assert client.post('/classrooms', json={'school_id': 'synthetic-school', 'name': 'Turma autorizada'}, headers=headers('P', 'room-by-owner')).status_code == 200
    assert client.get('/reports/overview?school_id=synthetic-school', headers=headers('A')).status_code == 404
    filtered = client.get('/students-page?school_id=synthetic-school', headers=headers('P'))
    assert filtered.status_code == 200 and filtered.json()['total'] == 1
    assert client.get('/students-page?school_id=synthetic-school', headers=headers('A')).status_code == 404


def test_authorized_manager_can_create_school_after_family_context_without_global_student_access(client):
    granted = client.post('/schools/synthetic-school/staff', json={'adult_id': 'test-Q', 'role': 'manager'}, headers=headers('P', 'manager-context-grant'))
    assert granted.status_code == 200
    assert client.patch('/me', json={'display_name': 'Gestor em contexto familiar', 'profession': 'guardian'}, headers=headers('Q')).status_code == 200
    created = client.post('/schools', json={'name': 'Instituição autorizada'}, headers=headers('Q', 'manager-new-school'))
    assert created.status_code == 200 and created.json()['owner_id'] == 'test-Q'
    assert client.get('/students/synthetic-lia', headers=headers('Q')).status_code == 404
    assert client.post('/schools', json={'name': 'Sem autorização'}, headers=headers('B', 'guardian-new-school')).status_code == 403


def test_summary_of_all_authorized_schools_is_unique_and_isolated(client):
    """Two schools sharing people and one student count each of them once."""
    from app.features import models as m
    empty = client.get('/institutional/overview', headers=headers('Q')).json()
    assert empty['summary'] is None and empty['scope'] == 'all_authorized_schools'
    single = client.get('/institutional/overview', headers=headers('P')).json()
    assert single['summary']['school_count'] == 1
    scoped = client.get('/institutional/overview?school_id=synthetic-school', headers=headers('P')).json()
    assert scoped['scope'] == 'school' and 'school_count' not in scoped['summary']
    assert {**scoped['summary'], 'school_count': 1} == single['summary']

    override = app.dependency_overrides[session]
    with next(override()) as db:
        first_room = db.query(m.Classroom).filter_by(school_id='synthetic-school').first()
        student_id = db.query(m.Enrollment).filter_by(classroom_id=first_room.id).first().student_id
        second = m.School(name='Segunda escola fictícia', owner_id='test-P')
        db.add(second)
        db.flush()
        room = m.Classroom(name='Turma compartilhada', school_id=second.id, teacher_id=first_room.teacher_id)
        db.add(room)
        db.flush()
        db.add(m.Enrollment(student_id=student_id, classroom_id=room.id))
        # A school managed by someone else must never enter the totals.
        foreign = m.School(name='Escola alheia fictícia', owner_id='test-Q')
        db.add(foreign)
        db.flush()
        db.add(m.Classroom(name='Turma alheia', school_id=foreign.id, teacher_id='test-Q'))
        db.commit()

    combined = client.get('/institutional/overview', headers=headers('P')).json()
    assert combined['pagination']['total'] == 2
    assert combined['school_count'] == combined['summary']['school_count'] == 2
    assert combined['summary']['classrooms'] == single['summary']['classrooms'] + 1
    for field in ('students', 'team_members', 'completed_tasks', 'finished_attempts', 'observations', 'pending_followups'):
        assert combined['summary'][field] == single['summary'][field], field
    assert combined['series'] == single['series']
    # Totals describe every managed school, not only the returned page.
    paged = client.get('/institutional/overview?offset=20', headers=headers('P')).json()
    assert paged['schools'] == [] and paged['summary'] == combined['summary']
    other = client.get('/institutional/overview', headers=headers('Q')).json()
    assert other['summary']['school_count'] == 1 and other['summary']['students'] == 0
    assert other['summary']['classrooms'] == 1 and other['summary']['completed_tasks'] == 0
