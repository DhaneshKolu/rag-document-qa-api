from typing import Dict, List, Sequence

from .bm25 import bm25_search
from .reranker import choose_retrieval_weights, dedupe_by_content, fuse_ranked_results
from .vector import vector_search


def hybrid_search(
    conn,
    query: str,
    query_embedding: Sequence[float],
    top_k: int = 10,
    fetch_k: int = 10,
    debug: bool = True,
) -> List[Dict]:
    bm25_results = bm25_search(conn=conn, query=query, top_k=fetch_k)
    vector_results = vector_search(conn=conn, query_embedding=query_embedding, top_k=fetch_k)

    bm25_weight, vector_weight = choose_retrieval_weights(query)

    fused = fuse_ranked_results(
        bm25_results=bm25_results,
        vector_results=vector_results,
        bm25_weight=bm25_weight,
        vector_weight=vector_weight,
    )

    unique = dedupe_by_content(fused)

    if debug:
        print(f"\nQUERY: {query}")
        print("\nBM25 RESULTS")
        for result in bm25_results[:5]:
            print(result["content"][:100])

        print("\nVECTOR RESULTS")
        for result in vector_results[:5]:
            print(result["content"][:100])

    return unique[:top_k]
