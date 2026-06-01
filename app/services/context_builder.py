from app.core.config import get_settings
import json


settings = get_settings()


def build_context(chunks):
    """
    chunks: List[dict] with 'text' or 'content' and optional 'metadata'
    Each chunk is prefixed with a SOURCE header to help grounding and citation.
    """
    texts = []
    total_length = 0

    for chunk in chunks:
        text = chunk.get("text") or chunk.get("content")
        if not text:
            continue

        # Build a metadata header the LLM can read
        meta = chunk.get("metadata") or {}
        try:
            meta_str = json.dumps(meta, ensure_ascii=False)
        except Exception:
            meta_str = str(meta)

        header = f"SOURCE: {meta_str}\n\n"

        combined = header + text

        if total_length + len(combined) > settings.max_context_chars:
            break

        texts.append(combined)
        total_length += len(combined)

    return "\n\n---\n\n".join(texts)