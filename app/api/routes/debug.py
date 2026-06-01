from fastapi import APIRouter, Depends, Query

from app.api.dependencies import get_retrieval_service
from app.models.response_models import RetrievalDebugItem, RetrievalDebugResponse
from app.services.retrieval_service import RetrievalService

router = APIRouter(prefix="/debug", tags=["debug"])


@router.get("/retrieval", response_model=RetrievalDebugResponse)
def debug_retrieval(
    question: str = Query(min_length=1, max_length=4000),
    top_k: int = Query(default=10, ge=1, le=50),
    retrieval_service: RetrievalService = Depends(get_retrieval_service),
) -> RetrievalDebugResponse:
    chunks, retrieval_latency_ms = retrieval_service.retrieve(
        question=question,
        top_k=top_k,
    )

    return RetrievalDebugResponse(
        question=question,
        top_k=top_k,
        retrieval_latency_ms=retrieval_latency_ms,
        chunks=[RetrievalDebugItem(**chunk) for chunk in chunks],
    )
