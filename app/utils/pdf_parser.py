import fitz

from app.core.exceptions import InvalidPDFError


def extract_text_from_pdf_path(pdf_path: str) -> str:
    try:
        document = fitz.open(pdf_path)
    except Exception as exc:
        raise InvalidPDFError(f"Invalid PDF file: {exc}") from exc

    text = ""
    for page in document:
        text += page.get_text()
    document.close()
    return text
