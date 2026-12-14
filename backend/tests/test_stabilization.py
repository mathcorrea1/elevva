"""Regressions for the post-APK stabilization: query budgets, AI request size, distribution and removal."""
import json

from sqlalchemy import event

from tests.test_flows import client, headers
from tests.test_lesson_screens import create, lesson
from tests.test_trail_catalog import course
from app.core.config import settings
from app.core.database import session
from app.features import ai, ai_collective, models as m
from app.features.ai_budget import size, outbound
from app.main import app

ROOM = 'synthetic-classroom'


def database():
    generator = app.dependency_overrides[session]()
    return generator, next(generator)


def commit(generator):
    for _ in generator:
        pass


def room_and_school(client):
    room = client.get('/classrooms', headers=headers('P')).json()[0]
    return room['id'], room['school_id']


def enrol(client, total, prefix='turma'):
    """Registers synthetic students in the teacher's classroom, each with an assessment."""
    room, school = room_and_school(client)
    ids = []
    for index in range(total):
        r = client.post('/students/register', json={'name': f'Estudante {prefix} {index:02}', 'classroom_id': room, 'school_id': school},
                        headers=headers('P', f'{prefix}-{index}'))
        assert r.status_code == 201, r.text
        sid = r.json()['id']
        r = client.post('/students/' + sid + '/assessments', headers=headers('P', f'{prefix}-a-{index}'),
                        json={'instrument': 'observacao-inicial', 'evidence': [{'item': 'i', 'response': 'ok'}]})
        assert r.status_code == 200, r.text
        ids.append(sid)
    return room, school, ids


def answer_single(client, sid, task, value, key):
    base = '/students/' + sid
    state = client.post(base + '/assignments/' + task + '/start', headers=headers('P', key + 's')).json()
    r = client.post(base + '/attempts/' + state['id'] + '/responses', headers=headers('P', key + 'r'),
                    json={'version': state['version'], 'item_id': 'single', 'value': value})
    assert r.status_code == 200, r.text
    state = r.json()
    for index, (item, answer) in enumerate([('multiple', ['a', 'b']), ('order', ['a', 'b']), ('matching', {'a': 'x', 'b': 'y'}), ('text', 'casa')]):
        state = client.post(base + '/attempts/' + state['id'] + '/responses', headers=headers('P', f'{key}{index}'),
                            json={'version': state['version'], 'item_id': item, 'value': answer}).json()
    state = client.post(base + '/attempts/' + state['id'] + '/progress', headers=headers('P', key + 'p'),
                        json={'version': state['version'], 'cursor': 6, 'acknowledge_screen': 'intro'}).json()
    r = client.post(base + '/attempts/' + state['id'] + '/finish', headers=headers('P', key + 'f'), json={'version': state['version']})
    assert r.status_code == 200, r.text


def send(client, row, key, **recipients):
    r = client.post('/lessons/' + row['id'] + '/assign', headers=headers('P', key),
                    json={'revision_id': row['revision_id'], **recipients})
    assert r.status_code == 200, r.text
    return r.json()


def statements(client, url):
    generator, db = database()
    engine = db.get_bind()
    commit(generator)
    seen = []

    def count(*args):
        seen.append(1)

    event.listen(engine, 'before_cursor_execute', count)
    try:
        r = client.get(url, headers=headers('P'))
        assert r.status_code == 200, r.text
    finally:
        event.remove(engine, 'before_cursor_execute', count)
    return len(seen)


def test_report_queries_do_not_grow_with_the_classroom(client):
    room, school, first = enrol(client, 3, 'a')
    row = create(client)
    for index, task in enumerate(send(client, row, 'first', classroom_ids=[room])['tasks']):
        answer_single(client, task['student_id'], task['id'], 'a', f't{index}-')
    urls = [f'/reports/overview?school_id={school}&classroom_id={room}', f'/classrooms/{room}/report',
            f'/teaching/context?school_id={school}&classroom_id={room}', f'/students/{first[0]}/investigation?classroom_id={room}',
            f'/classrooms/{room}/report-pdf?detail=detailed']
    before = [statements(client, url) for url in urls]
    enrol(client, 9, 'b')
    send(client, row, 'second', classroom_ids=[room])
    after = [statements(client, url) for url in urls]
    assert after == before, (before, after)
    assert max(after) < 45, after


