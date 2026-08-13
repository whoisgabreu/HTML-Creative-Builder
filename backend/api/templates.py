import json
import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends
from database import get_connection
from models.project import TemplateCreate, TemplateResponse
from api.auth import get_current_user

router = APIRouter(prefix="/api/templates", tags=["templates"])


@router.get("")
def list_templates(user: dict = Depends(get_current_user)):
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, name, category, data, thumbnail, created_at FROM templates "
        "WHERE user_id = ? ORDER BY created_at DESC",
        (user["id"],),
    ).fetchall()
    result = []
    for row in rows:
        result.append(
            TemplateResponse(
                id=row["id"],
                name=row["name"],
                category=row["category"],
                projectData=json.loads(row["data"]),
                thumbnail=row["thumbnail"],
                created_at=row["created_at"],
            )
        )
    conn.close()
    return result


@router.get("/{template_id}")
def get_template(template_id: str, user: dict = Depends(get_current_user)):
    conn = get_connection()
    row = conn.execute(
        "SELECT id, name, category, data, thumbnail, created_at FROM templates "
        "WHERE id = ? AND user_id = ?",
        (template_id, user["id"]),
    ).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Template not found")
    return TemplateResponse(
        id=row["id"],
        name=row["name"],
        category=row["category"],
        projectData=json.loads(row["data"]),
        thumbnail=row["thumbnail"],
        created_at=row["created_at"],
    )


@router.post("")
def create_template(template: TemplateCreate, user: dict = Depends(get_current_user)):
    conn = get_connection()
    template_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    conn.execute(
        "INSERT INTO templates (id, name, category, data, thumbnail, created_at, user_id) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (template_id, template.name, template.category, json.dumps(template.projectData), None, now, user["id"]),
    )
    conn.commit()
    conn.close()
    return {"id": template_id, "ok": True}


@router.delete("/{template_id}")
def delete_template(template_id: str, user: dict = Depends(get_current_user)):
    conn = get_connection()
    cur = conn.execute(
        "DELETE FROM templates WHERE id = ? AND user_id = ?", (template_id, user["id"])
    )
    conn.commit()
    conn.close()
    if cur.rowcount == 0:
        raise HTTPException(status_code=404, detail="Template not found")
    return {"ok": True}
