"""Access an adult holds only because of an institutional role, and its revocation.

Grants created by the institution carry `institution_id`. Family, invitation and self-registration
grants have none and are never touched here.
"""
from sqlalchemy import select
from app.features import models as m


def is_manager(db, school, adult_id):
    return school.owner_id == adult_id or bool(db.scalar(select(m.SchoolAccess.id).where(
        m.SchoolAccess.school_id == school.id, m.SchoolAccess.adult_id == adult_id,
        m.SchoolAccess.active == True, m.SchoolAccess.role == 'manager')))


def active_teacher(db, school, room):
    """The room's titular teacher only while still in the school and not removed from the room."""
    member = school.owner_id == room.teacher_id or db.scalar(select(m.SchoolAccess.id).where(
        m.SchoolAccess.school_id == school.id, m.SchoolAccess.adult_id == room.teacher_id,
        m.SchoolAccess.active == True))
    removed = db.scalar(select(m.ClassroomStaff.id).where(
        m.ClassroomStaff.classroom_id == room.id, m.ClassroomStaff.adult_id == room.teacher_id,
        m.ClassroomStaff.active == False))
    return room.teacher_id if member and not removed else None


def _audit(db, actor_id, student_id, action, resource):
    db.add(m.AuditEvent(student_id=student_id, adult_id=actor_id, action=action, resource_id=resource))


def link(db, school, student_id, adult_id, role):
    """Creates or restores an institutional grant without taking over an independent one."""
    row = db.scalar(select(m.Grant).where(m.Grant.student_id == student_id, m.Grant.adult_id == adult_id))
    if not row:
        db.add(m.Grant(student_id=student_id, adult_id=adult_id, role=role, institution_id=school.id))
    elif not row.active:
        row.role, row.active, row.can_view_care, row.institution_id = role, True, False, school.id
    elif role == 'owner':
        row.role = 'owner'
    db.flush()


def reconcile(db, school, adult_id, actor_id):
    """Revokes institutional grants no longer backed by a current role in this school."""
    db.flush()
    manager = is_manager(db, school, adult_id)
    grants = list(db.scalars(select(m.Grant).where(
        m.Grant.adult_id == adult_id, m.Grant.institution_id == school.id, m.Grant.active == True)))
    for row in grants:
        if row.role == 'owner' and manager:
            continue
        rooms = db.scalars(select(m.Classroom).join(m.Enrollment, m.Enrollment.classroom_id == m.Classroom.id).where(
            m.Enrollment.student_id == row.student_id, m.Classroom.school_id == school.id))
        teaches = any(active_teacher(db, school, room) == adult_id for room in rooms)
        if row.role != 'owner' and teaches:
            continue
        if row.role == 'owner':
            # The student keeps an institutional guardian of the record: the school's principal manager.
            link(db, school, row.student_id, school.owner_id, 'owner')
        if teaches:
            row.role = 'teacher'
        else:
            row.active, row.can_view_care = False, False
            for access in db.scalars(select(m.LearnerAccess).where(
                    m.LearnerAccess.student_id == row.student_id, m.LearnerAccess.issuer_id == adult_id)):
                access.revoked = True
        _audit(db, actor_id, row.student_id, 'grant.institution_changed', row.id)
    db.flush()


def room_students(db, school, room):
    """Students this institution itself registered and enrolled in the room."""
    return list(db.scalars(select(m.StudentReference.student_id).join(
        m.Enrollment, m.Enrollment.student_id == m.StudentReference.student_id).where(
        m.StudentReference.school_id == school.id, m.Enrollment.classroom_id == room.id)))


def assign_teacher(db, school, room, adult_id, actor_id):
    previous = room.teacher_id
    room.teacher_id = adult_id
    db.flush()
    students = room_students(db, school, room)
    for student_id in students:
        if not is_manager(db, school, adult_id):
            link(db, school, student_id, adult_id, 'teacher')
            _audit(db, actor_id, student_id, 'grant.institution_changed', room.id)
        else:
            link(db, school, student_id, adult_id, 'owner')
    if previous != adult_id:
        reconcile(db, school, previous, actor_id)
    return len(students)