def test_distribution_reports_recipients_without_duplicating_pending_work(client):
    room, school, ids = enrol(client, 2)
    row = create(client)
    options = client.get('/distribution/classrooms', headers=headers('P')).json()['items']
    chosen = next(o for o in options if o['id'] == room)
    members = client.get(f'/distribution/classrooms/{room}/students', headers=headers('P')).json()['items']
    assert chosen['students'] == len(members) >= 2 and set(ids) <= {s['id'] for s in members}
    assert client.get('/distribution/classrooms', headers=headers('A')).status_code == 403
    assert client.get(f'/distribution/classrooms/{room}/students', headers=headers('Q')).status_code == 404

    first = send(client, row, 'send-1', student_ids=[ids[0]])
    assert (first['assigned'], first['created'], first['already_assigned']) == (1, 1, 0)
    whole = send(client, row, 'send-2', classroom_ids=[room])
    assert whole['assigned'] == chosen['students'] and whole['already_assigned'] == 1
    assert whole['pending_assessment'] == chosen['pending_assessment']
    assert client.get(f'/students/{ids[0]}/lesson-assignments', headers=headers('P')).json()['total'] == 1
    # The student really receives it, unlocked because the initial assessment exists.
    received = client.get(f'/students/{ids[1]}/lesson-assignments', headers=headers('P')).json()['items'][0]
    assert received['state'] == 'available'

    answer_single(client, ids[0], first['tasks'][0]['id'], 'a', 'done-')
    again = send(client, row, 'send-3', student_ids=[ids[0]])
    assert again['created'] == 1, 'finished work may be sent again for new practice'

    usage = client.get(f'/lessons/{row["id"]}/usage', headers=headers('P')).json()
    assert usage['recipients']['total'] == whole['assigned']
    person = next(s for s in usage['students'] if s['id'] == ids[0])
    assert person['state'] == 'in_progress' and person['assigned_at']
    assert next(c for c in usage['classrooms'] if c['id'] == room)['students'] == whole['assigned']
    assert usage['delete']['allowed'] is False and usage['delete']['reason']
    assert client.get(f'/lessons/{row["id"]}/usage', headers=headers('Q')).status_code == 404


def test_shared_lesson_usage_never_reveals_the_authors_students(client):
    room, school, ids = enrol(client, 2)
    row = create(client)
    send(client, row, 'mine', classroom_ids=[room])
    share = client.post(f'/lessons/{row["id"]}/shares', json={'revision_id': row['revision_id'], 'recipient_id': 'test-Q'},
                        headers=headers('P', 'share')).json()
    client.post(f'/lesson-shares/{share["id"]}/accept', headers=headers('Q', 'accept'))
    usage = client.get(f'/lessons/{row["id"]}/usage', headers=headers('Q'))
    assert usage.status_code == 200, usage.text
    assert usage.json()['recipients']['total'] == 0 and usage.json()['students'] == []
    assert usage.json()['delete'] == {'allowed': False, 'reason': 'Somente o autor pode excluir.'}


