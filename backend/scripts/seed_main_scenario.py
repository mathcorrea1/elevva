"""Add-only main presentation scenario: one owner-authored trail with real, resumable progress.

Target is the known synthetic demo only. Authoring goes through the product use cases in one
transaction; the student's answers go through the public learner API, so reports derive from the
same events as any other use. No totals, pedagogical approvals, identities or grants are written.
"""
import argparse
import hashlib
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

import httpx
from sqlalchemy import select

from app.core.config import settings
from app.core.database import SessionLocal
from app.features import models as m
from app.features.assessments.router import observation
from app.features.contracts import ObservationCommand, Version
from app.features.lessons.contracts import LessonCommand
from app.features.lessons.router import create as create_lesson, publish
from app.features.trails.contracts import BulkTrail, TrailCommand
from app.features.trails.router import assign_trail, create as create_trail
from scripts.final_library import question

ROOT = Path(__file__).resolve().parents[2]
PREFIX = 'main-scenario-v1'
TRAIL = 'Caminho das palavras'
MAIN, CLASSMATES = 'alice', ('miguel', 'heloisa')


def lessons():
    def lesson(key, title, intro, cover, questions):
        return key, LessonCommand.model_validate({
            'title': title, 'description': intro, 'objective': intro,
            'skills': ['Letra inicial', 'Formação de palavras'],
            'cover': {'builtin': cover, 'alt': 'Ilustração da aula'},
            'screens': [{'id': 'inicio', 'type': 'text', 'title': title, 'text': intro}]
            + [{'id': 'tela-' + q['id'], 'type': 'activity', 'title': 'Vamos praticar', 'question': q} for q in questions]
            + [{'id': 'conclusao', 'type': 'completion', 'title': 'Mais uma descoberta!',
                'text': 'Sua atividade ficou salva. Você pode continuar no seu ritmo.'}]})

    return [
        lesson('casa', 'Palavras da casa', 'Observe palavras de objetos da casa.', 'garden', [
            question('letra-m', 'single', 'Qual palavra começa com a letra M?', ['MESA', 'BOLA', 'SAPO'], 'o0'),
            question('mesa', 'order', 'Organize as sílabas para formar MESA.', ['SA', 'ME'], ['o1', 'o0'])]),
        lesson('quintal', 'Palavras do quintal', 'Observe a letra que começa cada nome.', 'butterfly', [
            question('letra-g', 'single', 'Qual palavra começa com a letra G?', ['PATO', 'GATO', 'RATO'], 'o1'),
            question('iniciais', 'matching', 'Ligue cada palavra à sua letra inicial.', ['GATO', 'PATO'],
                     {'o0': 'g', 'o1': 'p'}, targets=[{'id': 'g', 'text': 'G'}, {'id': 'p', 'text': 'P'}])]),
        lesson('brincadeiras', 'Palavras das brincadeiras', 'Monte e escreva nomes de brinquedos.', 'boat', [
            question('pipa', 'order', 'Organize as sílabas para formar PIPA.', ['PA', 'PI'], ['o1', 'o0']),
            question('escrever-bola', 'text', 'Escreva a palavra BOLA.', [], ['bola'],
                     normalization={'ignore_case': True, 'ignore_accents': False,
                                    'collapse_spaces': True, 'unmatched': 'human_review'})]),
    ]


def guard(args):
    """Refuse anything but the explicitly named synthetic demo database."""
    config = settings()
    url = urlsplit(config.database_url)
    if not (url.hostname == args.expected_host and url.path[1:] == args.expected_database
            and config.database_schema == 'eleva' and config.eleva_env == 'demo'
            and config.demo_synthetic_content and not config.enable_test_identities
            and url.scheme.startswith('postgresql') and args.base_url.startswith('https://')):
        raise SystemExit('Remote target guard rejected. Nothing was written.')


def verified_backup(host):
    receipt = json.loads((ROOT / '.eleva-local/backups/latest.local.json').read_text(encoding='utf-8'))
    created = datetime.strptime(receipt['created_at'], '%Y%m%dT%H%M%SZ').replace(tzinfo=timezone.utc)
    path = (ROOT / Path(receipt['backup_file'].replace('\\', '/'))).resolve()
    if not (receipt['host'] == host and receipt['archive_list_verified'] and 180000 <= receipt['server'] < 190000
            and datetime.now(timezone.utc) - created < timedelta(hours=3)
            and path.is_relative_to(ROOT / '.eleva-local/backups')
            and hashlib.sha256(path.read_bytes()).hexdigest() == receipt['backup_sha256']):
        raise SystemExit('A recent verified PostgreSQL 18 backup of this target is required. Nothing was written.')
    return receipt['backup_sha256']


