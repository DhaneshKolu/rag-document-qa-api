from fastapi import APIRouter

from app.db import get_connection
from app.models.response_models import HealthResponse

router = APIRouter(tags=["health"])


def _database_is_available() -> bool:
    conn = None
    try:
        conn = get_connection()
        with conn.cursor() as cursor:
            cursor.execute("SELECT 1;")
            cursor.fetchone()
        return True
    except Exception:
        return False
    finally:
        if conn is not None:
            conn.close()


def _build_health_response(check_database: bool) -> HealthResponse:
    database_status = "not_checked"
    checks = {"app": "up"}

    if check_database:
        database_status = "up" if _database_is_available() else "down"
        checks["database"] = database_status
        status = "ok" if database_status == "up" else "degraded"
    else:
        checks["database"] = "skipped"
        status = "ok"

    return HealthResponse(status=status, database=database_status, checks=checks)


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    return _build_health_response(check_database=True)


@router.get("/health/live", response_model=HealthResponse)
def liveness_check() -> HealthResponse:
    return _build_health_response(check_database=False)


@router.get("/health/ready", response_model=HealthResponse)
def readiness_check() -> HealthResponse:
    return _build_health_response(check_database=True)
