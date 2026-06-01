from time import perf_counter

from fastapi import APIRouter, Depends

from app.api.dependencies import get_generation_service, get_retrieval_service
from app.core.logging import get_logger
from app.models.request_models import QueryRequest
from app.models.response_models import QueryResponse, SourceChunk
from app.services.generation_service import GenerationService
from app.services.retrieval_service import RetrievalService

router = APIRouter(tags=["query"])
logger = get_logger(__name__)


@router.post("/query", response_model=QueryResponse)
def query_documents(
    payload: QueryRequest,
    retrieval_service: RetrievalService = Depends(get_retrieval_service),
    generation_service: GenerationService = Depends(get_generation_service),
) -> QueryResponse:
    total_started = perf_counter()
    chunks, retrieval_latency_ms = retrieval_service.retrieve(
        question=payload.question,
        top_k=payload.top_k,
    )
    answer, llm_latency_ms = generation_service.generate(payload.question, chunks)
    total_latency_ms = (perf_counter() - total_started) * 1000
    logger.info(
        "query_completed top_k=%s retrieved=%s retrieval_latency_ms=%.2f llm_latency_ms=%.2f total_latency_ms=%.2f",
        payload.top_k,
        len(chunks),
        retrieval_latency_ms,
        llm_latency_ms,
        total_latency_ms,
    )

    return QueryResponse(
        answer=answer,
        sources=[SourceChunk(**chunk) for chunk in chunks],
        retrieval_count=len(chunks),
        retrieval_latency_ms=retrieval_latency_ms,
        llm_latency_ms=llm_latency_ms,
        total_latency_ms=total_latency_ms,
    )