def context(db, private):
    """Subjects come only from the protected receipts of earlier authorized preparations."""
    master = json.loads((private / 'master-presentation.local.json').read_text(encoding='utf-8-sig'))
    seed = json.loads((private / 'seed-remote.local.json').read_text(encoding='utf-8-sig'))
    previous = db.get(m.Content, master['lesson_id'])
    owner = db.get(m.Adult, previous.author_id) if previous else None
    if not owner or owner.profession != 'teacher' or owner.display_name != master['account']:
        raise SystemExit('The authorized presentation teacher context changed. Nothing was written.')
    students = {case: seed['pitch']['students'][case] for case in (MAIN, *CLASSMATES)}
    for sid in students.values():
        if not db.get(m.Student, sid) or not db.scalar(select(m.Grant.id).where(
                m.Grant.adult_id == owner.id, m.Grant.student_id == sid, m.Grant.active == True)):
            raise SystemExit('A synthetic student or its existing link is missing. Nothing was written.')
    return owner, students


def known(db, adult, key):
    return db.scalar(select(m.Command).where(m.Command.adult_id == adult.id, m.Command.key == key))


def author(private):
    """One transaction: lessons, trail and assignment, each protected by its command key."""
    with SessionLocal.begin() as db:
        owner, students = context(db, private)
        revisions = []
        for slug, body in lessons():
            key = f'{PREFIX}:lesson:{slug}'
            row = known(db, owner, key)
            if row:
                content = db.get(m.Content, row.response['id'])
                if not content or content.archived_at or content.version != row.response['version']:
                    raise SystemExit('The scenario was edited by its owner; it is preserved, nothing was written.')
            else:
                content = db.get(m.Content, create_lesson(body, adult=owner, db=db, key=key)['id'])
                publish(content.id, Version(version=content.version), synthetic=True, adult=owner, db=db,
                        key=f'{PREFIX}:publish:{slug}')
            revisions.append(db.scalar(select(m.ContentRevision).where(
                m.ContentRevision.content_id == content.id, m.ContentRevision.version == content.version)))
        row = known(db, owner, f'{PREFIX}:trail')
        if row:
            trail = db.get(m.TrailDefinition, row.response['id'])
            if not trail or trail.archived_at or trail.version != row.response['version']:
                raise SystemExit('The scenario trail was edited or archived; it is preserved.')
        else:
            command = TrailCommand.model_validate({
                'title': TRAIL, 'description': 'Três encontros curtos para observar letras, organizar sílabas e escrever palavras.',
                'cover': {'builtin': 'garden', 'alt': 'Jardim ilustrado'}, 'status': 'synthetic',
                'lessons': [{'key': slug, 'title': body.title, 'objective': body.objective,
                             'instructions': 'Explore as telas. Suas respostas serão salvas.',
                             'concise_instructions': 'Observe. Escolha. Confirme.',
                             'lesson_revision_id': revision.id}
                            for (slug, body), revision in zip(lessons(), revisions)]})
            trail = db.get(m.TrailDefinition, create_trail(command, adult=owner, db=db, key=f'{PREFIX}:trail')['id'])
        assigned = assign_trail(trail.id, BulkTrail(version=trail.version, student_ids=sorted(students.values())),
                                adult=owner, db=db, key=f'{PREFIX}:assign')
        return trail.id, students, assigned['assigned']


