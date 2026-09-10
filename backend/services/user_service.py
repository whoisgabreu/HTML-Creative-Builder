import hashlib
import hmac
import base64
import json
import os
import secrets
import sqlite3
import time
import uuid
from typing import Optional

import bcrypt

from database import get_connection

TOKEN_TTL = 60 * 60 * 24 * 30  # 30 dias


def _secret() -> bytes:
    secret = os.getenv("AUTH_SECRET", "")
    if not secret or "openssl rand" in secret:
        raise RuntimeError(
            "AUTH_SECRET não configurado corretamente. Gere um valor com: openssl rand -hex 32"
        )
    return secret.encode("utf-8")


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except ValueError:
        return False


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def create_session_token(user_id: str) -> str:
    now = int(time.time())
    payload = f"{user_id}:{now}:{now + TOKEN_TTL}"
    sig = _b64(hmac.new(_secret(), payload.encode("ascii"), hashlib.sha256).digest())
    return f"st.{_b64(payload.encode('ascii'))}.{sig}"


def verify_session_token(token: str) -> Optional[str]:
    try:
        _, payload_b64, sig = token.split(".", 2)
        payload = base64.urlsafe_b64decode(payload_b64 + "==").decode("ascii")
    except Exception:
        return None
    expected = _b64(hmac.new(_secret(), payload.encode("ascii"), hashlib.sha256).digest())
    if not hmac.compare_digest(expected, sig):
        return None
    try:
        user_id, created, expires = payload.split(":")
    except ValueError:
        return None
    now = int(time.time())
    if now > int(expires):
        return None
    return user_id


