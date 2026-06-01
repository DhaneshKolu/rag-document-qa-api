from typing import Dict, List, Sequence


def _to_pgvector_literal(embedding: Sequence[float]) -> str:
    if embedding is None:
        raise ValueError("query_embedding cannot be None")
    return "[" + ",".join(str(x) for x in embedding) + "]"


def vector_search(conn, query_embedding: Sequence[float], top_k: int = 10) -> List[Dict]:
    vector_literal = _to_pgvector_literal(query_embedding)

    with conn.cursor() as cur:
        cur.execute(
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
        rows = cur.fetchall()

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
