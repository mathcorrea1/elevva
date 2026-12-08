import pytest
from test_flows import client, headers
from test_authoring_ai_pdf import proposal
from app.features import ai, knowledge
from app.features.lessons import generation as g


def request(level='silabico-sem-valor'):
    return g.Generate(objective='Comparar os sons iniciais de palavras familiares.', literacy_level=level,
                      mechanics=['single'], activity_count=1, privacy_confirmed=True)


def one_activity(codes):
    value = proposal()
    value['activities'] = [a for a in value['activities'] if a['question']['kind'] == 'single'][:1]
    return {**value, 'bncc_codes': codes}


def test_catalog_is_bounded_and_every_rule_document_is_readable():
    for level in knowledge.catalog()['focus']:
        assert 1 <= len(knowledge.select_skills(level)) <= 5
    assert knowledge.select_skills(None) == []
    assert 'não é rubrica' in knowledge.instructions('analysis')
    assert 'bncc_codes' in knowledge.instructions('creation')


def test_codes_outside_the_supplied_selection_are_rejected():
    result = g.validated_proposal(one_activity(['EF01LP06']), request())
    assert result['curriculum']['skills'][0]['text'] == 'Segmentar oralmente palavras em sílabas.'
    assert result['curriculum']['reviewed'] is False
    for invented in (['EF09XX99'], ['EF02LP05']):
        with pytest.raises(ValueError):
            g.validated_proposal(one_activity(invented), request())


def test_provider_receives_rules_and_only_the_selected_skills(client, monkeypatch):
    sent = {}

    async def fake(snapshot, instruction, schema=None, schema_name='', max_tokens=None):
        sent.update(snapshot=snapshot, instruction=instruction, schema=schema)
        return 'refused', None, None, None

    monkeypatch.setattr(ai, '_provider_request', fake)
    g.provider(request().model_dump(exclude={'privacy_confirmed'}), 'x')
    codes = [s['code'] for s in sent['snapshot']['curriculum']]
    assert codes == sent['schema']['properties']['bncc_codes']['items']['enum']
    assert codes == knowledge.catalog()['focus']['silabico-sem-valor']


def test_analysis_curriculum_is_context_and_not_a_source(client):
    from app.core.database import session
    from app.main import app
    db = next(app.dependency_overrides[session]())
    snapshot = ai.snapshot_for(db, 'synthetic-lia', False)
    assert snapshot['curriculum_context']['is_rubric'] is False
    assert not snapshot['rubric']['approved'] and snapshot['sources'] == []
