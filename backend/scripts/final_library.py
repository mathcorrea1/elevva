"""Add-only synthetic presentation library. Results are real persisted answer events, never totals."""
import copy
import uuid
from datetime import datetime, timedelta, timezone
from sqlalchemy import select
from app.core.config import settings
from app.features import models as m
from app.features.lessons.contracts import LessonCommand, BulkAssign
from app.features.lessons.router import create, publish, distribute
from app.features.contracts import Version
from app.features.lessons.grading import grade
from app.features.activities.journey import attempt_result


def options(*words):
    return [{'id': f'o{i}', 'text': word} for i, word in enumerate(words)]


def question(key, kind, prompt, words, answer, **extra):
    return {'id': key, 'kind': kind, 'prompt': prompt, 'options': options(*words),
            'answer': answer, 'reading_allowed': False, 'skill': 'Letras e palavras',
            'feedback_correct': 'Você encontrou! Vamos continuar.',
            'feedback_incorrect': 'Observe outra vez. Você pode tentar de novo.', **extra}


def templates():
    groups = [
        ('letras', 'As letras ao nosso redor', 'Observe a primeira letra das palavras.', 'garden', [
            question('letra-a', 'single', 'Qual palavra começa com A?', ['ABELHA', 'BOLA', 'CASA'], 'o0'),
            question('letras-c', 'multiple', 'Marque as palavras que começam com C.', ['CASA', 'CAVALO', 'SAPO'], ['o0', 'o1'])]),
        ('silabas', 'Uma palavra de cada vez', 'Junte as sílabas para formar palavras.', 'sprout', [
            question('casa', 'order', 'Organize as sílabas para formar CASA.', ['SA', 'CA'], ['o1', 'o0']),
            question('bola', 'order', 'Organize as sílabas para formar BOLA.', ['LA', 'BO'], ['o1', 'o0'])]),
        ('pares', 'Palavras que se encontram', 'Associe cada palavra à sua letra inicial.', 'butterfly', [
            question('pares', 'matching', 'Ligue cada palavra à letra inicial.', ['CASA', 'BOLA'], {'o0': 'c', 'o1': 'b'}, targets=[{'id': 'c', 'text': 'C'}, {'id': 'b', 'text': 'B'}]),
            question('letra-s', 'single', 'Qual palavra começa com S?', ['CASA', 'SAPO', 'BOLA'], 'o1')]),
        ('completar', 'Descobertas na escrita', 'Complete palavras conhecidas.', 'boat', [
            question('digitar-casa', 'text', 'Escreva a palavra CASA.', [], ['casa'], normalization={'ignore_case': True, 'ignore_accents': False, 'collapse_spaces': True, 'unmatched': 'human_review'}),
            question('completar-bola', 'single', 'Qual sílaba completa BO__ para formar BOLA?', ['LA', 'CA', 'SA'], 'o0')]),
        ('jardim', 'Um passeio pelo jardim', 'Leia as palavras e observe suas letras.', 'garden', [
            question('flor', 'single', 'Qual palavra está escrita como FLOR?', ['FLOR', 'FOGO', 'FADA'], 'o0'),
            question('jardim-m', 'multiple', 'Escolha as palavras que começam com M.', ['MALA', 'MAPA', 'PATO'], ['o0', 'o1'])]),
        ('descobertas', 'Novas combinações', 'Organize partes e encontre palavras.', 'sky', [
            question('pato', 'order', 'Organize as sílabas para formar PATO.', ['TO', 'PA'], ['o1', 'o0']),
            question('reconhecer-pato', 'single', 'Encontre a palavra PATO.', ['PIPA', 'PATO', 'POTE'], 'o1')]),
    ]
    return [(key, LessonCommand.model_validate({'title': title, 'description': intro,
              'objective': intro, 'skills': ['Reconhecimento de letras', 'Formação de palavras'],
              'adaptations': 'Instruções curtas, contraste e texto ampliáveis. Seleção por toque ou teclado.',
              'cover': {'builtin': cover, 'alt': 'Ilustração da aula'},
              'screens': [{'id': 'inicio', 'type': 'text_image', 'title': title, 'text': intro,
                           'image': {'builtin': cover, 'alt': 'Ilustração de apoio à aula'}}]
              + [{'id': 'tela-' + q['id'], 'type': 'activity', 'title': 'Vamos praticar', 'question': q} for q in questions]
              + [{'id': 'conclusao', 'type': 'completion', 'title': 'Mais uma descoberta!',
                  'text': 'Sua atividade ficou salva. Você pode continuar no seu ritmo.'}]}))
            for key, title, intro, cover, questions in groups]


