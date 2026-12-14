from fastapi import HTTPException
from sqlalchemy import select,func
from app.features import models as m
from app.core.config import settings
from .contracts import LessonCommand
from app.features.display import content_title, content_metadata

def revision_for(db,content):
    return db.scalar(select(m.ContentRevision).where(m.ContentRevision.content_id==content.id,m.ContentRevision.version==content.version))

def lesson_access(db,adult,content,revision=None):
    if not content or content.kind!='lesson':raise HTTPException(404,'Aula indisponível.')
    revision=revision or revision_for(db,content)
    if not revision:raise HTTPException(409,'Aula sem versão preservada.')
    if content.author_id==adult.id:return revision,None
    share=db.scalar(select(m.ContentShare).where(m.ContentShare.revision_id==revision.id,m.ContentShare.recipient_id==adult.id,m.ContentShare.status=='accepted'))
    if share:return revision,share
    if revision.publication_status=='published' and revision.snapshot['body'].get('visibility')=='public' and not content.archived_at:return revision,None
    raise HTTPException(404,'Aula não compartilhada com esta conta.')

def validate_media(db,body,adult,source_content=None):
    def visit(value):
        if isinstance(value,dict):
            if value.get('asset_id'):
                asset=db.get(m.MediaAsset,value['asset_id'])
                if not asset:raise HTTPException(422,'Imagem indisponível.')
                if asset.owner_id!=adult.id:
                    from app.features.trails.media import references
                    if not source_content or not references(source_content.body,value['asset_id']):raise HTTPException(422,'Imagem não pertence ao autor nem à versão autorizada de origem.')
            for v in value.values():visit(v)
        elif isinstance(value,list):
            for v in value:visit(v)
    visit(body)

def body_for(command:LessonCommand):
    data=command.model_dump();data.pop('title')
    data['items']=[s.question.model_dump() for s in command.screens if s.question]
    data['instructions']=command.objective
    data['activity_kinds']=sorted({q['kind'] for q in data['items']})
    data['schema_version']='lesson-screens-v1'
    return data

def dto_lesson(db,row,adult,revision=None,summary=False):
    revision,share=lesson_access(db,adult,row,revision)
    body=content_metadata(revision.snapshot['body'],revision.publication_status)
    author=db.get(m.Adult,row.author_id)
    result={'id':row.id,'title':content_title(revision.snapshot['title'],revision.publication_status),'version':revision.version,'revision_id':revision.id,'status':revision.publication_status,'author_id':row.author_id,'author_name':author.display_name if author else 'Autor indisponível',
        'origin_content_id':row.origin_content_id,'origin_version':row.origin_version,'archived_at':row.archived_at,
        'description':body.get('description',''),'cover':body.get('cover'),'screen_count':len(body.get('screens',[])),'activity_kinds':body.get('activity_kinds',[]),
        'permissions':{'edit':row.author_id==adult.id,'copy':row.author_id==adult.id or not share or share.can_copy,'redistribute':(row.author_id==adult.id or not share or share.can_redistribute) and (not row.origin_content_id or row.body.get('origin_license',{}).get('redistribute',False))}}
    if not summary:result['body']=body
    return result

def assignable(db,adult,revision):
    content=db.get(m.Content,revision.content_id);lesson_access(db,adult,content,revision)
    if content.archived_at:raise HTTPException(409,'Aula arquivada, sem novas atribuições.')
    if revision.publication_status!='published' and not(revision.publication_status=='synthetic' and settings().synthetic_content_enabled()):raise HTTPException(409,'Aula ainda é rascunho. Publique após revisão ou disponibilize demonstração técnica.')
    return content

def pending_standalone(db,student_ids,revision):
    """student id -> unfinished direct assignment of this exact version (trail stages are a separate path)."""
    query=(select(m.Assignment).join(m.LearningStage,m.LearningStage.id==m.Assignment.stage_id)
           .where(m.Assignment.student_id.in_(student_ids),m.Assignment.content_revision_id==revision.id,
                  m.Assignment.completed_at.is_(None),m.LearningStage.enrollment_id.is_(None))
           .order_by(m.Assignment.position))
    return {row.student_id:row for row in db.scalars(query)}

def assign_new(db,adult,student_ids,content,revision,batch=None):
    """One stage and one assignment per student, in a fixed number of round trips. Ids are already authorized."""
    if not student_ids:return []
    db.execute(select(m.Student.id).where(m.Student.id.in_(student_ids)).with_for_update()).all()
    positions=dict(db.execute(select(m.Assignment.student_id,func.max(m.Assignment.position))
        .where(m.Assignment.student_id.in_(student_ids)).group_by(m.Assignment.student_id)).all())
    # Compact stage summary; the complete objective remains in the immutable revision/player.
    stages=[m.LearningStage(id=m.uid(),student_id=sid,title=revision.snapshot['title'],description=revision.snapshot['body'].get('objective','')[:500],
        created_by=adult.id,lesson_revision_id=revision.id,lesson_snapshot={'image':revision.snapshot['body'].get('cover'),'source':'lesson-library','batch_id':batch}) for sid in student_ids]
    db.add_all(stages);db.flush()
    tasks=[m.Assignment(student_id=stage.student_id,content_id=content.id,content_version=revision.version,content_revision_id=revision.id,
        revision=revision,snapshot={},stage_id=stage.id,position=(positions.get(stage.student_id) or 0)+1,created_by=adult.id) for stage in stages]
    db.add_all(tasks);db.flush();return tasks
