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

TEST_QUERIES = [
    "pgvector hnsw",
    "invoice INV-8492",
    "how to reduce API latency",
    "CUDA out of memory",
]


def _print_results(title, results):
    print(f"\n{title}")
    if not results:
        print("  (no hits)")
        return

    for idx, row in enumerate(results, start=1):
        score = row.get("hybrid_score", row.get("score", 0.0))
        preview = row.get("content", "")[:100].replace("\n", " ")
        print(f"  {idx}. score={score:.4f} | {preview}")


def run_evaluation(top_k: int = 5):
    conn = get_connection()
    embedder = Embedder()
    try:
        for query in TEST_QUERIES:
            print("\n" + "=" * 80)
            print(f"QUERY: {query}")
            query_embedding = embedder.embed_text(query)

            bm25_results = bm25_search(conn, query, top_k=top_k)
            vector_results = vector_search(conn, query_embedding, top_k=top_k)
            hybrid_results = hybrid_search(
                conn,
                query,
                query_embedding,
                top_k=top_k,
                fetch_k=max(10, top_k * 2),
                debug=False,
            )

            _print_results("BM25", bm25_results)
            _print_results("VECTOR", vector_results)
            _print_results("HYBRID", hybrid_results)
    finally:
        conn.close()


if __name__ == "__main__":
    run_evaluation(top_k=5)
