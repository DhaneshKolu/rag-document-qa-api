from typing import Dict, List, Sequence

from .hybrid import hybrid_search


def _to_pgvector_literal(embedding):
    if embedding is None:
        raise ValueError("query embedding cannot be None")
    return "[" + ",".join(str(x) for x in embedding) + "]"


class Retriever:
    def __init__(self, conn, embedder):
        self.conn = conn
        self.embedder = embedder

    def similarity_search_with_score(
        self,
        query: str,
        k: int = 10,
        min_score: float = 0.75,
    ) -> List[Dict]:
        """Retrieve the top-k most relevant chunks for a query."""

        query_vector = self.embedder.embed_text(query)
        vector_literal = _to_pgvector_literal(query_vector)

        with self.conn.cursor() as cursor:
            cursor.execute(
                """
                SELECT content,metadata,embedding <=> %s::vector AS distance
                FROM documents
                ORDER BY embedding <=> %s::vector
                LIMIT %s;
                """,
                (vector_literal, vector_literal, k),
            )
            results = cursor.fetchall()

        results_with_score = [
            {
                "content": row[0],
                "metadata": row[1],
                "distance": float(row[2]),
                "score": max(0.0, 1.0 - float(row[2])),
            }
            for row in results
        ]

        return results_with_score

    def retrieve(self, query: str, k: int = 10, min_score: float = 0.75) -> List[Dict]:
        query_vector = self.embedder.embed_text(query)
        return hybrid_search(
            conn=self.conn,
            query=query,
            query_embedding=query_vector,
            top_k=k,
            fetch_k=max(k * 2, 10),
            debug=True,
        )

    def build_context(
        self,
        chunks: Sequence[Dict],
        max_chunks: int | None = None,
        separator: str = "\n\n",
    ) -> str:
        """
        Build a single context string from retrieved chunks for downstream LLM prompts.
        """
        selected = chunks if max_chunks is None else chunks[:max_chunks]
        return separator.join(item["content"] for item in selected if item.get("content"))


# Backward compatibility for existing imports/usages.
Retriver = Retriever