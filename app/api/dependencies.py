from __future__ import annotations

from functools import lru_cache

from typing import TYPE_CHECKING

from fastapi import Depends

from app.core.config import Settings, get_settings
from app.db.database import connection_dependency

if TYPE_CHECKING:
    from app.embedding.embedder import Embedder
from app.repositories.document_repository import DocumentRepository
from app.repositories.vector_repository import VectorRepository
from app.services.context_service import ContextService
from app.services.embedding_service import EmbeddingService
from app.services.generation_service import GenerationService
from app.services.ingestion_service import IngestionService
from app.services.retrieval_service import RetrievalService


def get_app_settings() -> Settings:
    return get_settings()


@lru_cache(maxsize=1)
def get_embedder() -> Embedder:
    settings = get_settings()
    # Import lazily to avoid heavy optional deps at import-time
    from app.embedding.embedder import Embedder

    return Embedder(model_name=settings.embedding_model)


def get_embedding_service(embedder: Embedder = Depends(get_embedder)) -> EmbeddingService:
    return EmbeddingService(embedder)


def get_vector_repository(conn=Depends(connection_dependency)) -> VectorRepository:
    return VectorRepository(conn=conn)


def get_document_repository(conn=Depends(connection_dependency)) -> DocumentRepository:
    return DocumentRepository(conn=conn)


def get_retrieval_service(
    embedding_service: EmbeddingService = Depends(get_embedding_service),
    vector_repository: VectorRepository = Depends(get_vector_repository),
) -> RetrievalService:
    return RetrievalService(
        embedding_service=embedding_service,
        vector_repository=vector_repository,
    )


def get_context_service() -> ContextService:
    return ContextService()


def get_generation_service(
    context_service: ContextService = Depends(get_context_service),
) -> GenerationService:
    return GenerationService(context_service=context_service)


def get_ingestion_service() -> IngestionService:
    return IngestionService()
