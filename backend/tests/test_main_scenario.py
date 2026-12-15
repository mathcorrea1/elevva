"""The presentation scenario is add-only, repeatable and produced by real learner events."""
import json
from contextlib import contextmanager
from types import SimpleNamespace
from urllib.parse import urlsplit
from sqlalchemy import select, func
from test_flows import client, headers
from app.core.database import session
from app.main import app
from app.features import models as m
from scripts import seed_main_scenario as scenario


def test_main_scenario_is_resumable_idempotent_and_event_based(client, tmp_path, monkeypatch):
    students = {}
    for case in (scenario.MAIN, *scenario.CLASSMATES):
        sid = client.post('/students', json={'name': f'Fictício {case}'}, headers=headers('P', 'new-' + case)).json()['id']
        students[case] = sid
    override = app.dependency_overrides[session]
    for db in override():
        for sid in students.values():
            db.add(m.Assessment(student_id=sid, adult_id='test-P', instrument='teste', evidence=[], synthetic=True))
        previous = db.scalar(select(m.Content).where(m.Content.author_id == 'test-P'))
        owner = db.get(m.Adult, 'test-P')
        owner.profession = 'teacher'
        (tmp_path / 'master-presentation.local.json').write_text(json.dumps(
            {'lesson_id': previous.id, 'account': owner.display_name}), encoding='utf-8')
    (tmp_path / 'seed-remote.local.json').write_text(json.dumps({'pitch': {'students': students}}), encoding='utf-8')
    sid = students[scenario.MAIN]
    (tmp_path / 'student-demo-cards.local.json').write_text(json.dumps(
        {scenario.MAIN: {'student_id': sid, 'username': 'ficticio', 'password': 'ficticio'}}), encoding='utf-8')
    access = client.post(f'/students/{sid}/learner-access', headers=headers('P', 'learner-access-scenario')).json()

    class Gateway:
        """Route the public /api prefix to the in-process app; identity login is replaced by a code."""
        def __init__(self, **_):
            self.cookies = client.cookies

        def __enter__(self):
            return self

        def __exit__(self, *_):
            return False

        def post(self, path, headers=None, json=None):
            if path == '/api/learner/login':
                response = client.post('/learner/redeem', json={'code': self.code})
                return response
            return self.request('POST', path, headers=headers, json=json)

        def request(self, method, path, headers=None, json=None):
            headers = {k: v for k, v in (headers or {}).items() if k != 'Origin'}
            return client.request(method, urlsplit(path).path.removeprefix('/api'), headers=headers, json=json)

    Gateway.code = access['code']
    monkeypatch.setattr(scenario.httpx, 'Client', Gateway)

    current = []

    @contextmanager
    def begin():
        yield current[-1]

    def run():
        for db in override():
            current.append(db)
            trail_id, ids, assigned = scenario.author(tmp_path)
        states = scenario.play('https://demo.invalid', tmp_path, ids[scenario.MAIN], trail_id)
        for db in override():
            current.append(db)
            notes = scenario.observe(tmp_path, sid, states)
        return trail_id, assigned, states, notes

    def counts():
        for db in override():
            return tuple(db.scalar(select(func.count()).select_from(model)) for model in
                         (m.Content, m.TrailDefinition, m.TrailEnrollment, m.Assignment, m.Attempt, m.Observation))

    monkeypatch.setattr(scenario, 'SessionLocal', SimpleNamespace(begin=begin))
    trail_id, assigned, states, notes = run()
    assert assigned == 3 and notes == 2
    assert states == ['completed', 'in_progress', 'locked']
    first = counts()
    # A new session gets a new one-time code; the repeat must not add or answer anything.
    Gateway.code = client.post(f'/students/{sid}/learner-access', headers=headers('P', 'learner-access-repeat-x')).json()['code']
    assert run() == (trail_id, assigned, states, notes)
    assert counts() == first
    for db in override():
        attempts = list(db.scalars(select(m.Attempt).where(m.Attempt.student_id == sid).order_by(m.Attempt.created_at)))
        assert [a.status for a in attempts] == ['finished', 'in_progress']
        assert [e['correct'] for e in attempts[0].interactions if e['item_id'] == 'letra-m'] == [False, True]
        assert attempts[1].cursor == 2 and list(attempts[1].responses) == ['letra-g']
        # Classmates received the trail without any invented result.
        assert not db.scalar(select(m.Attempt.id).where(m.Attempt.student_id != sid,
                             m.Attempt.student_id.in_(list(students.values()))))
