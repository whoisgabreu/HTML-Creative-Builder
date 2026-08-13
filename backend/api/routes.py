from fastapi import APIRouter, HTTPException, Depends
from database import get_connection, init_db
from models.project import ProjectCreate, ProjectUpdate, ProjectResponse
from exporters.html_exporter import generate_html
from api.auth import get_current_user
import json
import uuid

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.on_event("startup")
def startup():
    init_db()


@router.post("", response_model=ProjectResponse)
def create_project(project: ProjectCreate, user: dict = Depends(get_current_user)):
    conn = get_connection()
    project_id = str(uuid.uuid4())
    data = json.dumps(project.model_dump())
    conn.execute(
        "INSERT INTO projects (id, name, data, user_id) VALUES (?, ?, ?, ?)",
        (project_id, project.name, data, user["id"]),
    )
    conn.commit()
    row = conn.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
    conn.close()
    return parse_project(row)


@router.get("", response_model=list[ProjectResponse])
def list_projects(user: dict = Depends(get_current_user)):
    conn = get_connection()
    rows = conn.execute(
        "SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC",
        (user["id"],),
    ).fetchall()
    conn.close()
    return [parse_project(row) for row in rows]


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: str, user: dict = Depends(get_current_user)):
    conn = get_connection()
    row = conn.execute(
        "SELECT * FROM projects WHERE id = ? AND user_id = ?", (project_id, user["id"])
    ).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Project not found")
    return parse_project(row)


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(project_id: str, project: ProjectUpdate, user: dict = Depends(get_current_user)):
    conn = get_connection()
    existing = conn.execute(
        "SELECT * FROM projects WHERE id = ? AND user_id = ?", (project_id, user["id"])
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")

    current_data = json.loads(existing["data"])
    update_data = project.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        if value is not None:
            current_data[key] = value

    new_data = json.dumps(current_data)
    conn.execute(
        "UPDATE projects SET data = ?, name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        (new_data, current_data.get("name", existing["name"]), project_id),
    )
    conn.commit()
    row = conn.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
    conn.close()
    return parse_project(row)


@router.delete("/{project_id}")
def delete_project(project_id: str, user: dict = Depends(get_current_user)):
    conn = get_connection()
    existing = conn.execute(
        "SELECT * FROM projects WHERE id = ? AND user_id = ?", (project_id, user["id"])
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")
    conn.execute("DELETE FROM projects WHERE id = ?", (project_id,))
    conn.commit()
    conn.close()
    return {"ok": True}


@router.post("/{project_id}/export")
def export_project(project_id: str, user: dict = Depends(get_current_user)):
    conn = get_connection()
    row = conn.execute(
        "SELECT * FROM projects WHERE id = ? AND user_id = ?", (project_id, user["id"])
    ).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Project not found")

    data = json.loads(row["data"])
    html = generate_html(data)
    return {"html": html, "filename": f"{data['name']}.html"}


def parse_project(row):
    data = json.loads(row["data"])
    return {
        "id": row["id"],
        "name": data.get("name", row["name"]),
        "canvas": data.get("canvas", {"width": 1080, "height": 1080}),
        "elements": data.get("elements", []),
        "thumbnail": data.get("thumbnail"),
    }
