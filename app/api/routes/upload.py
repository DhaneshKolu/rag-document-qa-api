from fastapi import APIRouter, BackgroundTasks, Depends, UploadFile

from app.api.dependencies import get_ingestion_service
from app.models.response_models import UploadResponse
from app.services.ingestion_service import IngestionService

router = APIRouter(tags=["ingestion"])


@router.post("/upload", response_model=UploadResponse)
async def upload_pdf(
    file: UploadFile,
    background_tasks: BackgroundTasks,
    ingestion_service: IngestionService = Depends(get_ingestion_service),
) -> UploadResponse:
    temp_path, filename = await ingestion_service.save_upload_to_temp(file)
    task_id = ingestion_service.enqueue_ingestion(background_tasks, temp_path, filename)
    return UploadResponse(status="accepted", task_id=task_id, filename=filename)
