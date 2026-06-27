import json
import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException
from database import get_connection
from models.project import TemplateCreate, TemplateResponse

router = APIRouter(prefix="/api/templates", tags=["templates"])


@router.get("")
def list_templates():
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, name, category, data, thumbnail, created_at FROM templates ORDER BY created_at DESC"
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
def get_template(template_id: str):
    conn = get_connection()
    row = conn.execute(
        "SELECT id, name, category, data, thumbnail, created_at FROM templates WHERE id = ?",
        (template_id,),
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
def create_template(template: TemplateCreate):
    conn = get_connection()
    template_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    conn.execute(
        "INSERT INTO templates (id, name, category, data, thumbnail, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (template_id, template.name, template.category, json.dumps(template.projectData), None, now),
    )
    conn.commit()
    conn.close()
    return {"id": template_id, "ok": True}


@router.delete("/{template_id}")
def delete_template(template_id: str):
    conn = get_connection()
    conn.execute("DELETE FROM templates WHERE id = ?", (template_id,))
    conn.commit()
    conn.close()
    return {"ok": True}
