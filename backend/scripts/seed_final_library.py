"""Add-only library for the known synthetic presentation students. Never runs at startup."""
import argparse
import json
from datetime import date, datetime, timezone
from urllib.parse import urlsplit
from app.core.config import settings
from app.core.database import SessionLocal
from app.features import models as m
from scripts.prepare_local import ROOT, require_local_database
from scripts.final_library import seed_final_library
from app.features.lessons.lifecycle import change_archive


def known_students(receipt):
    """Only students recorded by the operator's original synthetic seeds are eligible."""
    ids = set(receipt.get('students', {}).values())
    for key in ('base', 'pitch'):
        ids.update(receipt.get(key, {}).get('students', {}).values())
    if not ids or any(not isinstance(sid, str) for sid in ids):
        raise ValueError('Missing synthetic student receipt; no data was written.')
    return sorted(ids)


def natural_seed_names(db, receipt, student_ids, adult_ids):
    """Rename only exact old seed suffixes on known fixtures, never all database rows."""
    suffixes = (' · fictício', ' · fictícia', ' · demonstração técnica', ' · demonstração', ' · cenário fictício', ' · demo')
    def clean(row, field):
        if not row:
            return 0
        name = getattr(row, field)
        for suffix in suffixes:
            if name.endswith(suffix):
                setattr(row, field, name[:-len(suffix)])
                return 1
        return 0
    count = 0
    base = receipt.get('base', receipt)
    school_ids = set()
    for cid in base.get('classrooms', []):
        classroom = db.get(m.Classroom, cid)
        if classroom:
            school_ids.add(classroom.school_id)
            count += clean(classroom, 'name')
    for model, ids, field in ((m.School, school_ids, 'name'), (m.Student, student_ids, 'name'),
                              (m.Adult, adult_ids, 'display_name')):
        for row_id in ids:
            count += clean(db.get(model, row_id), field)
    return count


def archive_old_examples(db, receipt, adult_ids):
    """Archive only unchanged initial examples listed in seed receipts; never rewrite snapshots."""
    from sqlalchemy import select
    base = receipt.get('base', receipt)
    ids = set(base.get('lessons', []))
    # Pitch lesson IDs are recorded in the preserved trail revision, not inferred by a title search.
    for tid in receipt.get('pitch', {}).get('trails', {}).values():
        trail = db.get(m.TrailDefinition, tid)
        if trail:
            for lesson in trail.body.get('lessons', []):
                revision = db.get(m.ContentRevision, lesson.get('lesson_revision_id'))
                if revision:
                    ids.add(revision.content_id)
    archived = []
    for cid in ids:
        row = db.get(m.Content, cid)
        if (not row or row.author_id not in adult_ids or row.kind != 'lesson'
                or row.status != 'synthetic' or row.archived_at or row.version != 1):
            continue
        # An operator may have edited source fields without changing the version during old seeds.
        revision = db.scalar(select(m.ContentRevision).where(m.ContentRevision.content_id == cid, m.ContentRevision.version == 1))
        if not revision or revision.snapshot['body'] != row.body:
            continue
        original_title = revision.snapshot['title']
        normalized_title = original_title
        for suffix in (' · cenário fictício', ' · demonstração'):
            if normalized_title.endswith(suffix):
                normalized_title = normalized_title[:-len(suffix)]
                break
        # A previous seed normalized the mutable title only; its immutable snapshot is untouched.
        if row.title not in (original_title, normalized_title):
            continue
        if normalized_title == original_title:
            continue
        change_archive(db, row, db.get(m.Adult, row.author_id), row.version, True)
        archived.append(cid)
    return archived


