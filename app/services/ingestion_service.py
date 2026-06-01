import os
import tempfile
import uuid
from pathlib import Path

from fastapi import BackgroundTasks, UploadFile

from app.core.config import get_settings
from app.core.exceptions import EmptyDocumentError, InvalidPDFError
from app.core.logging import get_logger
from app.db import get_connection
from app.embedding.embedder import Embedder
from app.repositories.document_repository import DocumentRepository
from app.services.chunking_service import chunk_text
from app.services.cleaning_service import clean_text
from app.utils.pdf_parser import extract_text_from_pdf_path


logger = get_logger(__name__)


class IngestionService:
    def __init__(self):
        self.settings = get_settings()
        self.embedder = Embedder(model_name=self.settings.embedding_model)

    async def save_upload_to_temp(self, file: UploadFile) -> tuple[str, str]:
        if not file.filename or not file.filename.lower().endswith(".pdf"):
            raise InvalidPDFError("Only PDF uploads are supported.")

        Path(self.settings.temp_upload_dir).mkdir(parents=True, exist_ok=True)
        suffix = Path(file.filename).suffix or ".pdf"
        temp = tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix,
            dir=self.settings.temp_upload_dir,
        )
        try:
            contents = await file.read()
            temp.write(contents)
            return temp.name, file.filename
        finally:
            temp.close()

    def enqueue_ingestion(self, background_tasks: BackgroundTasks, pdf_path: str, filename: str) -> str:
        task_id = str(uuid.uuid4())
        background_tasks.add_task(self._run_ingestion_task, task_id, pdf_path, filename)
        return task_id

    def _run_ingestion_task(self, task_id: str, pdf_path: str, filename: str) -> None:
        logger.info("ingestion_started task_id=%s filename=%s", task_id, filename)
        conn = None
        try:
            text = extract_text_from_pdf_path(pdf_path)
            cleaned = clean_text(text)
            if not cleaned.strip():
                raise EmptyDocumentError("Uploaded PDF has no extractable text.")
            chunks = chunk_text(
                cleaned,
                target_tokens=self.settings.chunk_target_tokens,
                overlap_ratio=self.settings.chunk_overlap_ratio,
            )
            rows = [
                {
                    "content": chunk,
                    "embedding": self.embedder.embed_text(chunk),
                    "metadata": {
                        "source": filename,
                        "task_id": task_id,
                        "chunk_index": index,
                    },
                }
                for index, chunk in enumerate(chunks)
            ]

            conn = get_connection()
            repository = DocumentRepository(conn=conn)
            inserted = repository.insert_chunks(rows)

            logger.info(
                "ingestion_completed task_id=%s filename=%s chunks=%s inserted=%s",
                task_id,
                filename,
                len(chunks),
                inserted,
            )
        except Exception:
            logger.exception("ingestion_failed task_id=%s filename=%s", task_id, filename)
            raise
        finally:
            if conn is not None:
                conn.close()
            if os.path.exists(pdf_path):
                os.remove(pdf_path)
