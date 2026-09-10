import sqlite3
from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel

from services import user_service
from api.rate_limit import limiter

router = APIRouter(prefix="/api/auth", tags=["auth"])


class RegisterBody(BaseModel):
    email: str
    password: str
    name: str = ""


class LoginBody(BaseModel):
    email: str
    password: str


class CreateKeyBody(BaseModel):
    name: str = "MCP Key"


def _public_user(user: dict) -> dict:
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "is_admin": user_service.is_admin_email(user["email"]),
    }


def _token_response(user: dict) -> dict:
    token = user_service.create_session_token(user["id"])
    return {"token": token, "user": _public_user(user)}


def get_current_user(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Não autenticado")
    token = auth[len("Bearer "):]
    user_id = user_service.verify_session_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Sessão inválida ou expirada")
    user = user_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=401, detail="Usuário não encontrado")
    return user


@router.post("/register")
@limiter.limit("10/minute")
def register(request: Request, body: RegisterBody):
    if len(body.password) < 6:
        raise HTTPException(status_code=400, detail="A senha deve ter pelo menos 6 caracteres")
    try:
        user = user_service.create_user(body.email, body.password, body.name)
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))
    return _token_response(user)


@router.post("/login")
@limiter.limit("20/minute")
def login(request: Request, body: LoginBody):
    user = user_service.authenticate(body.email, body.password)
    if not user:
        raise HTTPException(status_code=401, detail="Email ou senha incorretos")
    return _token_response(user)


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return _public_user(user)


@router.get("/keys")
def list_keys(user: dict = Depends(get_current_user)):
    return {"keys": user_service.list_api_keys(user["id"])}


@router.get("/mcp-origin")
def mcp_origin(user: dict = Depends(get_current_user)):
    import os
    origin = os.getenv("MCP_ORIGIN", "http://localhost:8000").rstrip("/")
    return {"origin": origin}


@router.post("/keys")
def create_key(body: CreateKeyBody, user: dict = Depends(get_current_user)):
    raw = user_service.generate_api_key(user["id"], body.name or "MCP Key")
    return {"key": raw, "note": "Guarde esta chave agora — ela não será mostrada novamente."}


@router.delete("/keys/{key_id}")
def revoke_key(key_id: str, user: dict = Depends(get_current_user)):
    ok = user_service.revoke_api_key(user["id"], key_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Chave não encontrada")
    return {"ok": True}
