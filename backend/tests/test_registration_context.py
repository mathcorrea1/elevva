from test_flows import client, headers


def test_school_registration_requires_a_matching_authorized_classroom_and_is_visible(client):
    before = client.get('/students', headers=headers('P')).json()
    body = {'name': 'Aluno do ensaio institucional', 'school_id': 'synthetic-school'}
    missing = client.post('/students/register', headers=headers('P', 'school-no-class'), json=body)
    assert missing.status_code == 422
    assert client.get('/students', headers=headers('P')).json() == before
    body['classroom_id'] = 'synthetic-classroom'
    saved = client.post('/students/register', headers=headers('P', 'school-with-class'), json=body)
    assert saved.status_code == 201, saved.text
    again = client.post('/students/register', headers=headers('P', 'school-with-class'), json=body)
    assert again.json()['id'] == saved.json()['id']
    listing = client.get('/students-page?school_id=synthetic-school&classroom_id=synthetic-classroom', headers=headers('P')).json()
    assert saved.json()['id'] in [row['id'] for row in listing['items']]
    assert client.post('/students/register', headers=headers('B', 'foreign-school-register'), json=body).status_code == 404
    assert client.get('/students/' + saved.json()['id'], headers=headers('B')).status_code == 404


def test_family_registration_still_allows_no_school(client):
    saved = client.post('/students/register', headers=headers('A', 'family-no-school'), json={'name': 'Estudante acompanhado em família'})
    assert saved.status_code == 201
    assert saved.json()['role'] == 'owner'
    assert client.get('/students/' + saved.json()['id'], headers=headers('A')).status_code == 200
