from app.services.context_builder import build_context


class ContextService:
    def build(self, chunks: list[dict]) -> str:
        return build_context(chunks)