def seed_final_library(db, adult, student_ids, reference_day):
    if not settings().synthetic_content_enabled():
        raise RuntimeError('Presentation data requires an explicitly synthetic development/demo environment')
    namespace = f'eleva-final-library-v1:{adult.id}'
    identify = lambda key: str(uuid.uuid5(uuid.NAMESPACE_URL, namespace + ':' + key))
    anchor = datetime.combine(reference_day, datetime.min.time(), tzinfo=timezone.utc).replace(hour=12)
    stamp = lambda days: (anchor + timedelta(days=days)).isoformat()
    created_lessons, new_attempts, rows = 0, 0, []
    for number, (slug, body) in enumerate(templates()):
        key = 'final-library-create:' + slug
        known = db.scalar(select(m.Command).where(m.Command.adult_id == adult.id, m.Command.key == key))
        if known:
            content = db.get(m.Content, known.response['id'])
            if not content or content.archived_at:
                continue  # Do not resurrect content the operator removed or archived.
            if content.version != known.response['version']:
                # Editing or organizing a lesson must not make a repeat seed assign its new version.
                continue
        else:
            response = create(body, adult=adult, db=db, key=key)
            content = db.get(m.Content, response['id'])
            publish(content.id, Version(version=content.version), synthetic=True, adult=adult, db=db, key='final-library-publish:' + slug)
            for captured in db.scalars(select(m.ContentRevision).where(m.ContentRevision.content_id == content.id)):
                captured.captured_at = stamp(-28)
            created_lessons += 1
        revision = db.scalar(select(m.ContentRevision).where(m.ContentRevision.content_id == content.id,
                             m.ContentRevision.version == (known.response['version'] if known else content.version),
                             m.ContentRevision.publication_status.in_(['synthetic', 'published']))
                             .order_by(m.ContentRevision.version.desc()).limit(1))
        if not revision:
            continue
        rows.append(content.id)
        for sid in sorted(set(student_ids)):
            linked = db.scalar(select(m.Grant.id).where(m.Grant.adult_id == adult.id, m.Grant.student_id == sid, m.Grant.active == True))
            if not linked:
                continue
            existing = db.scalar(select(m.Assignment).where(m.Assignment.student_id == sid, m.Assignment.content_revision_id == revision.id).limit(1))
            if existing:
                task = existing
            else:
                batch = distribute(content.id, BulkAssign(revision_id=revision.id, student_ids=[sid]), adult=adult, db=db,
                                   key='final-assign:' + slug + ':' + sid + ':' + str(revision.version))
                task = db.get(m.Assignment, batch['tasks'][0]['id'])
                db.get(m.LearningStage, task.stage_id).created_at = stamp(-25 + number * 3)
            # Deterministic histories: starting, needs support, improving, independent.
            # Stable even if the operator adds another student to the seed on a later execution.
            profile = sum(sid.encode('utf-8')) % 4
            completed = (0, 1, 3, 4)[profile]
            in_progress = number == completed and profile != 0
            if number > completed or (number == completed and not in_progress):
                continue
            # Preserve anything a person has already done; only this seed's attempts can be reused.
            known_attempt = db.get(m.Attempt, identify('attempt:' + sid + ':' + slug))
            if known_attempt or db.scalar(select(m.Attempt.id).where(m.Attempt.assignment_id == task.id).limit(1)):
                continue
            responses, events = {}, []
            items = task.snapshot['items']
            for item_index, item in enumerate(items):
                if in_progress and item_index:
                    break
                value = copy.deepcopy(item['answer'])
                if item['kind'] == 'text':
                    value = value[0]
                if profile == 1 and item['kind'] == 'single':
                    value = next(o['id'] for o in item['options'] if o['id'] != item['answer'])
                responses[item['id']] = value
                events.append({'id': identify('event:' + sid + ':' + slug + ':' + item['id']), 'kind': 'answer',
                               'item_id': item['id'], 'response': value, **grade(item, value), 'adult_id': adult.id,
                               'at': stamp(-20 + number * 3), 'supports_used': ['concise_instructions'] if profile == 1 else []})
            at = stamp(-20 + number * 3)
            attempt = m.Attempt(id=identify('attempt:' + sid + ':' + slug), assignment_id=task.id, student_id=sid,
                                adult_id=adult.id, responses=responses, interactions=events, drafts={}, supports_used=[],
                                cursor=1 if in_progress else len(task.snapshot['screens']) - 1,
                                visited=[s['id'] for s in task.snapshot['screens'][:1 if in_progress else None] if s['type'] != 'activity'],
                                status='in_progress' if in_progress else 'finished', version=len(responses) + 2,
                                created_at=at, finished_at=None if in_progress else at)
            db.add(attempt);db.flush();new_attempts += 1
            if not in_progress and attempt_result(task, attempt)['passed'] and not task.completed_at:
                task.completed_at = at
    db.flush()
    return {'seed': 'final-library-v1', 'created_lessons': created_lessons, 'new_attempts': new_attempts,
            'lesson_ids': rows, 'synthetic': True, 'metrics_source': 'persisted attempts and response events'}
