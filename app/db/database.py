from collections.abc import Generator
import time

import psycopg2
from psycopg2 import OperationalError

from app.core.config import get_settings
from app.core.exceptions import DatabaseError
from app.core.logging import get_logger


logger = get_logger(__name__)


def get_connection():
    settings = get_settings()
    last_error: OperationalError | None = None

    for attempt in range(1, settings.database_max_retries + 1):
        try:
            return psycopg2.connect(settings.postgres_dsn)
        except OperationalError as exc:
            last_error = exc
            if attempt >= settings.database_max_retries:
                break

            backoff_seconds = min(
                settings.database_retry_delay_seconds * (2 ** (attempt - 1)),
                10.0,
            )
            logger.warning(
                "database_connection_retry attempt=%s/%s backoff_seconds=%.2f",
                attempt,
                settings.database_max_retries,
                backoff_seconds,
            )
            time.sleep(backoff_seconds)

    raise DatabaseError(
        "Unable to connect to PostgreSQL. Check database settings, network reachability, and server availability."
    ) from last_error


def connection_dependency() -> Generator:
    conn = None
    try:
        conn = get_connection()
        yield conn
    finally:
        if conn is not None:
            conn.close()
