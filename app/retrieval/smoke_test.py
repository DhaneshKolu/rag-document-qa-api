import os
import sys

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from app.db import get_connection
from app.embedding.embedder import Embedder
from app.retrieval.bm25 import bm25_search
from app.retrieval.hybrid import hybrid_search
from app.retrieval.vector import vector_search

QUERIES = [
    "PostgreSQL extension vector similarity search",
    "numerical representations of text semantic search",
    "What does RAG stand for?",
    "invoice INV-8492",
]


def main() -> None:
    conn = get_connection()
    embedder = Embedder()
    try:
        for query in QUERIES:
            embedding = embedder.embed_text(query)
            bm25_results = bm25_search(conn, query, top_k=3)
            vector_results = vector_search(conn, embedding, top_k=3)
            hybrid_results = hybrid_search(
                conn,
                query,
                embedding,
                top_k=3,
                fetch_k=8,
                debug=False,
            )

            print("\n" + "=" * 90)
            print("QUERY:", query)
            print(
                f"BM25 hits={len(bm25_results)} | VECTOR hits={len(vector_results)} | HYBRID hits={len(hybrid_results)}"
            )

            if bm25_results:
                print("BM25 top:", round(bm25_results[0]["score"], 5), "|", bm25_results[0]["content"][:100])
            else:
                print("BM25 top: none")

            if vector_results:
                print("VECTOR top:", round(vector_results[0]["score"], 5), "|", vector_results[0]["content"][:100])
            else:
                print("VECTOR top: none")

            if hybrid_results:
                print("HYBRID top:", round(hybrid_results[0]["hybrid_score"], 5), "|", hybrid_results[0]["content"][:100])
            else:
                print("HYBRID top: none")

            union_ids = {row["id"] for row in bm25_results} | {row["id"] for row in vector_results}
            hybrid_ids = [row["id"] for row in hybrid_results]
            print("HYBRID ids in (BM25 ∪ VECTOR):", all(doc_id in union_ids for doc_id in hybrid_ids))
    finally:
        conn.close()


if __name__ == "__main__":
    main()
