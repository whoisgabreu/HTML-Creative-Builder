from fastapi import APIRouter, UploadFile, File, HTTPException
from services.file_service import save_file, validate_font, validate_image, list_files

router = APIRouter(prefix="/api/upload", tags=["upload"])


@router.post("/font")
async def upload_font(file: UploadFile = File(...)):
    try:
        validate_font(file.filename or "font.ttf")
        content = await file.read()
        url = save_file(content, file.filename or "font.ttf", "font")
        return {"url": url, "name": file.filename, "ok": True}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/asset")
async def upload_asset(file: UploadFile = File(...)):
    try:
        validate_image(file.filename or "image.png")
        content = await file.read()
        url = save_file(content, file.filename or "image.png", "image")
        return {"url": url, "name": file.filename, "ok": True}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/fonts")
def list_fonts():
    return list_files("font")


@router.get("/assets")
def list_assets():
    return list_files("image")
