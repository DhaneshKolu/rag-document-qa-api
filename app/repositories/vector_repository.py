from typing import Dict, List, Sequence

from app.db.pgvector import to_pgvector_literal


class VectorRepository:
    def __init__(self, conn):
        self.conn = conn

    def vector_search(self, query_embedding: Sequence[float], top_k: int = 10) -> List[Dict]:
        vector_literal = to_pgvector_literal(query_embedding)

        with self.conn.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    id,
                    content,
                    metadata,
                    1 - (embedding <=> %s::vector) AS score,
                    embedding <=> %s::vector AS distance
                FROM documents
                ORDER BY embedding <=> %s::vector
                LIMIT %s;
                """,
                (vector_literal, vector_literal, vector_literal, top_k),
            )
            rows = cursor.fetchall()

        return [
            {
                "id": row[0],
                "content": row[1],
                "metadata": row[2],
                "score": float(row[3]),
                "distance": float(row[4]),
            }
            for row in rows
        ]

    def bm25_search(self, query: str, top_k: int = 10) -> List[Dict]:
        with self.conn.cursor() as cursor:
            cursor.execute(
                """
                SELECT
                    id,
                    content,
                    metadata,
                    ts_rank_cd(tsv, plainto_tsquery('english', %s)) AS score
                FROM documents
                WHERE tsv @@ plainto_tsquery('english', %s)
                ORDER BY score DESC
                LIMIT %s;
                """,
                (query, query, top_k),
            )
            rows = cursor.fetchall()

        return [
            {
                "id": row[0],
                "content": row[1],
                "metadata": row[2],
                "score": float(row[3]),
            }
            for row in rows
        ]
