from typing import Dict, List

from psycopg2.extras import Json, execute_values

from app.db.pgvector import to_pgvector_literal


class DocumentRepository:
    def __init__(self, conn):
        self.conn = conn

    def insert_chunks(self, rows: List[Dict]) -> int:
        query = """
        INSERT INTO documents (content, embedding, metadata, tsv)
        VALUES %s
        """
        values = [
            (
                row["content"],
                to_pgvector_literal(row["embedding"]),
                Json(row.get("metadata", {})),
                row["content"],
            )
            for row in rows
        ]

        with self.conn.cursor() as cursor:
            execute_values(
                cursor,
                query,
                values,
                template="(%s, %s::vector, %s::jsonb, to_tsvector('english', %s))",
            )
        self.conn.commit()
        return len(rows)
