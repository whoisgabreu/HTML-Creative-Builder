import json
import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from database import get_connection
from models.project import ComponentCreate, ComponentResponse
from api.auth import get_current_user

router = APIRouter(prefix="/api/components", tags=["components"])


@router.get("")
def list_components(user: dict = Depends(get_current_user)):
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, name, category, data, thumbnail, created_at FROM components "
        "WHERE user_id = ? ORDER BY created_at DESC",
        (user["id"],),
    ).fetchall()
    result = []
    for row in rows:
        result.append(
            ComponentResponse(
                id=row["id"],
                name=row["name"],
                category=row["category"],
                elementData=json.loads(row["data"]),
                thumbnail=row["thumbnail"],
                created_at=row["created_at"],
            )
        )
    conn.close()
    return result


@router.post("")
def create_component(component: ComponentCreate, user: dict = Depends(get_current_user)):
    conn = get_connection()
    component_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    data = component.elementData if isinstance(component.elementData, list) else [component.elementData]
    conn.execute(
        "INSERT INTO components (id, name, category, data, thumbnail, created_at, user_id) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (component_id, component.name, component.category, json.dumps(data), None, now, user["id"]),
    )
    conn.commit()
    conn.close()
    return {"id": component_id, "ok": True}


@router.delete("/{component_id}")
def delete_component(component_id: str, user: dict = Depends(get_current_user)):
    conn = get_connection()
    cur = conn.execute(
        "DELETE FROM components WHERE id = ? AND user_id = ?", (component_id, user["id"])
    )
    conn.commit()
    conn.close()
    if cur.rowcount == 0:
        raise HTTPException(status_code=404, detail="Component not found")
    return {"ok": True}
