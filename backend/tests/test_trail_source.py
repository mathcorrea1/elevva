from test_flows import client, headers
from test_trail_catalog import course


def test_question_origin_survives_editing_and_shared_activities_stay_linked(client):
    body = {**course(), 'status': 'draft'}
    item = {'id': 'q1', 'prompt': 'Escolha A.', 'choices': ['A', 'B'], 'answer': 0,
            'skill': 'teste', 'required': True, 'reading_allowed': False}
    own = {**body['lessons'][0], 'content_ids': [], 'items': [item], 'advance_percent': None}
    body['lessons'] = [own]
    created = client.post('/trails', json=body, headers=headers('P', 'own'))
    assert created.status_code == 200, created.text
    trail = client.get('/trails/' + created.json()['id'], headers=headers('P')).json()
    assert trail['lessons'][0]['source'] == 'inline'

    # Reopened as its own questions, the author can move the draft to the synthetic demonstration.
    revised = client.post('/trails/' + trail['id'] + '/revisions',
                          json={**body, 'status': 'synthetic', 'version': trail['version']},
                          headers=headers('P', 'promote'))
    assert revised.status_code == 200, revised.text

    shared_id = revised.json()['lessons'][0]['contents'][0]['id']
    linked = {**body, 'status': 'synthetic', 'title': 'Reuso sintético',
              'lessons': [{**own, 'items': [], 'content_ids': [shared_id]}]}
    reused = client.post('/trails', json=linked, headers=headers('P', 'reuse')).json()
    assert reused['lessons'][0]['source'] == 'library'
    assert reused['lessons'][0]['contents'][0]['id'] == shared_id
