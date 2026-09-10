from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Request
from services.file_service import save_file, validate_font, validate_image, list_files
from api.auth import get_current_user
from api.rate_limit import limiter

router = APIRouter(prefix="/api/upload", tags=["upload"])


@router.post("/font")
@limiter.limit("20/minute")
async def upload_font(request: Request, file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    try:
        content = await file.read()
        validate_font(file.filename or "font.ttf", content)
        url = save_file(content, file.filename or "font.ttf", "font")
        return {"url": url, "name": file.filename, "ok": True}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/asset")
@limiter.limit("20/minute")
async def upload_asset(request: Request, file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    try:
        content = await file.read()
        validate_image(file.filename or "image.png", content)
        url = save_file(content, file.filename or "image.png", "image")
        return {"url": url, "name": file.filename, "ok": True}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/fonts")
def list_fonts(user: dict = Depends(get_current_user)):
    return list_files("font")


@router.get("/assets")
def list_assets(user: dict = Depends(get_current_user)):
    return list_files("image")