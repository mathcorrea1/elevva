"""Synthetic event-based pitch scenarios. No approved pedagogy, scores or live AI."""
import copy
import uuid
from datetime import date, datetime, timedelta, timezone
from sqlalchemy import select, func
from app.features import models as m
from app.features.learning import report
from app.features.lessons.grading import grade
from app.features.activities.journey import attempt_result
from app.features.trails.service import enroll, snapshot
from scripts.institution_import import import_rows


def seed_pitch_data(db, actors, base, rows, reference_day=date(2026, 11, 30)):
    # Trusted provisioning only. Preserve any explicit context already assigned.
    for label, subject in actors.items():
        adult = db.get(m.Adult, subject)
        if adult and not adult.entry_context:
            adult.entry_context = 'manager' if label in ('G', 'H') else 'teacher' if label in ('P', 'Q') else 'guardian'
    before_counts = {t.name: db.scalar(select(func.count()).select_from(t)) for t in m.Student.metadata.sorted_tables}
    namespace = 'eleva-pitch-v1:' + actors['A']
    identify = lambda key: str(uuid.uuid5(uuid.NAMESPACE_URL, namespace + ':' + key))
    anchor = datetime.combine(reference_day, datetime.min.time(), tzinfo=timezone.utc).replace(hour=15)
    stamp = lambda days: (anchor + timedelta(days=days)).isoformat()
    created = {}
    def put(model, key, **fields):
        row = db.get(model, identify(key))
        if row is None:
            row = model(id=identify(key), **fields)
            db.add(row); db.flush()
            created[model.__tablename__] = created.get(model.__tablename__, 0) + 1
        return row

    room_keys = ['descobertas', 'primeiros-passos', 'exploradores', 'novos-voos']
    rooms = {key: db.get(m.Classroom, sid) for key, sid in zip(room_keys, base['classrooms'])}
    bindings = {'classrooms': {key: room.id for key, room in rooms.items()},
                'schools': {'horizonte': rooms['descobertas'].school_id, 'jardim': rooms['exploradores'].school_id, 'nuvens': rooms['novos-voos'].school_id}}
    provisioned = import_rows(db, rows, actors, namespace, apply=True, bindings=bindings)
    for key in ('caio', 'bia'):
        sid = base['students'][key]
        if not db.scalar(select(m.Grant.id).where(m.Grant.student_id == sid, m.Grant.adult_id == actors['H'])):
            put(m.Grant, 'base-manager:' + key, student_id=sid, adult_id=actors['H'], role='teacher', active=True)

    trails = {}
    for index, label in enumerate(('P', 'Q')):
        source = db.scalar(select(m.ContentRevision).where(m.ContentRevision.content_id == base['lessons'][index], m.ContentRevision.version == 1))
        body = copy.deepcopy(source.snapshot['body'])
        content = put(m.Content, 'lesson:' + label, author_id=actors[label], kind='lesson',
                      title=('Oficina de palavras' if label == 'P' else 'Encontros com as letras'), status='synthetic', body=body, version=1)
        revision = put(m.ContentRevision, 'revision:' + label, content_id=content.id, version=1,
                       publication_status='synthetic', captured_by=actors[label], captured_at=stamp(-31),
                       snapshot={'kind': 'lesson', 'title': content.title, 'body': content.body})
        lessons = [{'key': 'encontro-' + str(i), 'title': title,
                    'objective': 'Encontro sintético para comparar registros da mesma versão, sem validação pedagógica.',
                    'image': body.get('cover'), 'instructions': 'Explore as telas. Suas respostas serão salvas.',
                    'concise_instructions': 'Observe. Escolha. Confirme.', 'advance_percent': None,
                    'lesson_revision_id': revision.id, 'contents': []}
                   for i, title in enumerate(('Primeiro encontro', 'Novas descobertas', 'Seu próximo passo'), 1)]
        trail = put(m.TrailDefinition, 'trail:' + label, author_id=actors[label],
                    title=('Jardim das palavras' if label == 'P' else 'Céu de descobertas'),
                    description='Percurso fictício com três encontros. Conteúdos, datas e interações são cenários técnicos, sem aprovação pedagógica.',
                    status='synthetic', version=1, created_at=stamp(-30),
                    body={'cover': {'builtin': 'garden' if label == 'P' else 'sky', 'alt': ''},
                          'scenario': 'garden' if label == 'P' else 'sky', 'availability': 'sequential', 'lessons': lessons})
        put(m.TrailRevision, 'trail-revision:' + label, trail_id=trail.id, version=1, snapshot=snapshot(trail), created_at=stamp(-30))
        trails[label] = trail
        if label == 'P':
            put(m.ContentShare, 'family-content-share', content_id=content.id, revision_id=revision.id,
                created_by=actors['P'], recipient_id=actors['A'], can_copy=False,
                can_redistribute=False, status='accepted', created_at=stamp(-29))

    for index, row in enumerate(rows):
        sid = provisioned['students'][row.student_key]
        student = db.get(m.Student, sid)
        actor = db.get(m.Adult, actors[row.teacher_label or row.guardian_label])
        label = row.teacher_label or 'P'
        scenario = ('steady', 'improving', 'support', 'starting')[index % 4]
        if row.student_key == 'familia': scenario = 'steady'
        existing = db.scalar(select(m.TrailEnrollment).where(m.TrailEnrollment.student_id == sid, m.TrailEnrollment.trail_id == trails[label].id).order_by(m.TrailEnrollment.trail_version).limit(1))
        enrollment = existing or enroll(db, sid, trails[label], actor)
        tasks = list(db.scalars(select(m.Assignment).join(m.LearningStage, m.LearningStage.id == m.Assignment.stage_id)
                               .where(m.LearningStage.enrollment_id == enrollment.id).order_by(m.Assignment.position)))
        if not existing:
            student.created_at = stamp(-29)
            enrollment.created_at = stamp(-28)
            for task in tasks:
                db.get(m.LearningStage, task.stage_id).created_at = stamp(-28)
        if scenario == 'starting':
            continue
        put(m.Assessment, 'assessment:' + row.student_key, student_id=sid, adult_id=actor.id,
            instrument='synthetic-integration-v1', synthetic=True, created_at=stamp(-27),
            evidence=[{'item': 'som-inicial', 'response': 'B' if scenario == 'support' else 'A', 'support': 'Exemplo técnico artificial.'}],
            notes='Instrumento exclusivamente técnico; não determina nível pedagógico validado.')
        put(m.Observation, 'observation:' + row.student_key, student_id=sid, adult_id=actor.id,
            context='Cenário fictício de acompanhamento',
            text='Foi registrado apoio de instruções curtas durante uma atividade. Observação adulta, separada das execuções no aplicativo.',
            details={'skill': 'Reconhecimento e formação · exemplo', 'needs_support': scenario == 'support', 'support': 'Instruções curtas'}, created_at=stamp(-8))
        if scenario == 'support':
            put(m.AttentionFlag, 'followup:' + row.student_key, student_id=sid, adult_id=actor.id,
                reason='Sinalização manual fictícia: revisitar os itens em que houve dificuldade registrada, com apoio visual. Não é alerta por idade ou diagnóstico.', created_at=stamp(-7))
        if not db.get(m.StudentCare, sid) and index % 3 == 0:
            db.add(m.StudentCare(student_id=sid, author_id=actors[row.guardian_label],
                                presentation={'font_scale': 1.25, 'instruction_mode': 'concise', 'prefer_linear': True},
                                communication='', sensitive_notes='', characteristics={}, updated_at=stamp(-27)))
        for task_index, task in enumerate(tasks):
            if (scenario == 'support' and task_index > 0) or (scenario == 'steady' and task_index == 2):
                continue
            in_progress = scenario == 'improving' and task_index == 2
            repetitions = 2 if scenario == 'improving' and task_index == 0 else 1
            for repeat in range(repetitions):
                attempt_key = f'attempt:{row.student_key}:{task_index}:{repeat}'
                if db.get(m.Attempt, identify(attempt_key)):
                    continue
                day = [-21, -12, -2][task_index] + repeat * 2
                care = db.get(m.StudentCare, sid)
                supports_used = ['large_text'] if care and care.presentation.get('font_scale', 1) > 1 else []
                responses = {}; interactions = []
                for item_index, item in enumerate(task.snapshot['items']):
                    if in_progress and item_index > 0:
                        break
                    answer = copy.deepcopy(item['answer'])
                    wrong = scenario == 'support' or (scenario == 'improving' and task_index == 0 and repeat == 0)
                    if wrong:
                        if item['kind'] == 'single': answer = next(o['id'] for o in item['options'] if o['id'] != item['answer'])
                        elif item['kind'] == 'multiple': answer = [item['options'][-1]['id']]
                        elif item['kind'] == 'order': answer = list(reversed(answer))
                        elif item['kind'] == 'matching': answer = {k: next(t['id'] for t in item['targets'] if t['id'] != v) for k, v in answer.items()}
                        elif item['kind'] == 'text': answer = 'resposta a revisar'
                    elif item['kind'] == 'text': answer = item['answer'][0]
                    responses[item['id']] = answer
                    interactions.append({'id': identify(attempt_key + ':' + item['id']), 'kind': 'answer', 'item_id': item['id'],
                                         'response': answer, **grade(item, answer), 'adult_id': actor.id, 'at': stamp(day), 'supports_used': supports_used})
                visited = [s['id'] for s in task.snapshot['screens'] if s['type'] not in ('activity', 'completion')]
                attempt = put(m.Attempt, attempt_key, assignment_id=task.id, student_id=sid, adult_id=actor.id,
                              responses=responses, interactions=interactions, drafts={}, supports_used=supports_used,
                              cursor=min(2, len(task.snapshot['screens']) - 1) if in_progress else len(task.snapshot['screens']) - 1,
                              visited=visited, status='in_progress' if in_progress else 'finished', version=len(responses) + 2,
                              created_at=stamp(day - 1), finished_at=None if in_progress else stamp(day))
                if not in_progress and attempt_result(task, attempt)['passed'] and not task.completed_at:
                    task.completed_at = attempt.finished_at
    db.flush()
    _history(db, put, identify, stamp, provisioned['students'], rows, actors)
    db.flush()
    reports = {key: report(db, sid) for key, sid in provisioned['students'].items()}
    return {'seed': 'pitch-v1', 'reference_day': reference_day.isoformat(), 'students': provisioned['students'],
            'created': {t.name: difference for t in m.Student.metadata.sorted_tables if (difference := db.scalar(select(func.count()).select_from(t)) - before_counts[t.name]) > 0}, 'trails': {k: t.id for k, t in trails.items()},
            'ai_live': False, 'pedagogically_approved': False,
            'reports': {key: {field: reports[key][field] for field in ('completed_tasks', 'assigned_tasks', 'finished_attempts', 'assessments')}
                        for key, sid in provisioned['students'].items()}}


