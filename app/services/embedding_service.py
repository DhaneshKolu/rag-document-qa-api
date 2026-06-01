from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.embedding.embedder import Embedder


class EmbeddingService:
    def __init__(self, embedder: "Embedder"):
        self.embedder = embedder

    def embed_text(self, text: str):
        return self.embedder.embed_text(text)
