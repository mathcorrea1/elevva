from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from app.core.validation import describe
from app.core.config import settings
from app.core.database import engine, SessionLocal
from app.features.router import router
from app.features.ai import router as ai_router
from app.features.lessons.generation import router as generation_router
from app.features.reports.export import router as export_router
from app.features.classrooms.staff import router as staff_router
from app.features import models as m
import json, logging, time, uuid
request_logger=logging.getLogger('eleva.requests')
request_logger.setLevel(logging.INFO)
if not request_logger.handlers:request_logger.addHandler(logging.StreamHandler())
request_logger.propagate=False


@asynccontextmanager
async def lifespan(app):
    # A restart never leaves a provider request shown as running forever.
    with SessionLocal() as db:
        db.query(m.Analysis).filter(m.Analysis.status == 'pending').update({'status': 'interrupted'})
        db.query(m.LessonGeneration).filter(m.LessonGeneration.status == 'pending').update({'status': 'interrupted'})
        db.query(m.AIGate).update({'busy': False})
        db.commit()
    yield


app = FastAPI(title='Eleva API', version='0.2.0', root_path=settings().api_root_path, lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings().cors_origins.split(','),
                   allow_credentials=True, allow_methods=['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
                   allow_headers=['Authorization', 'Content-Type', 'Idempotency-Key'])
# Report payloads are repetitive JSON; compression is the cheapest saving on mobile networks.
app.add_middleware(GZipMiddleware, minimum_size=1500)
app.include_router(router)
app.include_router(ai_router)
app.include_router(generation_router)
app.include_router(export_router)
app.include_router(staff_router)

@app.exception_handler(RequestValidationError)
async def invalid_fields(request,error):
    return JSONResponse(status_code=422,content={'detail':' '.join(describe(e) for e in error.errors()[:4])})

@app.middleware('http')
async def request_trace(request, call_next):
    request_id=str(uuid.uuid4()); started=time.perf_counter()
    response=await call_next(request)
    response.headers['X-Request-ID']=request_id
    # Preserve more explicit policies used by private report/media responses.
    if 'Cache-Control' not in response.headers:
        response.headers['Cache-Control'] = 'no-store'
    route=request.scope.get('route')
    # Route template only: no student identifiers, query, body, cookies or SQL parameters.
    request_logger.info(json.dumps({'event':'http.request','request_id':request_id,
        'method':request.method,'route':getattr(route,'path','unmatched'),'status':response.status_code,
        'duration_ms':round((time.perf_counter()-started)*1000)}))
    return response


@app.exception_handler(SQLAlchemyError)
async def database_error(request, error):
    # Do not expose SQL parameters or child data through error responses/log traces.
    return JSONResponse(status_code=409 if isinstance(error, IntegrityError) else 503,
                        content={'detail': 'Não foi possível confirmar a gravação. Recarregue ou repita a mesma operação.'})


@app.get('/health/ready')
def ready():
    with engine.connect() as db:
        db.execute(text('SELECT 1'))
    return {'service': 'eleva-api', 'core': 'ready', 'environment': settings().eleva_env, 'database': engine.dialect.name,
            'technical_ai_test': settings().ai_allow_synthetic and settings().synthetic_content_enabled(),
            'identity': 'configured' if settings().auth_base_url else 'not_configured',
            'ai': 'configured_unverified' if settings().groq_api_key else 'not_configured',
            # Clients hide entry points that an older deployed API does not offer.
            'capabilities': {'student_password_login': len(settings().student_identity_secret) >= 32,
                             'presentation_requests': True, 'institution_import': True,
                             'teacher_import': True, 'credential_reset': True}}
