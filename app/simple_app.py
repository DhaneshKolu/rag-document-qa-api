from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.api.routes.health import router as health_router

settings = get_settings()

app = FastAPI(title=f"{settings.project_name} (lite)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # permissive for local dev preview
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)

@app.get("/favicon.ico")
def favicon():
    return {"ok": True}
