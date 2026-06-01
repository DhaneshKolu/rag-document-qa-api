from db import get_connection


def _to_pgvector_literal(embedding):
    if embedding is None:
        raise ValueError("query_embedding cannot be None")
    return "[" + ",".join(str(x) for x in embedding) + "]"

def search_similar(query_embedding,k = 5):
    conn = get_connection()
    cur = conn.cursor()


    cur.execute("""
        SELECT content, metadata
        FROM documents
        ORDER BY embedding <-> %s::vector
        LIMIT %s
    """, (_to_pgvector_literal(query_embedding),k)
    )
    result = cur.fetchall()
   
    cur.close()
    conn.close()

    return result