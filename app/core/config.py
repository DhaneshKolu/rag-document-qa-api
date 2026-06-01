from functools import lru_cache

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    project_name: str = Field(default="RAG Document Q&A API", validation_alias=AliasChoices("PROJECT_NAME"))
    environment: str = Field(default="development", validation_alias=AliasChoices("ENVIRONMENT", "APP_ENV", "ENV"))
    log_level: str = Field(default="INFO", validation_alias=AliasChoices("LOG_LEVEL"))

    api_host: str = Field(default="0.0.0.0", validation_alias=AliasChoices("API_HOST"))
    api_port: int = Field(default=8000, validation_alias=AliasChoices("API_PORT", "PORT"))

    llm_api_key: str | None = Field(
        default=None,
        validation_alias=AliasChoices("GROQ_API_KEY", "OPENAI_API_KEY", "LLM_API_KEY"),
    )
    llm_model_name: str = Field(default="llama-3.1-8b-instant", validation_alias=AliasChoices("LLM_MODEL_NAME"))
    llm_temperature: float = Field(default=0.2, validation_alias=AliasChoices("LLM_TEMPERATURE"))
    llm_retries: int = Field(default=5, validation_alias=AliasChoices("LLM_RETRIES"))

    database_url: str | None = Field(default=None, validation_alias=AliasChoices("DATABASE_URL", "DB_URL"))
    database_name: str | None = Field(default=None, validation_alias=AliasChoices("DATABASE_NAME", "DB_NAME"))
    database_user: str | None = Field(default=None, validation_alias=AliasChoices("DATABASE_USER", "DB_USER"))
    database_password: str | None = Field(default=None, validation_alias=AliasChoices("DATABASE_PASSWORD", "DB_PASSWORD"))
    database_host: str | None = Field(default=None, validation_alias=AliasChoices("DATABASE_HOST", "DB_HOST"))
    database_port: int = Field(default=5432, validation_alias=AliasChoices("DATABASE_PORT", "DB_PORT"))
    database_connect_timeout: int = Field(
        default=5,
        validation_alias=AliasChoices("DATABASE_CONNECT_TIMEOUT", "DB_CONNECT_TIMEOUT"),
    )
    database_max_retries: int = Field(default=8, validation_alias=AliasChoices("DATABASE_MAX_RETRIES"))
    database_retry_delay_seconds: float = Field(
        default=2.0,
        validation_alias=AliasChoices("DATABASE_RETRY_DELAY_SECONDS"),
    )

    embedding_model: str = Field(default="all-MiniLM-L6-v2", validation_alias=AliasChoices("EMBEDDING_MODEL"))
    preload_embedding_model: bool = Field(
        default=False,
        validation_alias=AliasChoices("PRELOAD_EMBEDDING_MODEL"),
    )
    max_context_chars: int = Field(default=12000, validation_alias=AliasChoices("MAX_CONTEXT_CHARS"))
    chunk_target_tokens: int = Field(default=400, validation_alias=AliasChoices("CHUNK_TARGET_TOKENS"))
    chunk_overlap_ratio: float = Field(default=0.15, validation_alias=AliasChoices("CHUNK_OVERLAP_RATIO"))

    retrieval_top_k: int = Field(default=10, validation_alias=AliasChoices("RETRIEVAL_TOP_K"))
    retrieval_fetch_k: int = Field(default=20, validation_alias=AliasChoices("RETRIEVAL_FETCH_K"))
    reranker_enabled: bool = Field(default=True, validation_alias=AliasChoices("RERANKER_ENABLED"))
    rrf_k: int = Field(default=60, validation_alias=AliasChoices("RRF_K"))
    request_timeout_seconds: int = Field(default=60, validation_alias=AliasChoices("REQUEST_TIMEOUT_SECONDS"))

    cors_allow_origins: str = Field(
        default="http://localhost:4173,http://localhost:5173,http://127.0.0.1:4173,http://127.0.0.1:5173",
        validation_alias=AliasChoices("CORS_ALLOW_ORIGINS"),
    )

    temp_upload_dir: str = Field(default="tmp_uploads", validation_alias=AliasChoices("TEMP_UPLOAD_DIR"))
    auto_initialize_database: bool = Field(
        default=True,
        validation_alias=AliasChoices("AUTO_INITIALIZE_DATABASE"),
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def postgres_dsn(self) -> str:
        if self.database_url:
            return self.database_url

        missing = [
            name
            for name, value in {
                "DATABASE_NAME": self.database_name,
                "DATABASE_USER": self.database_user,
                "DATABASE_PASSWORD": self.database_password,
                "DATABASE_HOST": self.database_host,
                "DATABASE_PORT": self.database_port,
            }.items()
            if not value
        ]
        if missing:
            raise ValueError("Missing required database settings in environment: " + ", ".join(missing))

        return (
            f"dbname={self.database_name} user={self.database_user} password={self.database_password} "
            f"host={self.database_host} port={self.database_port} connect_timeout={self.database_connect_timeout}"
        )

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_allow_origins.split(",") if origin.strip()]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