def create_user(email: str, password: str, name: str = "") -> dict:
    email = (email or "").strip().lower()
    name = (name or email).strip()
    user_id = str(uuid.uuid4())
    conn = get_connection()
    try:
        conn.execute(
            "INSERT INTO users (id, email, name, password_hash) VALUES (?, ?, ?, ?)",
            (user_id, email, name, hash_password(password)),
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        raise ValueError("Email já cadastrado")
    conn.close()
    return {"id": user_id, "email": email, "name": name}


def get_user_by_email(email: str) -> Optional[dict]:
    conn = get_connection()
    row = conn.execute(
        "SELECT id, email, name, password_hash FROM users WHERE email = ?",
        (email.strip().lower(),),
    ).fetchone()
    conn.close()
    if not row:
        return None
    return {
        "id": row["id"],
        "email": row["email"],
        "name": row["name"],
        "password_hash": row["password_hash"],
    }


def get_user_by_id(user_id: str) -> Optional[dict]:
    conn = get_connection()
    row = conn.execute(
        "SELECT id, email, name FROM users WHERE id = ?", (user_id,)
    ).fetchone()
    conn.close()
    if not row:
        return None
    return {"id": row["id"], "email": row["email"], "name": row["name"]}


def authenticate(email: str, password: str) -> Optional[dict]:
    user = get_user_by_email(email)
    if not user:
        return None
    if not verify_password(password, user["password_hash"]):
        return None
    return user


# === API Keys (MCP Server Keys) ===

def _sha256_hex(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def generate_api_key(user_id: str, name: str = "MCP Key") -> str:
    raw = f"hb_{secrets.token_hex(16)}_{secrets.token_urlsafe(24)}"
    key_id = str(uuid.uuid4())
    prefix = raw[:12]
    conn = get_connection()
    conn.execute(
        "INSERT INTO api_keys (id, user_id, name, key_hash, prefix) VALUES (?, ?, ?, ?, ?)",
        (key_id, user_id, name, _sha256_hex(raw), prefix),
    )
    conn.commit()
    conn.close()
    return raw


def list_api_keys(user_id: str) -> list[dict]:
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, user_id, name, prefix, created_at, last_used_at, revoked "
        "FROM api_keys WHERE user_id = ? AND revoked = 0 ORDER BY created_at DESC",
        (user_id,),
    ).fetchall()
    conn.close()
    return [
        {
            "id": row["id"],
            "name": row["name"],
            "prefix": row["prefix"],
            "createdAt": row["created_at"],
            "lastUsedAt": row["last_used_at"],
        }
        for row in rows
    ]


def revoke_api_key(user_id: str, key_id: str) -> bool:
    conn = get_connection()
    cur = conn.execute(
        "UPDATE api_keys SET revoked = 1 WHERE id = ? AND user_id = ?",
        (key_id, user_id),
    )
    conn.commit()
    ok = cur.rowcount > 0
    conn.close()
    return ok


def resolve_mcp_key(raw_key: str) -> Optional[dict]:
    conn = get_connection()
    row = conn.execute(
        "SELECT id, user_id, revoked FROM api_keys WHERE key_hash = ?",
        (_sha256_hex(raw_key),),
    ).fetchone()
    if not row or row["revoked"]:
        conn.close()
        return None
    conn.execute(
        "UPDATE api_keys SET last_used_at = CURRENT_TIMESTAMP WHERE id = ?",
        (row["id"],),
    )
    conn.commit()
    conn.close()
    return {"key_id": row["id"], "user_id": row["user_id"]}


# === User Settings ===

def get_user_settings(user_id: str) -> dict:
    conn = get_connection()
    row = conn.execute(
        "SELECT data FROM user_settings WHERE user_id = ?", (user_id,)
    ).fetchone()
    conn.close()
    if not row:
        return {}
    try:
        return json.loads(row["data"]) or {}
    except (ValueError, TypeError):
        return {}


def save_user_settings(user_id: str, settings: dict) -> dict:
    import uuid as _uuid
    conn = get_connection()
    row = conn.execute(
        "SELECT id FROM user_settings WHERE user_id = ?", (user_id,)
    ).fetchone()
    payload = json.dumps(settings or {})
    if row:
        conn.execute(
            "UPDATE user_settings SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?",
            (payload, user_id),
        )
    else:
        conn.execute(
            "INSERT INTO user_settings (id, user_id, data) VALUES (?, ?, ?)",
            (str(_uuid.uuid4()), user_id, payload),
        )
    conn.commit()
    conn.close()
    return settings


# === Admin ===

def is_admin_email(email: str) -> bool:
    admin_email = os.getenv("ADMIN_EMAIL", "admin@local").strip().lower()
    return (email or "").strip().lower() == admin_email


def is_admin(user: dict) -> bool:
    return is_admin_email(user.get("email", ""))


def count_users() -> int:
    conn = get_connection()
    row = conn.execute("SELECT COUNT(*) AS c FROM users").fetchone()
    conn.close()
    return int(row["c"])


def count_projects() -> int:
    conn = get_connection()
    row = conn.execute("SELECT COUNT(*) AS c FROM projects").fetchone()
    conn.close()
    return int(row["c"])


def avg_projects_per_user() -> float:
    users = count_users()
    if users == 0:
        return 0.0
    return round(count_projects() / users, 2)


def list_users(limit: int = 100, offset: int = 0) -> list[dict]:
    limit = max(1, min(limit, 500))
    offset = max(0, offset)
    conn = get_connection()
    rows = conn.execute(
        """
        SELECT u.id, u.email, u.name, u.created_at,
               COUNT(p.id) AS project_count
        FROM users u
        LEFT JOIN projects p ON p.user_id = u.id
        GROUP BY u.id
        ORDER BY u.created_at DESC
        LIMIT ? OFFSET ?
        """,
        (limit, offset),
    ).fetchall()
    conn.close()
    return [
        {
            "id": row["id"],
            "email": row["email"],
            "name": row["name"],
            "createdAt": row["created_at"],
            "projectCount": int(row["project_count"]),
            "isAdmin": is_admin_email(row["email"]),
        }
        for row in rows
    ]


def reset_password(user_id: str, new_password: str) -> bool:
    conn = get_connection()
    cur = conn.execute(
        "UPDATE users SET password_hash = ? WHERE id = ?",
        (hash_password(new_password), user_id),
    )
    conn.commit()
    ok = cur.rowcount > 0
    conn.close()
    return ok


def delete_user(user_id: str) -> bool:
    conn = get_connection()
    cur = conn.execute("DELETE FROM users WHERE id = ?", (user_id,))
    if cur.rowcount == 0:
        conn.close()
        return False
    conn.execute("DELETE FROM projects WHERE user_id = ?", (user_id,))
    conn.execute("DELETE FROM templates WHERE user_id = ?", (user_id,))
    conn.execute("DELETE FROM components WHERE user_id = ?", (user_id,))
    conn.execute("DELETE FROM api_keys WHERE user_id = ?", (user_id,))
    conn.execute("DELETE FROM user_settings WHERE user_id = ?", (user_id,))
    conn.commit()
    conn.close()

    import shutil
    creatives_dir = os.path.join(
        os.path.dirname(__file__), "..", "uploads", "creatives", user_id
    )
    if os.path.isdir(creatives_dir):
        shutil.rmtree(creatives_dir, ignore_errors=True)
    return True
