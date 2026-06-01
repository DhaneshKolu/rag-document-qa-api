from pydantic import BaseModel, Field


class SourceChunk(BaseModel):
    content: str
    metadata: dict = Field(default_factory=dict)
    score: float | None = None
    hybrid_score: float | None = None


class QueryResponse(BaseModel):
    answer: str
    sources: list[SourceChunk] = Field(default_factory=list)
    retrieval_count: int
    retrieval_latency_ms: float
    llm_latency_ms: float
    total_latency_ms: float


class UploadResponse(BaseModel):
    status: str
    task_id: str
    filename: str


class HealthResponse(BaseModel):
    status: str
    database: str
    checks: dict[str, str] = Field(default_factory=dict)


class RetrievalDebugItem(BaseModel):
    content: str
    metadata: dict = Field(default_factory=dict)
    score: float | None = None
    distance: float | None = None
    hybrid_score: float | None = None


class RetrievalDebugResponse(BaseModel):
    question: str
    top_k: int
    retrieval_latency_ms: float
    chunks: list[RetrievalDebugItem] = Field(default_factory=list)
