import os
import uuid
import shutil

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
FONTS_DIR = os.path.join(UPLOAD_DIR, "fonts")
IMAGES_DIR = os.path.join(UPLOAD_DIR, "images")

ALLOWED_FONTS = {".ttf", ".otf", ".woff", ".woff2"}
ALLOWED_IMAGES = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB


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


def validate_font(filename: str, content: bytes | None = None):
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_FONTS:
        raise ValueError(f"Formato de fonte não suportado: {ext}. Use: {', '.join(ALLOWED_FONTS)}")
    if content is not None:
        if len(content) > MAX_FILE_SIZE:
            raise ValueError(f"Arquivo muito grande (máx {MAX_FILE_SIZE // (1024 * 1024)} MB)")
        if b"<svg" in content[:256].lower() or content[:4] == b"<?x":
            raise ValueError("Conteúdo inválido para fonte")
        signatures = {
            "ttf": b"\x00\x01\x00\x00",
            "otf": b"OTTO",
            "woff": b"wOFF",
            "woff2": b"wOF2",
        }
        expected = signatures.get(ext.lstrip("."))
        if expected and not content.startswith(expected):
            raise ValueError("Conteúdo não corresponde à extensão do arquivo")


def validate_image(filename: str, content: bytes | None = None):
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_IMAGES:
        raise ValueError(f"Formato de imagem não suportado: {ext}. Use: {', '.join(ALLOWED_IMAGES)}")
    if content is not None:
        if len(content) > MAX_FILE_SIZE:
            raise ValueError(f"Arquivo muito grande (máx {MAX_FILE_SIZE // (1024 * 1024)} MB)")
        signatures = {
            "png": b"\x89PNG",
            "jpg": b"\xff\xd8\xff",
            "jpeg": b"\xff\xd8\xff",
            "webp": b"RIFF",
            "gif": b"GIF8",
        }
        expected = signatures.get(ext.lstrip("."))
        if expected and not content.startswith(expected):
            raise ValueError("Conteúdo não corresponde à extensão do arquivo")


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