def _history(db, put, identify, stamp, students, rows, actors):
    """Revisits and notes on different days, so periods and charts have something to distinguish.

    Revisits repeat tasks already finished; first submissions, completions and levels are unchanged.
    """
    for index, row in enumerate(rows):
        sid = students[row.student_key]
        firsts = list(db.scalars(select(m.Attempt).where(
            m.Attempt.student_id == sid, m.Attempt.status == 'finished',
            m.Attempt.id.in_([identify(f'attempt:{row.student_key}:{n}:0') for n in range(3)])
        ).order_by(m.Attempt.finished_at)))
        for number, first in enumerate(firsts):
            for turn in range((index + number) % 3):
                finished = datetime.fromisoformat(first.finished_at) + timedelta(days=3 + index % 4 + turn * 5)
                if finished > datetime.fromisoformat(stamp(7)):
                    continue
                at = finished.isoformat()
                key = f'history:{row.student_key}:{number}:{turn}'
                if db.get(m.Attempt, identify(key)):
                    continue
                put(m.Attempt, key, assignment_id=first.assignment_id, student_id=sid, adult_id=first.adult_id,
                    responses=copy.deepcopy(first.responses), drafts={}, supports_used=list(first.supports_used),
                    interactions=[{**e, 'id': identify(key + ':' + e['item_id']), 'at': at} for e in first.interactions],
                    cursor=first.cursor, visited=list(first.visited), status='finished', version=first.version,
                    created_at=(finished - timedelta(minutes=12)).isoformat(), finished_at=at)
        if firsts:
            for turn in range(1 + index % 3):
                put(m.Observation, f'history-note:{row.student_key}:{turn}', student_id=sid,
                    adult_id=actors[row.teacher_label or row.guardian_label], context='Cenário fictício de acompanhamento',
                    text=('Participou da atividade com apoio visual.', 'Retomou a tarefa depois de uma pausa.',
                          'Pediu para ouvir a instrução novamente.')[(index + turn) % 3],
                    details={'skill': 'Participação · exemplo', 'needs_support': False, 'support': 'Apoio visual'},
                    created_at=stamp(-24 + (index * 3 + turn * 11) % 30))
