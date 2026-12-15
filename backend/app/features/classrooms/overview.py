"""Institution metadata and evidence counts retain independent student grants."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func, union
from sqlalchemy.orm import Session
from app.core.auth import identity
from app.core.database import session
from app.features import models as m
from app.features.learning import dto
from app.features.reports.cohort import aggregates
from .access import manager_schools, school_access

router = APIRouter()


@router.get('/institutional/overview')
def overview(school_id: str | None = None, offset: int = Query(0, ge=0),
             adult=Depends(identity), db: Session = Depends(session, scope='function')):
    allowed = manager_schools(adult)
    schools = list(db.scalars(select(m.School).where(m.School.id.in_(allowed))
                              .order_by(m.School.name, m.School.id).offset(offset).limit(20)))
    total = db.scalar(select(func.count()).select_from(allowed.subquery()))
    result = {'schools': [dto(s) for s in schools], 'summary': None,
              'pagination': {'total': total, 'next_offset': offset + 20 if offset + 20 < total else None},
              'note': 'Indicadores de estudantes incluem somente vínculos individuais ativos. Matrícula e gestão não concedem acesso pessoal.'}
    if not school_id:
        # Unique across every managed school; independent of the page of schools returned.
        result.update(scope='all_authorized_schools', school_count=total)
        if total:
            summary, series = _summary(db, adult, allowed)
            result.update(summary={**summary, 'school_count': total}, series=series)
        return result
    school = school_access(db, adult, school_id, manage=True)
    summary, series = _summary(db, adult, select(m.School.id).where(m.School.id == school.id))
    result.update(scope='school', school=dto(school), summary=summary, series=series)
    return result


def _summary(db, adult, school_ids):
    """Metadata counts for authorized schools; student evidence still needs an active personal grant."""
    rooms = select(m.Classroom.id).where(m.Classroom.school_id.in_(school_ids))
    # EXISTS keeps one row per student even when enrolled in several rooms or schools.
    students = select(m.Student).where(
        select(m.Enrollment.id).where(m.Enrollment.student_id == m.Student.id,
                                     m.Enrollment.classroom_id.in_(rooms)).exists(),
        select(m.Grant.id).where(m.Grant.student_id == m.Student.id,
                                m.Grant.adult_id == adult.id, m.Grant.active == True).exists())
    totals, _, series = aggregates(db, students, None, None)
    # UNION removes a person who works in more than one school or classroom.
    team = union(select(m.School.owner_id).where(m.School.id.in_(school_ids)),
                 select(m.SchoolAccess.adult_id).where(m.SchoolAccess.school_id.in_(school_ids), m.SchoolAccess.active == True),
                 select(m.Classroom.teacher_id).where(m.Classroom.id.in_(rooms)),
                 select(m.ClassroomStaff.adult_id).where(m.ClassroomStaff.classroom_id.in_(rooms), m.ClassroomStaff.active == True))
    ids = students.with_only_columns(m.Student.id)
    return {**totals,
            'classrooms': db.scalar(select(func.count()).select_from(rooms.subquery())),
            'team_members': db.scalar(select(func.count()).select_from(team.subquery())),
            'pending_followups': db.scalar(select(func.count()).select_from(m.AttentionFlag).where(
                m.AttentionFlag.student_id.in_(ids), m.AttentionFlag.resolved_at.is_(None)))}, series
