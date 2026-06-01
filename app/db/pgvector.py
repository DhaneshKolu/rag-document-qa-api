from typing import Sequence


def to_pgvector_literal(embedding: Sequence[float] | None) -> str:
    if embedding is None:
        raise ValueError("embedding cannot be None")
    return "[" + ",".join(str(x) for x in embedding) + "]"
