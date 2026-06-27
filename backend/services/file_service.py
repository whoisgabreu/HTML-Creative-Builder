import os
import uuid
import shutil

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
FONTS_DIR = os.path.join(UPLOAD_DIR, "fonts")
IMAGES_DIR = os.path.join(UPLOAD_DIR, "images")

ALLOWED_FONTS = {".ttf", ".otf", ".woff", ".woff2"}
ALLOWED_IMAGES = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}


def ensure_dirs():
    os.makedirs(FONTS_DIR, exist_ok=True)
    os.makedirs(IMAGES_DIR, exist_ok=True)


def save_file(file_bytes: bytes, filename: str, category: str) -> str:
    ensure_dirs()
    ext = os.path.splitext(filename)[1].lower()
    unique_name = f"{uuid.uuid4()}{ext}"
    if category == "font":
        subdir = FONTS_DIR
    elif category == "image":
        subdir = IMAGES_DIR
    else:
        raise ValueError(f"Unknown category: {category}")
    filepath = os.path.join(subdir, unique_name)
    with open(filepath, "wb") as f:
        f.write(file_bytes)
    return f"/uploads/{category}s/{unique_name}"


def validate_font(filename: str):
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_FONTS:
        raise ValueError(f"Formato de fonte não suportado: {ext}. Use: {', '.join(ALLOWED_FONTS)}")


def validate_image(filename: str):
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_IMAGES:
        raise ValueError(f"Formato de imagem não suportado: {ext}. Use: {', '.join(ALLOWED_IMAGES)}")


def list_files(category: str) -> list[dict]:
    ensure_dirs()
    subdir = FONTS_DIR if category == "font" else IMAGES_DIR
    if not os.path.exists(subdir):
        return []
    files = []
    for fname in os.listdir(subdir):
        fpath = os.path.join(subdir, fname)
        if os.path.isfile(fpath):
            files.append({
                "name": fname,
                "url": f"/uploads/{category}s/{fname}",
                "size": os.path.getsize(fpath),
            })
    return files
