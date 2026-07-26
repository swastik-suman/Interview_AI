from fastapi import APIRouter, UploadFile, File, HTTPException, Request

from app.limiter import limiter
from app.services.resume_service import extract_text_from_pdf

router = APIRouter(prefix="/api/resume", tags=["resume"])

MAX_RESUME_BYTES = 5 * 1024 * 1024  # 5 MB — plenty for a resume PDF


@router.post("/upload")
@limiter.limit("10/minute")
async def upload_resume(request: Request, file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF resumes are supported right now")

    file_bytes = await file.read()
    if len(file_bytes) > MAX_RESUME_BYTES:
        raise HTTPException(413, "File too large — 5MB max")
    text = extract_text_from_pdf(file_bytes)
    if not text:
        raise HTTPException(422, "Couldn't extract text — is this a scanned/image-only PDF?")

    return {"resume_text": text}
