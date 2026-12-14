from test_flows import client, headers
from test_lesson_screens import lesson, assign
from app.features.display import content_title, content_metadata
from app.core.database import session
from app.main import app
from app.features import models as m


def test_synthetic_title_is_clean_in_journey_library_and_player_without_rewriting_snapshot(client):
    title = 'Oficina de palavras · cenário fictício'
    body = lesson();body['title'] = title
    draft = client.post('/lessons', json=body, headers=headers('P', 'display-draft')).json()
    row = client.post('/lessons/' + draft['id'] + '/publish?synthetic=true', json={'version': 1}, headers=headers('P', 'display-publish')).json()
    assert row['title'] == 'Oficina de palavras' and row['status'] == 'synthetic'
    task = assign(client, row)
    tasks = client.get('/students/synthetic-lia/journey', headers=headers('P')).json()['stages'][0]['tasks']
    assert tasks[0]['title'] == 'Oficina de palavras'
    attempt = client.post('/students/synthetic-lia/assignments/' + task['id'] + '/start', headers=headers('A', 'display-start')).json()
    assert attempt['lesson_title'] == 'Oficina de palavras'
    listed = client.get('/lessons?status=available', headers=headers('P')).json()['items']
    assert listed[0]['title'] == 'Oficina de palavras'
    for db in app.dependency_overrides[session]():
        assert db.get(m.ContentRevision, row['revision_id']).snapshot['title'] == title
        assert db.get(m.Content, row['id']).title == title


def test_regular_published_and_draft_titles_are_never_normalized():
    value = 'O que significa demonstração · demonstração'
    assert content_title(value, 'published') == value
    assert content_title(value, 'draft') == value
    assert content_title('Uma demonstração de leitura', 'synthetic') == 'Uma demonstração de leitura'


def test_only_exact_synthetic_fixture_metadata_is_projected_not_answers_or_rules():
    import copy
    old = 'Encontro sintético para comparar registros da mesma versão, sem validação pedagógica.'
    source = {'objective': old, 'answer': {'text': old}, 'normalization': {'text': old}, 'advance_percent': None}
    saved = copy.deepcopy(source)
    projected = content_metadata(source, 'synthetic')
    assert projected['objective'] == 'Explore as palavras e acompanhe suas descobertas.'
    assert projected['answer'] == source['answer'] and projected['normalization'] == source['normalization']
    assert projected['advance_percent'] is None and source == saved
    assert content_metadata(source, 'published') == saved


def test_student_trail_projection_keeps_the_enrollment_snapshot_unchanged(client):
    old = 'Percurso fictício com três encontros. Conteúdos, datas e interações são cenários técnicos, sem aprovação pedagógica.'
    original = {'title': 'Jardim das palavras · demonstração', 'description': old, 'status': 'synthetic', 'lessons': []}
    for db in app.dependency_overrides[session]():
        trail = m.TrailDefinition(author_id='test-P', title=original['title'], description=old, body={'lessons': []}, status='synthetic')
        db.add(trail);db.flush()
        enrolled = m.TrailEnrollment(student_id='synthetic-lia', trail_id=trail.id, trail_version=1, snapshot=original, created_by='test-P')
        db.add(enrolled);db.flush();eid=enrolled.id
    row = client.get('/students/synthetic-lia/trails', headers=headers('A')).json()[0]
    assert row['title'] == 'Jardim das palavras' and 'fictício' not in row['description']
    detail = client.get('/students/synthetic-lia/trails/' + eid, headers=headers('A')).json()
    assert detail['title'] == row['title'] and detail['description'] == row['description']
    for db in app.dependency_overrides[session]():
        assert db.get(m.TrailEnrollment, eid).snapshot == original