def play(base, private, sid, trail_id):
    """The synthetic student finishes meeting 1 and leaves meeting 2 halfway, like a real session."""
    card = json.loads((private / 'student-demo-cards.local.json').read_text(encoding='utf-8'))[MAIN]
    if card['student_id'] != sid:
        raise SystemExit('The stored student card does not match the synthetic scenario.')
    with httpx.Client(base_url=base, timeout=60) as client:
        login = client.post('/api/learner/login', json={k: card[k] for k in ('username', 'password')})
        login.raise_for_status()
        auth = {'Authorization': 'Bearer ' + login.json()['token'], 'Origin': base}
        client.cookies.clear()
        root = f'/api/learner/students/{sid}'

        def call(method, path, key=None, body=None):
            headers = {**auth, **({'Idempotency-Key': key} if key else {})}
            response = client.request(method, root + path, headers=headers, json=body)
            if response.status_code != 200:
                raise SystemExit(f'Learner request failed: {response.status_code} {response.text[:300]}')
            return response.json()

        def path():
            item = next(t for t in call('GET', '/trails') if t['trail_id'] == trail_id)
            return call('GET', f"/trails/{item['id']}")['journey']['stages']

        def open_attempt(task):
            started = call('POST', f"/assignments/{task['id']}/start", f"{PREFIX}:start:{task['id']}", {})
            return call('GET', f"/attempts/{started['id']}")

        def step(attempt, action, label, body):
            key = f"{PREFIX}:{label}:{attempt['id']}:{attempt['version']}"
            call('POST', f"/attempts/{attempt['id']}/{action}", key, {'version': attempt['version'], **body})
            return call('GET', f"/attempts/{attempt['id']}")

        try:
            first, second = path()[0]['tasks'][0], None
            if first['state'] != 'completed':
                attempt = step(open_attempt(first), 'progress', 'intro', {'cursor': 1, 'acknowledge_screen': 'inicio'})
                if 'letra-m' not in attempt['responses']:
                    for label, value in (('wrong', 'o1'), ('retry', 'o0')):  # one visible retry
                        attempt = step(attempt, 'responses', label, {'item_id': 'letra-m', 'value': value,
                                                                     'supports_used': ['large_text']})
                if 'mesa' not in attempt['responses']:
                    attempt = step(attempt, 'responses', 'mesa', {'item_id': 'mesa', 'value': ['o1', 'o0']})
                step(attempt, 'finish', 'finish', {})
            second = path()[1]['tasks'][0]
            if second['state'] == 'available' and not second.get('attempt_count'):
                attempt = step(open_attempt(second), 'progress', 'intro', {'cursor': 1, 'acknowledge_screen': 'inicio'})
                attempt = step(attempt, 'responses', 'letra-g', {'item_id': 'letra-g', 'value': 'o1'})
                step(attempt, 'progress', 'resume-point', {'cursor': 2})
            return [stage['tasks'][0]['state'] for stage in path()]
        finally:
            client.post('/api/learner/logout', headers=auth, json={})


def observe(private, sid, states):
    """Adult notes only describe what the events above actually show."""
    if states[:2] != ['completed', 'in_progress']:
        return 0
    notes = [
        ('encontro', ObservationCommand(context=f'Trilha {TRAIL} (exemplo fictício)',
            text='No primeiro encontro, trocou a palavra na primeira escolha e acertou ao tentar novamente, com texto ampliado.',
            skill='Letra inicial', support='Texto ampliado')),
        ('proximo', ObservationCommand(context='Próximo passo (exemplo fictício)',
            text='O segundo encontro ficou salvo no meio. Retomar pela associação entre palavra e letra inicial.',
            skill='Letra inicial')),
    ]
    with SessionLocal.begin() as db:
        owner, _ = context(db, private)
        for key, body in notes:
            observation(sid, body, adult=owner, db=db, key=f'{PREFIX}:note:{key}')
    return len(notes)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--remote-demo', action='store_true', required=True)
    parser.add_argument('--expected-host', required=True)
    parser.add_argument('--expected-database', required=True)
    parser.add_argument('--base-url', required=True)
    parser.add_argument('--apply', action='store_true', help='Without this flag only target and scope are checked.')
    args = parser.parse_args()
    guard(args)
    private = ROOT / '.eleva-local/railway'
    if not args.apply:
        with SessionLocal() as db:
            owner, students = context(db, private)
            done = bool(known(db, owner, f'{PREFIX}:trail'))
        print(f'Preview only. Trail "{TRAIL}" for {len(students)} known synthetic students; already prepared: {done}.')
        return
    backup = verified_backup(args.expected_host)
    trail_id, students, assigned = author(private)
    states = play(args.base_url, private, students[MAIN], trail_id)
    notes = observe(private, students[MAIN], states)
    receipt = {'at': datetime.now(timezone.utc).isoformat(), 'synthetic': True, 'trail': TRAIL, 'trail_id': trail_id,
               'students_assigned': assigned, 'main_student_case': MAIN, 'meeting_states': states,
               'notes': notes, 'backup_sha256': backup, 'ai_called': False, 'identity_changed': False,
               'grants_changed': False, 'history_deleted': False, 'pedagogical_approval_fabricated': False}
    (private / 'main-scenario.local.json').write_text(json.dumps(receipt, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({k: v for k, v in receipt.items() if k not in ('trail_id', 'backup_sha256')}, ensure_ascii=False))


if __name__ == '__main__':
    main()
