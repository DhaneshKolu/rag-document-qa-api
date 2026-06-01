from functools import lru_cache
from time import sleep

from time import sleep
from typing import TYPE_CHECKING

from app.core.config import get_settings

if TYPE_CHECKING:
    from groq import Groq
from app.core.exceptions import LLMServiceError
from app.core.logging import get_logger


logger = get_logger(__name__)


@lru_cache(maxsize=4)
def _get_client(api_key: str) -> "Groq":
    # Import lazily to avoid requiring the Groq package at import-time
    from groq import Groq

    return Groq(api_key=api_key)


def generate_answer(prompt: str) -> str:
    settings = get_settings()
    api_key = settings.llm_api_key
    if not api_key:
        raise LLMServiceError(
            "LLM API key is not set. Configure GROQ_API_KEY, OPENAI_API_KEY, or LLM_API_KEY before running queries."
        )

    llm_client = _get_client(api_key)
    last_error: Exception | None = None

    for attempt in range(1, settings.llm_retries + 1):
        try:
            response = llm_client.chat.completions.create(
                model=settings.llm_model_name,
                messages=[{"role": "user", "content": prompt}],
                temperature=settings.llm_temperature,
            )
            message = response.choices[0].message.content
            if not message:
                raise LLMServiceError("LLM returned an empty response.")
            return message
        except Exception as exc:
            last_error = exc
            if attempt >= settings.llm_retries:
                logger.exception(
                    "llm_generation_failed model=%s attempts=%s",
                    settings.llm_model_name,
                    settings.llm_retries,
                )
                raise LLMServiceError(f"LLM API failed: {exc}") from exc

            backoff_seconds = min(2 ** (attempt - 1), 10)
            logger.warning(
                "llm_generation_retry model=%s attempt=%s/%s backoff_seconds=%s",
                settings.llm_model_name,
                attempt,
                settings.llm_retries,
                backoff_seconds,
            )
            sleep(backoff_seconds)

    raise LLMServiceError(f"LLM API failed: {last_error}") from last_error