def test_only_unreferenced_drafts_can_be_deleted(client):
    draft = client.post('/lessons', json=lesson(), headers=headers('P', 'draft')).json()
    url = '/lessons/' + draft['id']
    assert client.post(url + '/delete', json={'version': 1}, headers=headers('Q', 'foreign')).status_code == 404
    assert client.post(url + '/delete', json={'version': 9}, headers=headers('P', 'stale')).status_code == 409
    assert client.get(url + '/usage', headers=headers('P')).json()['delete'] == {'allowed': True, 'reason': None}
    first = client.post(url + '/delete', json={'version': 1}, headers=headers('P', 'remove'))
    assert first.status_code == 200, first.text
    assert client.post(url + '/delete', json={'version': 1}, headers=headers('P', 'remove')).json() == first.json()
    assert client.get(url, headers=headers('P')).status_code == 404

    published = create(client)
    refused = client.post(f'/lessons/{published["id"]}/delete', json={'version': published['version']}, headers=headers('P', 'no'))
    assert refused.status_code == 409 and 'Arquive' in refused.json()['detail']

    in_trail = client.post('/lessons', json=lesson(), headers=headers('P', 'in-trail')).json()
    trail_body = course()
    trail_body.update(status='draft', lessons=[{'key': 'a', 'title': 'Primeira', 'objective': 'Objetivo', 'instructions': 'Siga',
                                               'lesson_revision_id': in_trail['revision_id']}])
    trail = client.post('/trails', json=trail_body, headers=headers('P', 'trail')).json()
    refused = client.post(f'/lessons/{in_trail["id"]}/delete', json={'version': 1}, headers=headers('P', 'referenced'))
    assert refused.status_code == 409 and 'trilha' in refused.json()['detail']
    assert client.post(f'/trails/{trail["id"]}/delete', json={'version': 1}, headers=headers('P', 'trail-remove')).status_code == 200
    assert client.post(f'/lessons/{in_trail["id"]}/delete', json={'version': 1}, headers=headers('P', 'free')).status_code == 200


def test_generation_record_survives_deleting_its_draft(client):
    draft = client.post('/lessons', json=lesson(), headers=headers('P', 'generated')).json()
    generator, db = database()
    db.add(m.LessonGeneration(id='generation-1', adult_id='test-P', command_key='k', input_hash='h', request_data={},
                              prompt_version='p', model='x', status='completed', content_id=draft['id']))
    commit(generator)
    assert client.post(f'/lessons/{draft["id"]}/delete', json={'version': 1}, headers=headers('P', 'remove')).status_code == 200
    generator, db = database()
    assert db.get(m.LessonGeneration, 'generation-1').content_id is None
    commit(generator)


def test_trail_distribution_usage_archive_and_restore(client):
    room, school, ids = enrol(client, 2)
    trail = client.post('/trails', json=course(), headers=headers('P', 'course')).json()
    url = '/trails/' + trail['id']
    body = {'version': 1, 'classroom_ids': [room]}
    first = client.post(url + '/assign', json=body, headers=headers('P', 'one')).json()
    again = client.post(url + '/assign', json=body, headers=headers('P', 'two')).json()
    assert first['created'] == first['assigned'] and again['created'] == 0 and again['already_assigned'] == first['assigned']
    received = client.get(f'/students/{ids[0]}/trails', headers=headers('P')).json()
    assert len(received) == 1 and received[0]['total_lessons'] == 2
    usage = client.get(url + '/usage', headers=headers('P')).json()
    assert usage['recipients']['total'] == first['assigned'] and usage['recipients']['not_started'] == first['assigned']
    assert all(s['total_lessons'] == 2 and s['completed_lessons'] == 0 for s in usage['students'])
    assert usage['delete']['allowed'] is False

    assert client.post(url + '/restore', json={'version': 1}, headers=headers('P', 'not-archived')).status_code == 409
    archived = client.post(url + '/archive', json={'version': 1}, headers=headers('P', 'archive')).json()
    listed = client.get('/trails-page?status=archived', headers=headers('P')).json()
    assert [t['id'] for t in listed['items']] == [trail['id']]
    assert client.get('/trails-page?status=archived', headers=headers('Q')).json()['total'] == 0
    assert client.post(url + '/restore', json={'version': archived['version']}, headers=headers('P', 'restore')).status_code == 200
    assert client.get('/trails-page?status=available', headers=headers('P')).json()['total'] == 1
    # Restoring never removes or duplicates what students already had.
    assert len(client.get(f'/students/{ids[0]}/trails', headers=headers('P')).json()) == 1