def main():
    p = argparse.ArgumentParser(description=__doc__)
    mode = p.add_mutually_exclusive_group(required=True)
    mode.add_argument('--local-development', action='store_true')
    mode.add_argument('--remote-demo', action='store_true')
    p.add_argument('--apply', action='store_true', help='Without this flag only the target and scope are checked.')
    p.add_argument('--expected-host')
    p.add_argument('--expected-database')
    p.add_argument('--include-presentation-owner', action='store_true')
    p.add_argument('--archive-old-examples', action='store_true', help='Archive only unchanged v1 examples listed in the original protected seed receipts.')
    p.add_argument('--reference-date', type=date.fromisoformat, default=date.today())
    a = p.parse_args()
    if a.local_development:
        require_local_database()
        accounts_path = ROOT / 'identity/review-accounts.local.json'
        receipt_path = ROOT / '.eleva-local/seed-pitch.local.json'
        output_dir = ROOT / '.eleva-local'
        if a.include_presentation_owner:
            p.error('The presentation owner is only defined in the protected remote receipt.')
    else:
        cfg = settings()
        url = urlsplit(cfg.database_url)
        if not (a.expected_host and a.expected_database and url.hostname == a.expected_host
                and url.path[1:] == a.expected_database and cfg.database_schema == 'eleva'
                and cfg.eleva_env == 'demo' and cfg.demo_synthetic_content
                and not cfg.enable_test_identities and url.scheme.startswith('postgresql')):
            p.error('Remote target guard rejected. Nothing was written.')
        output_dir = ROOT / '.eleva-local/railway'
        accounts_path = output_dir / 'demo-accounts.local.json'
        receipt_path = output_dir / 'seed-remote.local.json'
    accounts = json.loads(accounts_path.read_text(encoding='utf-8-sig'))
    if any(not item['email'].endswith('@eleva.example.invalid') for item in accounts.values()):
        p.error('Only the operator-provisioned synthetic accounts can author seed lessons.')
    receipt = json.loads(receipt_path.read_text(encoding='utf-8-sig'))
    if a.local_development:
        receipt = {'pitch': receipt, 'base': json.loads((ROOT / '.eleva-local/seed-review.json').read_text(encoding='utf-8-sig'))}
    ids = known_students(receipt)
    authors = [accounts[label]['id'] for label in ('P', 'Q')]
    if a.include_presentation_owner:
        owner = json.loads((output_dir / 'master-presentation.local.json').read_text(encoding='utf-8-sig'))
        # This receipt was written after the operator explicitly authorized his own scoped access.
        # The already-authorized presentation lesson records the owner's subject, not a supplied email.
        owner_lesson_id = owner['lesson_id']
    with SessionLocal.begin() as db:
        if a.include_presentation_owner:
            lesson = db.get(m.Content, owner_lesson_id)
            if not lesson or lesson.kind != 'lesson':
                p.error('The previously authorized presentation lesson is missing; nothing was written.')
            authors.append(lesson.author_id)
        for sid in ids:
            if not db.get(m.Student, sid):
                p.error('A synthetic student from the protected receipt no longer exists; nothing was written.')
        if any(not db.get(m.Adult, aid) for aid in authors):
            p.error('An authorized author from the protected receipt is missing; nothing was written.')
        print(f'Checked scope: {len(authors)} existing authors; {len(ids)} known synthetic students. Existing grants remain authoritative.')
        if not a.apply:
            print('Preview only. No writes, AI calls, emails or migrations.')
            return
        renamed = natural_seed_names(db, receipt, ids, [accounts[label]['id'] for label in ('A', 'B', 'P', 'Q', 'G', 'H')])
        results = [seed_final_library(db, db.get(m.Adult, aid), ids, a.reference_date) for aid in authors]
        archived = archive_old_examples(db, receipt, [accounts[label]['id'] for label in ('P', 'Q')]) if a.archive_old_examples else []
    receipt = {'at': datetime.now(timezone.utc).isoformat(), 'synthetic': True,
               'reference_date': a.reference_date.isoformat(), 'authors': results,
               'renamed_fixture_labels': renamed, 'archived_old_example_ids': archived,
               'ai_called': False, 'identity_changed': False, 'existing_grants_changed': False}
    output_dir.mkdir(parents=True, exist_ok=True)
    # Keep every execution receipt rather than overwriting the evidence of a previous preparation.
    target = output_dir / ('seed-final-library-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ') + '.local.json')
    target.write_text(json.dumps(receipt, ensure_ascii=False, indent=2), encoding='utf-8')
    print('Saved add-only lessons and answer events. Existing edits, revocations and real-person data were preserved.')
    print('New lessons:', sum(r['created_lessons'] for r in results), 'new attempts:', sum(r['new_attempts'] for r in results))


if __name__ == '__main__':
    main()
