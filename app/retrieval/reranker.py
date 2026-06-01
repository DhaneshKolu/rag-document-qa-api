import re
from typing import Dict, Iterable, List

RRF_K = 60


def reciprocal_rank_fusion(rank: int) -> float:
    return 1.0 / (RRF_K + rank)


def choose_retrieval_weights(query: str) -> tuple[float, float]:
    # IDs, error codes, and queries with many symbols usually benefit from lexical match.
    if re.search(r"\d", query) or re.search(r"[A-Z]{2,}[_-][A-Z0-9_-]+", query):
        return 0.7, 0.3
    return 0.4, 0.6


def fuse_ranked_results(
    bm25_results: Iterable[Dict],
    vector_results: Iterable[Dict],
    bm25_weight: float,
    vector_weight: float,
) -> List[Dict]:
    scores: Dict[int, float] = {}
    docs: Dict[int, Dict] = {}

    for rank, doc in enumerate(bm25_results, start=1):
        doc_id = int(doc["id"])
        docs[doc_id] = {**doc}
        scores[doc_id] = scores.get(doc_id, 0.0) + bm25_weight * reciprocal_rank_fusion(rank)

    for rank, doc in enumerate(vector_results, start=1):
        doc_id = int(doc["id"])
        current = docs.get(doc_id, {})
        merged = {**current, **doc}
        docs[doc_id] = merged
        scores[doc_id] = scores.get(doc_id, 0.0) + vector_weight * reciprocal_rank_fusion(rank)

    fused = []
    for doc_id, score in scores.items():
        row = {**docs[doc_id], "hybrid_score": score}
        fused.append(row)

    fused.sort(key=lambda item: item["hybrid_score"], reverse=True)
    return fused


def dedupe_by_content(results: Iterable[Dict]) -> List[Dict]:
    seen = set()
    unique = []
    for item in results:
        content = item.get("content")
        if content in seen:
            continue
        seen.add(content)
        unique.append(item)
    return unique
