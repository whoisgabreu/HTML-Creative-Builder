import json
import uuid
from datetime import datetime
from fastapi import APIRouter
from database import get_connection
from models.project import ComponentCreate, ComponentResponse

router = APIRouter(prefix="/api/components", tags=["components"])


@router.get("")
def list_components():
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, name, category, data, thumbnail, created_at FROM components ORDER BY created_at DESC"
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
def create_component(component: ComponentCreate):
    conn = get_connection()
    component_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    data = component.elementData if isinstance(component.elementData, list) else [component.elementData]
    conn.execute(
        "INSERT INTO components (id, name, category, data, thumbnail, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (component_id, component.name, component.category, json.dumps(data), None, now),
    )
    conn.commit()
    conn.close()
    return {"id": component_id, "ok": True}


@router.delete("/{component_id}")
def delete_component(component_id: str):
    conn = get_connection()
    conn.execute("DELETE FROM components WHERE id = ?", (component_id,))
    conn.commit()
    conn.close()
    return {"ok": True}
