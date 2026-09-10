from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from api.auth import get_current_user
from services import user_service

router = APIRouter(prefix="/api/admin", tags=["admin"])


class ResetPasswordBody(BaseModel):
    password: str


def get_current_admin(user: dict = Depends(get_current_user)) -> dict:
    if not user_service.is_admin(user):
        raise HTTPException(status_code=403, detail="Acesso restrito ao administrador")
    return user


@router.get("/analytics")
def analytics(user: dict = Depends(get_current_admin)):
    conn = None
    try:
        from database import get_connection
        conn = get_connection()

        def _count(table: str) -> int:
            return int(conn.execute(f"SELECT COUNT(*) AS c FROM {table}").fetchone()["c"])

        total_users = user_service.count_users()
        total_creatives = user_service.count_projects()

        top_creators = [
            {"name": row["name"], "email": row["email"], "count": int(row["c"])}
            for row in conn.execute(
                """
                SELECT u.name, u.email, COUNT(p.id) AS c
                FROM users u
                JOIN projects p ON p.user_id = u.id
                GROUP BY u.id
                ORDER BY c DESC
                LIMIT 5
                """
            ).fetchall()
        ]

        recent_signups = [
            {"id": row["id"], "name": row["name"], "email": row["email"],
             "createdAt": row["created_at"]}
            for row in conn.execute(
                "SELECT id, name, email, created_at FROM users ORDER BY created_at DESC LIMIT 5"
            ).fetchall()
        ]

        result = {
            "totalUsers": total_users,
            "totalCreatives": total_creatives,
            "avgCreativesPerUser": user_service.avg_projects_per_user(),
            "totalTemplates": _count("templates"),
            "totalComponents": _count("components"),
            "totalApiKeys": _count("api_keys"),
            "topCreators": top_creators,
            "recentSignups": recent_signups,
        }
    finally:
        if conn:
            conn.close()
    return result


@router.get("/users")
def users(
    limit: int = 100,
    offset: int = 0,
    user: dict = Depends(get_current_admin),
):
    return {
        "users": user_service.list_users(limit=limit, offset=offset),
        "total": user_service.count_users(),
    }


@router.post("/users/{user_id}/reset-password")
def reset_password(user_id: str, body: ResetPasswordBody, user: dict = Depends(get_current_admin)):
    password = body.password.strip()
    if len(password) < 6:
        raise HTTPException(status_code=400, detail="A nova senha deve ter pelo menos 6 caracteres")
    ok = user_service.reset_password(user_id, password)
    if not ok:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return {"ok": True}


@router.delete("/users/{user_id}")
def delete_user(user_id: str, user: dict = Depends(get_current_admin)):
    if user_id == user["id"]:
        raise HTTPException(status_code=400, detail="Você não pode excluir sua própria conta")
    target = user_service.get_user_by_id(user_id)
    if not target:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    if user_service.is_admin_email(target["email"]):
        raise HTTPException(status_code=400, detail="A conta de administrador não pode ser excluída")
    user_service.delete_user(user_id)
    return {"ok": True}
