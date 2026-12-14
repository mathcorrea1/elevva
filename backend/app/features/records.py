"""Batched reads for reports and journeys.

A fixed number of queries whatever the number of students. Callers authorize the ids first;
this module only loads rows. Instances are request-scoped and never cached between requests.
"""
from collections import defaultdict
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.features import models as m

# Order matters: history() keeps it for events sharing the same timestamp.
EVENT_MODELS = ((m.Assessment, 'assessment'), (m.Observation, 'observation'),
                (m.Attempt, 'attempt'), (m.LevelConfirmation, 'level_confirmation'))


class Records:
    def __init__(self, db, student_ids):
        ids = list(dict.fromkeys(student_ids))
        self.students = {s.id: s for s in db.scalars(select(m.Student).where(m.Student.id.in_(ids)))}
        self.events = {kind: defaultdict(list) for _, kind in EVENT_MODELS}
        for model, kind in EVENT_MODELS:
            for row in db.scalars(select(model).where(model.student_id.in_(ids))):
                self.events[kind][row.student_id].append(row)
        self.assignments = defaultdict(list)
        self.assignment = {}
        query = (select(m.Assignment).options(selectinload(m.Assignment.revision))
                 .where(m.Assignment.student_id.in_(ids)).order_by(m.Assignment.position))
        for row in db.scalars(query):
            self.assignments[row.student_id].append(row)
            self.assignment[row.id] = row
        self.stages = {s.id: s for s in db.scalars(select(m.LearningStage).where(m.LearningStage.student_id.in_(ids)))}
        self.enrollments = {e.id: e for e in db.scalars(
            select(m.TrailEnrollment).where(m.TrailEnrollment.student_id.in_(ids)))}

    def first_attempts(self, student_id):
        """assignment id -> id of its first delivered attempt, over the whole history."""
        first = {}
        finished = (a for a in self.events['attempt'][student_id] if a.status == 'finished')
        for attempt in sorted(finished, key=lambda a: (a.finished_at or '', a.id)):
            first.setdefault(attempt.assignment_id, attempt.id)
        return first


def open_reviews(db, student_ids):
    """student id -> analyses still waiting for an adult decision."""
    rows = defaultdict(list)
    for row in db.scalars(select(m.Analysis).where(m.Analysis.student_id.in_(student_ids), m.Analysis.status == 'completed',
                                                   m.Analysis.review.is_(None))):
        rows[row.student_id].append(row)
    return rows


def open_flags(db, student_ids):
    rows = defaultdict(list)
    for row in db.scalars(select(m.AttentionFlag).where(m.AttentionFlag.student_id.in_(student_ids),
                                                        m.AttentionFlag.resolved_at.is_(None))):
        rows[row.student_id].append(row)
    return rows


def grants_for(db, adult, student_ids):
    """student id -> the adult's active grant."""
    return {g.student_id: g for g in db.scalars(select(m.Grant).where(
        m.Grant.adult_id == adult.id, m.Grant.active == True, m.Grant.student_id.in_(student_ids)))}
