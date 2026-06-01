from contextlib import asynccontextmanager
import time
import uuid

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import configure_logging, get_logger, reset_request_id, set_request_id
from app.embedding.embedder import Embedder
from app.init_db import initialize_database


settings = get_settings()
configure_logging(settings.log_level)
logger = get_logger(__name__)



@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info(
        "application_starting project=%s environment=%s",
        settings.project_name,
        settings.environment,
    )
    try:
        if settings.auto_initialize_database:
            initialize_database()
            logger.info("database_schema_initialized")

        if settings.preload_embedding_model:
            Embedder(model_name=settings.embedding_model)
            logger.info("embedding_model_preloaded model=%s", settings.embedding_model)

        yield
    except Exception:
        logger.exception("application_startup_failed project=%s", settings.project_name)
        raise
    finally:
        logger.info("application_shutting_down project=%s", settings.project_name)


app = FastAPI(title=settings.project_name, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
register_exception_handlers(app)
app.include_router(api_router)


@app.middleware("http")
async def request_logging_middleware(request: Request, call_next):
    request_id = request.headers.get("x-request-id", str(uuid.uuid4()))
    token = set_request_id(request_id)
    started = time.perf_counter()
    try:
        response = await call_next(request)
        latency_ms = (time.perf_counter() - started) * 1000

        logger.info(
            "request_completed method=%s path=%s status=%s latency_ms=%.2f",
            request.method,
            request.url.path,
            response.status_code,
            latency_ms,
        )
        response.headers["x-request-id"] = request_id
        return response
    finally:
        reset_request_id(token)
