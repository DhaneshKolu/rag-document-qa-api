from db import get_connection
from psycopg2.extras import Json, execute_values


def _to_pgvector_literal(embedding):
    if embedding is None:
        raise ValueError("embedding cannot be None")
    return "[" + ",".join(str(x) for x in embedding) + "]"

def insert_chunks(rows):
    """
    rows = [
        {
            "content": "...",
            "embedding": [...],  # length = 384
            "metadata": {...}
        }
    ]
    """
    conn = get_connection()
    cur = conn.cursor()
    
    query = """
    INSERT INTO documents (content, embedding, metadata, tsv)
    VALUES %s
    """
    values = [
        (
            r["content"],
            _to_pgvector_literal(r["embedding"]),
            Json(r.get("metadata", {})),
            r["content"],
        )
        for r in rows
    ]
    execute_values(
        cur,
        query,
        values,
        template="(%s, %s::vector, %s::jsonb, to_tsvector('english', %s))",
    )

    conn.commit()
    cur.close()
    conn.close()