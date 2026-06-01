# RAG Document Q&A API

Production-oriented FastAPI backend for document ingestion, hybrid retrieval, and LLM answer generation using PostgreSQL, pgvector, and sentence-transformer embeddings.

## What changed for production

This repository now ships with a container-first deployment path:

- A multi-stage Dockerfile based on `python:3.11-slim`
- A `pgvector` PostgreSQL service with persistent storage
- A production-style `docker-compose.yml` with health checks and restart policies
- Env-driven configuration through `app/core/config.py`
- A startup lifecycle that can initialize the database schema and optionally preload the embedding model
- Structured request logging with per-request correlation IDs
- Consistent health endpoints for liveness and readiness

## Architecture

The backend remains modular and keeps the original RAG flow:

1. Upload PDF or query the API.
2. Text is cleaned and chunked.
3. Chunks are embedded with a cached sentence-transformer model.
4. Chunks are inserted into PostgreSQL with `pgvector` plus a `tsvector` column for hybrid retrieval.
5. Queries use hybrid retrieval, fuse BM25 and vector scores, and optionally pass context to the LLM.

The deployment pieces are intentionally thin wrappers around the existing architecture. The app container stays stateless. PostgreSQL owns persistence.

## Files Added or Updated

- [Dockerfile](Dockerfile)
- [docker-compose.yml](docker-compose.yml)
- [.dockerignore](.dockerignore)
- [.env.example](.env.example)
- [requirements.txt](requirements.txt)
- [app/core/config.py](app/core/config.py)
- [app/main.py](app/main.py)
- [app/db/database.py](app/db/database.py)
- [app/init_db.py](app/init_db.py)
- [app/api/routes/health.py](app/api/routes/health.py)
- [app/core/logging.py](app/core/logging.py)
- [app/core/exceptions.py](app/core/exceptions.py)
- [app/services/llm_service.py](app/services/llm_service.py)
- [app/services/context_builder.py](app/services/context_builder.py)
- [app/pipelines/rag_pipeline.py](app/pipelines/rag_pipeline.py)
- [app/embedding/model.py](app/embedding/model.py)

## Environment Variables

Use [.env.example](.env.example) as the starting point.

Required or strongly recommended variables:

- `DATABASE_URL`: preferred connection string for managed or local PostgreSQL.
- `GROQ_API_KEY`: or `OPENAI_API_KEY` / `LLM_API_KEY` if you want the same config field to work across providers.
- `EMBEDDING_MODEL`: sentence-transformer model name.
- `API_HOST`: bind host for the app container.
- `API_PORT`: bind port for the app container.

Operational knobs:

- `DATABASE_MAX_RETRIES`
- `DATABASE_RETRY_DELAY_SECONDS`
- `AUTO_INITIALIZE_DATABASE`
- `PRELOAD_EMBEDDING_MODEL`
- `LOG_LEVEL`

## Local Development

1. Create a virtual environment.
2. Install dependencies from `requirements.txt`.
3. Copy `.env.example` to `.env` and fill in your keys.
4. Run the app with Uvicorn from the repo root.

Example:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

If you want to bootstrap the schema manually:

```bash
python -m app.init_db
```

## Docker Deployment

Build and start the full stack:

```bash
docker compose up --build
```

What happens:

- PostgreSQL starts from the `pgvector` image.
- `docker/postgres/initdb/01-init.sql` creates the `vector` extension on first database bootstrap.
- The API container starts only after Postgres is healthy.
- The API container uses the service name `db` inside `DATABASE_URL`, not `localhost`.
- The app startup lifecycle can also initialize the schema defensively.

## Health Checks

- `GET /health` returns readiness-style status and checks the database.
- `GET /health/live` is a lightweight liveness probe.
- `GET /health/ready` is the readiness probe used by the compose healthcheck.

Docker Compose also defines:

- A PostgreSQL healthcheck using `pg_isready`
- An API healthcheck that calls `/health/live`

## How Persistence Works

Only PostgreSQL is persistent.

- The `postgres_data` named volume stores the database files.
- The API container is disposable and can be replaced at any time.
- Temporary upload files remain local to the app container and are cleaned up after ingestion.

This is the right split for a production RAG backend: the app stays stateless, and the database owns durability.

## How Containers Communicate

Inside Compose, the API reaches PostgreSQL through the service name `db`.

That means the database URL looks like:

```text
postgresql://USER:PASSWORD@db:5432/DBNAME
```

Do not use `localhost` inside containers for service-to-service traffic. `localhost` only means “this container.”

## Production Notes

- Set `AUTO_INITIALIZE_DATABASE=true` only if the app role can create extensions and tables.
- For managed Postgres, you may prefer to run schema creation once through a deployment job or migration step.
- Leave the backend stateless. Do not mount application data unless you explicitly need it.
- Keep one API worker at first if the embedding model is memory-heavy. Horizontal scaling is usually a better next step.

## Deployment Targets

The stack is compatible with:

- Render
- Railway
- AWS ECS / Fargate
- GCP Cloud Run / GKE

For managed platforms, the usual pattern is:

1. Deploy the API container.
2. Attach a managed PostgreSQL instance with `pgvector` enabled.
3. Set `DATABASE_URL` to the managed database.
4. Keep the backend stateless.

## Troubleshooting

If startup is slow:

- The embedding model may be downloading on first boot.
- Set `PRELOAD_EMBEDDING_MODEL=false` to speed boot if you do not want warmup.

If the API cannot reach PostgreSQL:

- Verify `DATABASE_URL`.
- Confirm the database container is healthy.
- Confirm the app is using the `db` service name inside Compose.

If ingestion fails on PDFs:

- Check file type and content extraction.
- Confirm `tmp_uploads` is writable if you are mounting it externally.

If the LLM is unavailable:

- Confirm the API key environment variable is present.
- Check provider quotas, rate limits, and network access.

## Scaling Later

The current deployment is optimized for a single API service plus a separate database.

Scaling up later usually means:

- Running more API replicas behind a load balancer
- Moving model caches to a shared volume or pre-baked image layer
- Using managed PostgreSQL with proper connection pooling
- Introducing a background queue for ingestion if uploads become heavy
- Adding formal migrations once schema changes become frequent

The important constraint is to keep the API stateless. That makes horizontal scaling straightforward.

## Tradeoffs

- The app still initializes schema on startup by default. That is convenient and restart-safe, but not a full migration system.
- Each API replica may load its own embedding model in memory. That is simple and safe, but memory-heavy.
- Using the service container for temporary uploads keeps ingestion easy, but a queue-based worker model would be better at very high volume.

For the current project size, this is a pragmatic production step without rewriting the architecture.