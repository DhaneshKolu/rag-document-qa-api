from time import perf_counter

from app.core.config import get_settings
from app.core.exceptions import RetrievalError
from app.core.logging import get_logger
from app.repositories.vector_repository import VectorRepository
from app.retrieval.reranker import choose_retrieval_weights, dedupe_by_content, fuse_ranked_results
from app.services.embedding_service import EmbeddingService


logger = get_logger(__name__)


class RetrievalService:
    def __init__(self, embedding_service: EmbeddingService, vector_repository: VectorRepository):
        self.embedding_service = embedding_service
        self.vector_repository = vector_repository
        self.settings = get_settings()

    def retrieve(self, question: str, top_k: int | None = None) -> tuple[list[dict], float]:
        configured_top_k = top_k or self.settings.retrieval_top_k
        fetch_k = max(configured_top_k * 2, self.settings.retrieval_fetch_k)

        started = perf_counter()
        try:
            query_embedding = self.embedding_service.embed_text(question)
            bm25_results = self.vector_repository.bm25_search(query=question, top_k=fetch_k)
            vector_results = self.vector_repository.vector_search(
                query_embedding=query_embedding,
                top_k=fetch_k,
            )
            bm25_weight, vector_weight = choose_retrieval_weights(question)
            fused = fuse_ranked_results(
                bm25_results=bm25_results,
                vector_results=vector_results,
                bm25_weight=bm25_weight,
                vector_weight=vector_weight,
            )
            unique = dedupe_by_content(fused)
            chunks = unique[:configured_top_k]
        except Exception as exc:
            raise RetrievalError(f"Retrieval failed: {exc}") from exc

        latency_ms = (perf_counter() - started) * 1000
        logger.info(
            "retrieval_completed top_k=%s fetch_k=%s returned=%s latency_ms=%.2f",
            configured_top_k,
            fetch_k,
            len(chunks),
            latency_ms,
        )
        return chunks, latency_ms
