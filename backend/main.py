import sys
import os
import json
import hashlib
import asyncio
import logging
import secrets
import time
import hmac
import urllib.parse

sys.path.insert(0, os.path.dirname(__file__))

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from fastapi import FastAPI, Request, Depends, HTTPException
from fastapi.responses import StreamingResponse, HTMLResponse, Response, RedirectResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from starlette.datastructures import URL
from slowapi import _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from api.rate_limit import limiter

from api.routes import router as projects_router
from api.upload import router as upload_router
from api.templates import router as templates_router
from api.components import router as components_router
from api.auth import router as auth_router
from api.auth import get_current_user
from api.admin import router as admin_router
from api.settings import router as settings_router
from exporters.html_exporter import generate_html
from services.rag_service import get_rag_service
from services.screenshot_service import get_screenshot_service
from services.auth_service import get_auth_service
from services import user_service
from database import init_db, get_connection
from mcp.new_server import component_mcp_server as mcp_server

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="HTML Creative Builder API",
    description="API para criação e exportação de criativos HTML + MCP Server",
    version="2.2.0",
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_logging(request: Request, call_next):
    request_id = hashlib.sha256(secrets.token_bytes(16)).hexdigest()[:12]
    start = time.perf_counter()
    response = await call_next(request)
    duration_ms = round((time.perf_counter() - start) * 1000, 1)
    logger.info(
        "req_id=%s method=%s path=%s status=%d duration_ms=%s",
        request_id,
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
    )
    response.headers["X-Request-Id"] = request_id
    return response

app.include_router(projects_router)
app.include_router(upload_router)
app.include_router(templates_router)
app.include_router(components_router)
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(settings_router)

