from time import perf_counter

from app.core.exceptions import LLMServiceError
from app.core.logging import get_logger
from app.services.context_service import ContextService
from app.services.llm_service import generate_answer
from app.services.prompt_builder import prompt_builder


logger = get_logger(__name__)


class GenerationService:
    def __init__(self, context_service: ContextService):
        self.context_service = context_service

    def generate(self, question: str, chunks: list[dict]) -> tuple[str, float]:
        context = self.context_service.build(chunks)
        prompt = prompt_builder(context, question)

        started = perf_counter()
        try:
            answer = generate_answer(prompt)
        except Exception as exc:
            raise LLMServiceError(f"Failed to generate answer: {exc}") from exc
        latency_ms = (perf_counter() - started) * 1000
        logger.info("llm_generation_completed latency_ms=%.2f", latency_ms)
        return answer, latency_ms
