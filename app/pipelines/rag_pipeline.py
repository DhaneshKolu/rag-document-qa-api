from app.api.dependencies import get_context_service, get_embedder
from app.core.config import get_settings
from app.db import get_connection
from app.repositories.vector_repository import VectorRepository
from app.services.embedding_service import EmbeddingService
from app.services.generation_service import GenerationService
from app.services.retrieval_service import RetrievalService


def answer_query(query: str):
    settings = get_settings()
    conn = None
    try:
        conn = get_connection()
        vector_repository = VectorRepository(conn=conn)
        retrieval_service = RetrievalService(
            embedding_service=EmbeddingService(get_embedder()),
            vector_repository=vector_repository,
        )
        generation_service = GenerationService(context_service=get_context_service())

        chunks, _ = retrieval_service.retrieve(query, top_k=settings.retrieval_top_k)
        if not chunks:
            return {
                "answer": "I don't know",
                "sources": [],
            }

        answer, _ = generation_service.generate(query, chunks)
        return {
            "answer": answer,
            "sources": chunks,
        }
    finally:
        if conn is not None:
            conn.close()