def add_library(count, instructions):
    generator, db = database()
    for index in range(count):
        db.add(m.Content(author_id='test-P', kind='activity', title=f'Atividade {index:02}', status='synthetic',
                         body={'instructions': instructions, 'items': []}))
    commit(generator)


def test_large_history_and_catalogue_no_longer_exceed_the_ai_budget(client, monkeypatch):
    monkeypatch.setattr(settings(), 'groq_api_key', 'test-only')
    add_library(30, 'Leia com calma e escolha a alternativa. ' * 30)
    for index in range(25):
        r = client.post('/students/synthetic-lia/assessments', headers=headers('A', f'assessment-{index}'),
                        json={'instrument': 'synthetic-integration-v1', 'synthetic': True,
                              'evidence': [{'item': 'som-inicial', 'response': 'A'}]})
        assert r.status_code == 200, r.text
    sent = []

    def fake(snapshot, instruction):
        sent.append(snapshot)
        return 'completed', {'state': 'insufficient', 'suggested_level': None, 'summary': 'Teste.', 'evidence_ids': [],
                             'limitations': ['Teste.'], 'recommendations': []}, {}, 'request'

    monkeypatch.setattr(ai, 'provider', fake)
    r = client.post('/students/synthetic-lia/analyses', headers=headers('A', 'ai'), json={'synthetic_instrument': True})
    assert r.status_code == 200, r.text
    row = r.json()
    snapshot = row['snapshot']
    assert size(outbound(snapshot)) <= settings().ai_max_snapshot_characters
    selection = snapshot['selection']
    assert selection['evidence_total'] >= 25 and 0 < selection['evidence_included'] < selection['evidence_total']
    assert len(snapshot['evidence']) == selection['evidence_included'] and snapshot['sources']
    # Nothing disappears silently, and omitted ids are never sent to the provider.
    assert selection['omitted_evidence_ids'] and selection['omitted_activity_ids']
    assert not any(k.startswith('omitted_') for k in outbound(snapshot)['selection'])
    assert any(note.startswith('Recorte:') for note in row['result']['limitations'])


def test_reviewed_rubric_is_never_cut_to_fit(client, monkeypatch):
    from app.features.ai_budget import fit_snapshot
    rubric = 'R' * 3000
    full = {'evidence': [{'id': 'e1', 'type': 'assessment', 'instrument_version': 1,
                          'items': [{'item': str(i), 'response': 'x' * 500} for i in range(20)]}],
            'allowed_activities': [{'id': 'a', 'title': 'A', 'instructions': 'y' * 1500}],
            'sources': [{'id': 's1', 'text': 'z' * 1500}, {'id': 's2', 'text': 'z' * 1500}],
            'curriculum_context': {'skills': [{'code': 'x', 'text': 'w' * 500}]}, 'rubric': {'rules': rubric}}
    fitted = fit_snapshot(full, 6000)
    assert fitted['rubric']['rules'] == rubric and fitted['sources'][0]['id'] == 's1'
    assert fitted['evidence'][0]['items_total'] == 20 and fitted['selection']['items_omitted'] > 0
    assert fitted['selection']['omitted_source_ids'] == ['s2']
    assert size(outbound(fitted)) < 10000


