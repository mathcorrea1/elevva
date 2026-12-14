from test_flows import client, headers
from test_lesson_screens import create, assign, lesson


def test_archive_retry_restore_and_status_filters_preserve_an_assigned_revision(client):
    row = create(client)
    task = assign(client, row)
    lid = row['id']
    url = '/lessons/' + lid
    result = client.post(url + '/archive', json={'version': row['version']}, headers=headers('P', 'archive'))
    assert result.status_code == 200, result.text
    archived = result.json()
    assert archived['archived_at'] and archived['version'] == row['version'] + 1
    assert client.post(url + '/archive', json={'version': row['version']}, headers=headers('P', 'archive')).json() == archived
    assert client.get('/lessons?status=archived', headers=headers('P')).json()['total'] == 1
    assert client.get('/lessons?status=available', headers=headers('P')).json()['total'] == 0
    assert client.get('/lessons', headers=headers('P')).json()['total'] == 0
    # Existing work is independent of the author's library organization.
    existing = client.post('/students/synthetic-lia/assignments/' + task['id'] + '/start', headers=headers('A', 'start'))
    assert existing.status_code == 200 and existing.json()['status'] == 'in_progress'
    denied = client.post(url + '/assign', json={'revision_id': row['revision_id'], 'student_ids': ['synthetic-lia']}, headers=headers('P', 'new-assignment'))
    assert denied.status_code == 409
    restored = client.post(url + '/restore', json={'version': archived['version']}, headers=headers('P', 'restore'))
    assert restored.status_code == 200, restored.text
    assert restored.json()['archived_at'] is None and restored.json()['status'] == 'synthetic'
    assert client.get('/lessons?status=available', headers=headers('P')).json()['total'] == 1


def test_archive_cannot_be_used_by_recipient_or_revoke_an_accepted_share(client):
    row = create(client)
    url = '/lessons/' + row['id']
    shared = client.post(url + '/shares', json={'revision_id': row['revision_id'], 'recipient_id': 'test-Q', 'can_copy': True}, headers=headers('P', 'share')).json()
    assert client.post('/lesson-shares/' + shared['id'] + '/accept', headers=headers('Q', 'accept')).status_code == 200
    assert client.post(url + '/archive', json={'version': 1}, headers=headers('Q', 'foreign')).status_code == 404
    assert client.post(url + '/archive', json={'version': 1}, headers=headers('P', 'archive')).status_code == 200
    received = client.get('/lessons?scope=shared', headers=headers('Q')).json()
    assert received['total'] == 1 and received['items'][0]['revision_id'] == row['revision_id']
    assert client.get('/lessons/' + row['id'] + '?revision_id=' + row['revision_id'], headers=headers('Q')).status_code == 200
    assert client.get('/lessons?scope=shared&status=archived', headers=headers('Q')).status_code == 422


def test_legacy_content_archive_keeps_lesson_revision_consistent(client):
    row = client.post('/lessons', json=lesson(), headers=headers('P', 'draft')).json()
    response = client.post('/content/' + row['id'] + '/archive', json={'version': 1}, headers=headers('P', 'archive'))
    assert response.status_code == 200
    current = client.get('/lessons/' + row['id'], headers=headers('P'))
    assert current.status_code == 200 and current.json()['archived_at']
    restored = client.post('/content/' + row['id'] + '/restore', json={'version': 2}, headers=headers('P', 'restore'))
    assert restored.status_code == 200
    assert client.get('/lessons?status=draft', headers=headers('P')).json()['items'][0]['version'] == 3


def test_supported_lifecycle_recovers_a_historical_missing_archive_revision(client):
    from app.main import app
    from app.core.database import session
    from app.features import models as m
    row = create(client)
    for db in app.dependency_overrides[session]():
        content = db.get(m.Content, row['id'])
        content.version = 2
        content.archived_at = m.now()
    # Older versions incremented the technical number without capturing the corresponding revision.
    assert client.get('/lessons?status=archived', headers=headers('P')).status_code == 409
    restored = client.post('/lessons/' + row['id'] + '/restore', json={'version': 2}, headers=headers('P', 'restore-legacy'))
    assert restored.status_code == 200 and restored.json()['version'] == 3
    archived = client.post('/lessons/' + row['id'] + '/archive', json={'version': 3}, headers=headers('P', 'archive-legacy'))
    assert archived.status_code == 200 and archived.json()['version'] == 4
    assert client.get('/lessons?status=archived', headers=headers('P')).status_code == 200
    assert client.get('/lessons/' + row['id'] + '?revision_id=' + row['revision_id'], headers=headers('P')).status_code == 200