uploads_dir = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(uploads_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")


# === Conversion Endpoints ===

class ProjectJSON(BaseModel):
    project_json: str


class HTMLInput(BaseModel):
    html: str
    width: int = 1080
    height: int = 1080


@app.post("/api/convert/to-html")
@limiter.limit("30/minute")
def convert_to_html(request: Request, body: ProjectJSON, user: dict = Depends(get_current_user)):
    project = json.loads(body.project_json)
    html = generate_html(project)
    return HTMLResponse(html)


@app.post("/api/convert/html-to-png")
@limiter.limit("20/minute")
async def convert_html_to_png(request: Request, body: HTMLInput, user: dict = Depends(get_current_user)):
    if body.width > 8192 or body.height > 8192 or body.width < 16 or body.height < 16:
        raise HTTPException(status_code=400, detail="Dimensões fora do limite (16–8192 px)")
    await _lazy_init_screenshot()
    ss = get_screenshot_service()
    png_bytes = await ss.html_to_png(body.html, body.width, body.height)
    if png_bytes is None:
        return Response("Screenshot service not available", status_code=503)
    return Response(content=png_bytes, media_type="image/png")


@app.post("/api/convert/to-png")
@limiter.limit("20/minute")
async def convert_to_png(request: Request, body: ProjectJSON, user: dict = Depends(get_current_user)):
    project = json.loads(body.project_json)
    html = generate_html(project)
    canvas = project.get("canvas", {"width": 1080, "height": 1080})
    await _lazy_init_screenshot()
    ss = get_screenshot_service()
    png_bytes = await ss.html_to_png(html, canvas["width"], canvas["height"])
    if png_bytes is None:
        return Response("Screenshot service not available", status_code=503)
    return Response(content=png_bytes, media_type="image/png")


# === RAG Endpoints ===

class RAGQuery(BaseModel):
    query: str
    top_k: int = 5


@app.post("/api/rag/query")
async def rag_query(body: RAGQuery, user: dict = Depends(get_current_user)):
    await _lazy_init_rag()
    rag = get_rag_service()
    results = rag.query(body.query, min(max(body.top_k, 1), 20))
    return {"results": results}


@app.get("/api/rag/info")
async def rag_info(user: dict = Depends(get_current_user)):
    await _lazy_init_rag()
    rag = get_rag_service()
    try:
        count = rag.collection.count() if rag.collection else 0
    except Exception:
        count = 0
    return {
        "ready": rag.ready,
        "chunks": count,
    }


# === OAuth 2.1 Endpoints ===

def _get_origin(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-Host")
    proto = request.headers.get("X-Forwarded-Proto", "http")
    host = forwarded or request.headers.get("Host", "localhost:8000")
    return f"{proto}://{host.split(',')[0].strip()}"


@app.get("/.well-known/oauth-authorization-server")
async def oauth_auth_server_metadata(request: Request):
    origin = _get_origin(request)
    auth = get_auth_service()
    auth.set_origin(origin)
    return auth.get_authorization_server_metadata()


@app.get("/.well-known/oauth-protected-resource")
async def oauth_protected_resource(request: Request):
    origin = _get_origin(request)
    auth = get_auth_service()
    auth.set_origin(origin)
    return auth.get_protected_resource_metadata()


@app.get("/.well-known/oauth-protected-resource/mcp")
async def oauth_protected_resource_mcp(request: Request):
    return await oauth_protected_resource(request)


@app.post("/register")
async def oauth_register(request: Request):
    try:
        body = await request.json()
    except Exception:
        body = {}
    redirect_uris = body.get("redirect_uris", [])
    auth = get_auth_service()
    return JSONResponse(content=auth.register_client(redirect_uris), status_code=201)


@app.get("/auth")
async def oauth_authorize(
    request: Request,
    client_id: str = "",
    redirect_uri: str = "",
    response_type: str = "",
    code_challenge: str = "",
    code_challenge_method: str = "",
    state: str = "",
):
    auth = get_auth_service()

    state_value = state if state else secrets.token_urlsafe(16)

    code = auth.create_authorization_code(
        client_id=client_id,
        redirect_uri=redirect_uri,
        code_challenge=code_challenge,
        code_challenge_method=code_challenge_method or "S256",
        state=state_value,
    )

    if code is None:
        return Response("Invalid authorization request", status_code=400)

    parsed = urllib.parse.urlparse(redirect_uri)
    query = urllib.parse.parse_qs(parsed.query)
    query["code"] = [code]
    query["state"] = [state_value]
    new_query = urllib.parse.urlencode(query, doseq=True)
    redirect_to = urllib.parse.urlunparse(parsed._replace(query=new_query))

    html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Autorizar MCP Server</title>
  <style>
    body {{ font-family: system-ui, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #f5f5f5; }}
    .card {{ background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 2px 20px rgba(0,0,0,0.1); text-align: center; max-width: 400px; }}
    h1 {{ font-size: 1.5rem; margin: 0 0 0.5rem; }}
    p {{ color: #666; margin: 0.5rem 0 1.5rem; }}
    .btn {{ display: inline-block; background: #3b82f6; color: white; padding: 0.75rem 2rem; border-radius: 8px; font-size: 1rem; cursor: pointer; text-decoration: none; }}
    .btn:hover {{ background: #2563eb; }}
  </style>
</head>
<body>
  <div class="card">
    <h1>Conectar ao HTML Creative Builder</h1>
    <p>Um cliente MCP está solicitando acesso ao servidor.</p>
    <a class="btn" href="{redirect_to}">Autorizar Acesso</a>
  </div>
</body>
</html>"""
    return HTMLResponse(html)


@app.post("/token")
async def oauth_token(request: Request):
    try:
        body = await request.form()
    except Exception:
        try:
            body_data = await request.json()
            body = type("Form", (), {"get": lambda self, k, default=None: body_data.get(k, default)})()
        except Exception:
            return Response("Invalid request", status_code=400)

    grant_type = body.get("grant_type", "authorization_code")
    auth = get_auth_service()

    if grant_type == "authorization_code":
        code = body.get("code")
        code_verifier = body.get("code_verifier")
        client_id = body.get("client_id")
        redirect_uri = body.get("redirect_uri")

        if not all([code, code_verifier, client_id, redirect_uri]):
            return Response("Missing parameters", status_code=400)

        result = auth.exchange_code(
            code=code,
            code_verifier=code_verifier,
            client_id=client_id,
            redirect_uri=redirect_uri,
        )
        if result is None:
            return Response("Invalid grant", status_code=400)
        return result

    elif grant_type == "client_credentials":
        client_id = body.get("client_id", "")
        client_secret = body.get("client_secret", "")
        result = auth.grant_client_credentials(client_id, client_secret)
        if result is None:
            return Response("Invalid client", status_code=401)
        return result

    elif grant_type == "refresh_token":
        refresh_token = body.get("refresh_token")
        if not refresh_token:
            return Response("Missing refresh_token", status_code=400)
        result = auth.refresh_access_token(refresh_token)
        if result is None:
            return Response("Invalid refresh_token", status_code=400)
        return result

    return Response("Unsupported grant_type", status_code=400)


@app.post("/revoke")
async def oauth_revoke(request: Request):
    return Response(status_code=200)


# === MCP Endpoints ===

_admin_user_id_cache: str | None = None


def _admin_user_id() -> str | None:
    global _admin_user_id_cache
    if _admin_user_id_cache:
        return _admin_user_id_cache
    email = os.getenv("ADMIN_EMAIL", "admin@local")
    user = user_service.get_user_by_email(email)
    if not user:
        return None
    _admin_user_id_cache = user["id"]
    return user["id"]


def _validate_auth(request: Request) -> str | None:
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header[len("Bearer "):]

    # 1) Chave MCP individual do usuário (fonte primária)
    key = user_service.resolve_mcp_key(token)
    if key:
        return key["user_id"]

    # 2) Token estático legado → admin
    static_token = os.getenv("MCP_ACCESS_TOKEN", "")
    if static_token and hmac.compare_digest(token, static_token):
        return _admin_user_id()

    # 3) Tokens emitidos pelo fluxo OAuth legado → admin
    if get_auth_service().validate_token(token):
        return _admin_user_id()

    return None


def _unauthorized(request: Request) -> Response:
    origin = _get_origin(request)
    return Response(
        status_code=401,
        headers={
            "WWW-Authenticate": f'Bearer error="invalid_token", resource_metadata="{origin}/.well-known/oauth-protected-resource", auth-server="{origin}"'
        },
    )


@app.get("/mcp")
async def mcp_sse(request: Request):
    user_id = _validate_auth(request)
    if user_id is None:
        return _unauthorized(request)

    return StreamingResponse(
        mcp_server.handle_sse(user_id),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.post("/mcp")
async def mcp_streamable_http(request: Request):
    user_id = _validate_auth(request)
    if user_id is None:
        return _unauthorized(request)

    body = await request.json()
    session_id = request.headers.get("Mcp-Session-Id", "")
    if not session_id:
        auth = request.headers.get("Authorization", "")
        session_id = hashlib.sha256(auth.encode()).hexdigest()[:16]

    headers = {"Mcp-Session-Id": session_id}

    def _respond(content=None, status=200):
        if content:
            return Response(content=content, media_type="application/json", headers=headers, status_code=status)
        return Response(status_code=status, headers=headers)

    if isinstance(body, list):
        results = []
        for msg in body:
            resp = await mcp_server.handle_message(session_id, json.dumps(msg).encode(), user_id)
            if resp:
                results.append(json.loads(resp))
        return _respond(json.dumps(results))

    resp = await mcp_server.handle_message(session_id, json.dumps(body).encode(), user_id)
    if resp:
        return _respond(resp)
    return _respond(status=202)


@app.post("/mcp/message/{session_id}")
async def mcp_message(session_id: str, request: Request):
    user_id = _validate_auth(request)
    if user_id is None:
        return _unauthorized(request)

    body = await request.body()
    resp = await mcp_server.handle_message(session_id, body, user_id)
    if resp:
        return Response(content=resp, media_type="application/json")
    return Response(status_code=202)


@app.get("/")
def root():
    return {
        "message": "HTML Creative Builder API",
        "version": "2.2.0",
        "mcp": "Connect SSE at /mcp (OAuth 2.1 + PKCE required)",
        "rag": "Query at /api/rag/query",
        "convert": "JSON→HTML at /api/convert/to-html, JSON→PNG at /api/convert/to-png",
    }


@app.get("/health")
def health():
    try:
        conn = get_connection()
        conn.execute("SELECT 1").fetchone()
        conn.close()
        db_ok = True
    except Exception:
        db_ok = False
    return {
        "status": "ok" if db_ok else "degraded",
        "database": "ok" if db_ok else "error",
        "version": "2.2.0",
    }


# === Lifespan ===

async def _lazy_init_rag():
    rag = get_rag_service()
    if not rag.ready:
        logger.info("Lazy-initializing RAG service...")
        try:
            loop = asyncio.get_event_loop()
            await loop.run_in_executor(None, rag.initialize)
            logger.info("RAG service initialized")
        except Exception as e:
            logger.warning(f"RAG initialization failed: {e}")


async def _lazy_init_screenshot():
    ss = get_screenshot_service()
    if not ss.ready:
        logger.info("Lazy-initializing Screenshot service...")
        try:
            await ss.initialize()
            logger.info("Screenshot service initialized")
        except Exception as e:
            logger.warning(f"Screenshot initialization failed: {e}")


# === Static Auth (env var) ===

@app.on_event("startup")
async def startup():
    init_db()

    admin_email = os.getenv("ADMIN_EMAIL", "admin@local")
    admin_password = os.getenv("ADMIN_PASSWORD", "")

    if not admin_password or admin_password.lower() in ("admin", "password", "changeme", "123456"):
        raise RuntimeError(
            "ADMIN_PASSWORD inseguro. Defina uma senha forte em backend/.env (ex: openssl rand -base64 24)."
        )

    # Garante AUTH_SECRET válido antes de criar tokens
    user_service._secret()

    admin = user_service.get_user_by_email(admin_email)
    if not admin:
        admin = user_service.create_user(admin_email, admin_password, "Admin")
        logger.info("Conta admin criada: %s", admin_email)
    else:
        if not user_service.verify_password(admin_password, admin["password_hash"]):
            user_service.reset_password(admin["id"], admin_password)
            logger.info("Senha do admin atualizada via env")
        admin = user_service.get_user_by_id(admin["id"])

    # Atribui dados legados (sem dono) à conta admin
    conn = get_connection()
    conn.execute("UPDATE projects SET user_id = ? WHERE user_id IS NULL", (admin["id"],))
    conn.execute("UPDATE templates SET user_id = ? WHERE user_id IS NULL", (admin["id"],))
    conn.execute("UPDATE components SET user_id = ? WHERE user_id IS NULL", (admin["id"],))
    conn.commit()
    conn.close()

    auth = get_auth_service()
    token = os.getenv("MCP_ACCESS_TOKEN", "")
    client_id = os.getenv("OAUTH_CLIENT_ID", "")

    if token:
        cid = client_id or "static"
        auth.add_static_token(token, cid)
        logger.info("Static MCP_ACCESS_TOKEN registered (bypass OAuth)")

    if client_id:
        auth.clients.setdefault(client_id, {
            "client_secret": None,
            "redirect_uris": ["https://claude.ai/callback"],
            "created_at": int(time.time()),
        })
        logger.info("Static OAUTH_CLIENT_ID pre-registered: %s", client_id)

    origin = os.getenv("MCP_ORIGIN", "http://localhost:8000")
    logger.info(
        "HTML Creative Builder pronto. Admin: %s | MCP origin: %s",
        admin_email,
        origin,
    )


@app.on_event("shutdown")
async def shutdown():
    ss = get_screenshot_service()
    await ss.close()