def test_collective_analysis_is_aggregated_reviewed_and_private(client, monkeypatch):
    room, school, ids = enrol(client, 3)
    url = f'/classrooms/{room}/analyses'
    monkeypatch.setattr(settings(), 'ai_min_start_interval_seconds', 0)
    assert client.post(url, json={}, headers=headers('P', 'off')).status_code == 503
    monkeypatch.setattr(settings(), 'groq_api_key', 'test-only')
    few = client.post(url, json={}, headers=headers('P', 'few'))
    assert few.status_code == 422 and '2 estudantes' in few.json()['detail']

    row = create(client)
    for index, task in enumerate(send(client, row, 'class', student_ids=ids)['tasks']):
        answer_single(client, task['student_id'], task['id'], 'b' if index < 2 else 'a', f'c{index}-')
    calls = []

    def fake(snapshot, instruction):
        calls.append(snapshot)
        group = snapshot['groups'][0]['id']
        return 'completed', {'state': 'suggestion', 'summary': 'Retomar a primeira questão.',
                             'attention_points': [{'group_ids': [group], 'note': 'Poucos acertos neste item.'}],
                             'recommendations': [{'activity_id': snapshot['allowed_activities'][0]['id'], 'reason': 'Praticar.', 'group_ids': [group]}],
                             'limitations': ['Poucas respostas.']}, {}, 'request'

    monkeypatch.setattr(ai_collective, 'provider', fake)
    r = client.post(url, json={}, headers=headers('P', 'go'))
    assert r.status_code == 200, r.text
    result = r.json()
    assert result['status'] == 'completed' and result['evidence']['students_with_evidence'] == 3
    assert result['evidence']['groups'][0]['correct'] == 1 and result['evidence']['groups'][0]['responses'] == 3
    assert result['result']['recommendations'][0]['activity_title']
    # Nothing that identifies a student leaves the server.
    payload = json.dumps(calls[0], ensure_ascii=False)
    assert not any(sid in payload for sid in ids) and 'Estudante turma' not in payload and 'suggested_level' not in payload
    assert client.post(url, json={}, headers=headers('P', 'go')).json() == result and len(calls) == 1
    cached = client.post(url, json={}, headers=headers('P', 'go-again')).json()
    assert cached['origin'] == 'cached' and len(calls) == 1

    review = url + '/' + result['id'] + '/review'
    assert client.post(review, json={'decision': 'accepted'}, headers=headers('Q', 'x')).status_code == 404
    bad = {**result['result'], 'recommendations': [{'activity_id': 'invented', 'reason': 'x', 'group_ids': ['g1']}]}
    assert client.post(review, json={'decision': 'edited', 'note': 'Ajuste feito pelo docente.', 'revised_result': bad},
                       headers=headers('P', 'bad')).status_code == 422
    accepted = client.post(review, json={'decision': 'edited', 'note': 'Ajuste feito pelo docente.',
                                         'revised_result': {**result['result'], 'summary': 'Texto revisado.'}}, headers=headers('P', 'ok'))
    assert accepted.status_code == 200, accepted.text
    assert accepted.json()['revised_result']['summary'] == 'Texto revisado.' and accepted.json()['result'] == result['result']
    assert client.post(review, json={'decision': 'rejected'}, headers=headers('P', 'again')).status_code == 409
    assert client.get(url, headers=headers('Q')).status_code == 404
    assert client.get(url, headers=headers('A')).status_code == 404
    assert len(client.get(url, headers=headers('P')).json()) == 2


def test_unknown_references_from_the_provider_are_rejected(client, monkeypatch):
    room, school, ids = enrol(client, 2)
    row = create(client)
    for index, task in enumerate(send(client, row, 'class', student_ids=ids)['tasks']):
        answer_single(client, task['student_id'], task['id'], 'a', f'u{index}-')
    monkeypatch.setattr(settings(), 'groq_api_key', 'test-only')
    monkeypatch.setattr(ai_collective, 'provider', lambda s, i: ('completed', {
        'state': 'suggestion', 'summary': 'x', 'attention_points': [{'group_ids': ['g999'], 'note': 'x'}],
        'recommendations': [], 'limitations': ['x']}, {}, 'r'))
    r = client.post(f'/classrooms/{room}/analyses', json={}, headers=headers('P', 'bad'))
    assert r.status_code == 200 and r.json()['status'] == 'invalid_response' and r.json()['result'] is None
