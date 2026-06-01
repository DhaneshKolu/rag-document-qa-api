from typing import Dict, List


def bm25_search(conn, query: str, top_k: int = 10) -> List[Dict]:
    with conn.cursor() as cur:
        cur.execute(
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
        rows = cur.fetchall()

    return [
        {
            "id": row[0],
            "content": row[1],
            "metadata": row[2],
            "score": float(row[3]),
        }
        for row in rows
    ]
