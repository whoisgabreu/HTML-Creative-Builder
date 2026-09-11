from fastapi import APIRouter, HTTPException, Depends, Response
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


@router.post("/{project_id}/cover")
async def update_project_cover(project_id: str, user: dict = Depends(get_current_user)):
    import os

    from services.screenshot_service import get_screenshot_service

    conn = get_connection()
    existing = conn.execute(
        "SELECT * FROM projects WHERE id = ? AND user_id = ?", (project_id, user["id"])
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")

    current_data = json.loads(existing["data"])
    # Capa mostra apenas o criativo raiz (elementos sem frameId)
    cover_data = {
        "name": current_data.get("name", "Creative"),
        "canvas": current_data.get("canvas", {"width": 1080, "height": 1080}),
        "elements": [
            el for el in current_data.get("elements", []) if not el.get("frameId")
        ],
        "palette": current_data.get("palette"),
    }
    html = generate_html(cover_data)
    canvas = cover_data["canvas"]
    w = int(canvas.get("width", 1080))
    h = int(canvas.get("height", 1080))

    ss = get_screenshot_service()
    if not ss.ready:
        try:
            await ss.initialize()
        except Exception:
            pass
    if not ss.ready:
        conn.close()
        raise HTTPException(status_code=503, detail="Screenshot service indisponível")

    png_bytes, _ = await ss.render(html, w, h)
    if not png_bytes:
        conn.close()
        raise HTTPException(status_code=503, detail="Falha ao gerar a capa")

    creatives_dir = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "uploads", "creatives", user["id"],
    )
    os.makedirs(creatives_dir, exist_ok=True)
    png_path = os.path.join(creatives_dir, f"{project_id}.png")
    with open(png_path, "wb") as f:
        f.write(png_bytes)

    thumb = f"/uploads/creatives/{user['id']}/{project_id}.png"
    current_data["thumbnail"] = thumb
    new_data = json.dumps(current_data)
    conn.execute(
        "UPDATE projects SET data = ?, name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        (new_data, current_data.get("name", existing["name"]), project_id),
    )
    conn.commit()
    conn.close()
    return {"thumbnail": thumb}


@router.post("/{project_id}/export-png")
async def export_project_png(
    project_id: str,
    frame_id: str = "",
    user: dict = Depends(get_current_user),
):
    from services.screenshot_service import get_screenshot_service

    conn = get_connection()
    existing = conn.execute(
        "SELECT * FROM projects WHERE id = ? AND user_id = ?", (project_id, user["id"])
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")

    current_data = json.loads(existing["data"])

    if frame_id:
        frames = current_data.get("frames") or []
        frame = next((f for f in frames if f.get("id") == frame_id), None)
        if frame is None:
            conn.close()
            raise HTTPException(status_code=404, detail="Frame not found")
        frame_elements = [
            el for el in current_data.get("elements", []) if el.get("frameId") == frame_id
        ]
        frame_w = int(frame.get("width", 1080))
        frame_h = int(frame.get("height", 1080))
        export_data = {
            "name": f"{current_data.get('name', 'Creative')} - {frame.get('name', 'Painel')}",
            "canvas": {"width": frame_w, "height": frame_h},
            "elements": frame_elements,
            "palette": current_data.get("palette"),
        }
        html = generate_html(export_data)
        w, h = frame_w, frame_h
    else:
        # Raiz: apenas elementos sem frameId (painéis não entram no PNG da raiz)
        export_data = {
            "name": current_data.get("name", "Creative"),
            "canvas": current_data.get("canvas", {"width": 1080, "height": 1080}),
            "elements": [
                el for el in current_data.get("elements", []) if not el.get("frameId")
            ],
            "palette": current_data.get("palette"),
        }
        html = generate_html(export_data)
        canvas = export_data["canvas"]
        w = int(canvas.get("width", 1080))
        h = int(canvas.get("height", 1080))

    ss = get_screenshot_service()
    if not ss.ready:
        try:
            await ss.initialize()
        except Exception:
            pass
    if not ss.ready:
        conn.close()
        raise HTTPException(status_code=503, detail="Screenshot service indisponível")

    png_bytes, warnings = await ss.render(html, w, h)
    conn.close()

    if warnings:
        print(f"PNG export warnings for project {project_id}: {warnings}")

    if not png_bytes:
        raise HTTPException(status_code=503, detail="Falha ao gerar PNG")

    return Response(content=png_bytes, media_type="image/png")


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


def parse_project(row):
    data = json.loads(row["data"])
    return {
        "id": row["id"],
        "name": data.get("name", row["name"]),
        "canvas": data.get("canvas", {"width": 1080, "height": 1080}),
        "elements": data.get("elements", []),
        "frames": data.get("frames"),
        "thumbnail": data.get("thumbnail"),
    }
