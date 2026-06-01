from sentence_transformers import SentenceTransformer
import psycopg2
from psycopg2.extras import Json

from services.chunking_service import chunk_text

model = SentenceTransformer("all-MiniLM-L6-v2")

source_name = "sample_source.txt"
text = (
    "pgvector is a PostgreSQL extension used for vector similarity search. "
    "Embeddings are numerical representations of text used in semantic search. "
    "RAG stands for Retrieval Augmented Generation and combines retrieval with LLMs."
)

chunks = chunk_text(text)

conn = psycopg2.connect(
    dbname="rag_db",
    user="postgres",
    password="postgres",
    host="localhost",
    port=5434
)

cur = conn.cursor()

for chunk_id, chunk in enumerate(chunks):
    metadata = {
        "source": source_name,
        "chunk_id": chunk_id,
    }
    embedding = model.encode(chunk).tolist()
    cur.execute(
        """
        INSERT INTO documents (content, embedding, metadata, tsv)
        VALUES (%s, %s, %s, to_tsvector('english', %s))
        """,
        (chunk, embedding, Json(metadata), chunk)
    )

conn.commit()
cur.close()
conn.close()

print("✅ Data inserted successfully!")