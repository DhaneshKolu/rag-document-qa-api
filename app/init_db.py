from app.db import get_connection


def initialize_database(conn=None) -> None:
    should_close = conn is None
    if conn is None:
        conn = get_connection()

    cur = conn.cursor()
    try:
        # Creates required extension/table/index for local RAG retrieval.
        cur.execute("CREATE EXTENSION IF NOT EXISTS vector;")
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS documents (
                id BIGSERIAL PRIMARY KEY,
                content TEXT NOT NULL,
                embedding vector(384) NOT NULL,
                tsv tsvector,
                metadata JSONB DEFAULT '{}'::jsonb,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );
            """
        )
        # Backfill columns for older schemas where documents already existed.
        cur.execute(
            """
            ALTER TABLE documents
            ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;
            """
        )
        cur.execute(
            """
            ALTER TABLE documents
            ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
            """
        )
        cur.execute(
            """
            ALTER TABLE documents
            ADD COLUMN IF NOT EXISTS tsv tsvector;
            """
        )
        cur.execute(
            """
            UPDATE documents
            SET tsv = to_tsvector('english', content)
            WHERE tsv IS NULL;
            """
        )
        cur.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_documents_tsv
            ON documents
            USING GIN(tsv);
            """
        )
        # ivfflat ANN indexing is disabled for now so retrieval stays exact.

        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        cur.close()
        if should_close:
            conn.close()


def init_db() -> None:
    initialize_database()


if __name__ == "__main__":
    initialize_database()
    print("Database initialized successfully.")
