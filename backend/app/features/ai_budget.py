"""Deterministic selection of what fits in one AI request.

Whole records are included or left out; JSON is never cut. What was left out is counted for the
model and listed by id in the stored snapshot, so nothing disappears silently. The reviewed rubric
and at least one of its references are never dropped: their size is bounded by the input contracts.
"""
import json

MAX_ACTIVITIES = 6
EXCERPT = 220
MINIMUM_ITEMS = 5


def size(value):
    return len(json.dumps(value, ensure_ascii=False))


def excerpt(activity):
    text = activity.get('instructions') or ''
    if len(text) <= EXCERPT:
        return activity
    return {**activity, 'instructions': text[:EXCERPT].rstrip() + '…', 'instructions_excerpt': True}


def outbound(snapshot):
    """What is actually sent: counts of omissions, never the omitted ids."""
    selection = snapshot.get('selection')
    if not selection:
        return snapshot
    return {**snapshot, 'selection': {k: v for k, v in selection.items() if not k.startswith('omitted_')}}


def fit_snapshot(full, budget, older=()):
    """older: ids of records before the recent window, which are omitted by definition."""
    evidence, activities, sources = full['evidence'], full['allowed_activities'], full['sources']
    evidence_total = len(evidence) + len(older)
    selection = {'rule': 'instrumento revisado e registros mais recentes primeiro', 'evidence_total': evidence_total,
                 'evidence_included': evidence_total, 'activities_total': len(activities),
                 'activities_included': len(activities), 'items_omitted': 0}
    result = {**full, 'evidence': [], 'allowed_activities': [], 'sources': sources[:1], 'selection': selection}
    chosen = {}
    # Evidence under the reviewed instrument is what can justify a suggestion, so it goes first.
    order = sorted(range(len(evidence)), key=lambda i: ('instrument_version' not in evidence[i], i))

    def used():
        return size({**result, 'evidence': [chosen[i] for i in sorted(chosen)]})

    if activities:
        result['allowed_activities'].append(excerpt(activities[0]))
    if order and used() + size(evidence[order[0]]) > budget and result['curriculum_context'].get('skills'):
        # Curriculum context can never justify a level; it yields to evidence.
        result['curriculum_context'] = {**result['curriculum_context'], 'skills': [], 'omitted': True}

    def add_evidence(index, required=False):
        entry = evidence[index]
        chosen[index] = entry
        if used() <= budget:
            return
        items = entry.get('items') or []
        if required and items:
            kept = list(items)
            while len(kept) > MINIMUM_ITEMS:
                kept.pop()
                chosen[index] = {**entry, 'items': kept, 'items_total': len(items)}
                if used() <= budget:
                    break
            selection['items_omitted'] = len(items) - len(kept)
        elif not required:
            del chosen[index]

    if order:
        add_evidence(order[0], required=True)
    for source in sources[1:]:
        result['sources'].append(source)
        if used() > budget:
            result['sources'].pop()
    for index in order[1:]:
        add_evidence(index)
    for activity in activities[1:MAX_ACTIVITIES]:
        result['allowed_activities'].append(excerpt(activity))
        if used() > budget:
            result['allowed_activities'].pop()

    result['evidence'] = [chosen[i] for i in sorted(chosen)]
    kept_activities = {a['id'] for a in result['allowed_activities']}
    kept_sources = {s['id'] for s in result['sources']}
    selection.update(
        evidence_included=len(chosen), activities_included=len(kept_activities),
        omitted_evidence_ids=[e['id'] for i, e in enumerate(evidence) if i not in chosen] + list(older),
        omitted_activity_ids=[a['id'] for a in activities if a['id'] not in kept_activities],
        omitted_source_ids=[s['id'] for s in sources if s['id'] not in kept_sources])
    return result


def limitation(snapshot):
    """Stated by the server, so it does not depend on the model remembering to say it."""
    selection = snapshot.get('selection') or {}
    left_out = selection.get('evidence_total', 0) - selection.get('evidence_included', 0)
    if left_out <= 0 and not selection.get('items_omitted'):
        return None
    text = (f"Recorte: a análise considerou {selection['evidence_included']} de {selection['evidence_total']} registros,"
            ' priorizando o instrumento revisado e os mais recentes.')
    if selection.get('items_omitted'):
        text += f" {selection['items_omitted']} itens de um registro ficaram fora."
    return text
