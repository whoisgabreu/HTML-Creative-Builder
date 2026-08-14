"""
Testa loadCreative/listCreatives (editar criativos existentes) e o update
in-place do exportCreative.
"""
import sys
import os
import json
import uuid
import asyncio
import tempfile
from unittest.mock import patch

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import database

_tmp_dir = tempfile.mkdtemp()
database.DB_PATH = os.path.join(_tmp_dir, "test_mcp_edit.db")

from mcp.new_server.server import component_mcp_server
from mcp.new_server import creative_state


class _FakeScreenshot:
    ready = True

    async def render(self, html, w, h):
        return b"FAKEPNG", []

    async def html_to_png(self, html, w, h):
        return b"FAKEPNG"


async def _call(session_id, name, arguments, user_id=None, expect_error=False):
    msg = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {"name": name, "arguments": arguments},
    }
    resp = await component_mcp_server.handle_message(
        session_id, json.dumps(msg).encode(), user_id
    )
    data = json.loads(resp)
    if expect_error:
        parsed = json.loads(data["result"]["content"][0]["text"])
        assert "error" in parsed, parsed
        return parsed["error"]
    assert "error" not in data, data
    return json.loads(data["result"]["content"][0]["text"])


def _insert_project(project_id, name, user_id, canvas, elements, palette=None):
    from database import get_connection
    data = {
        "id": project_id,
        "name": name,
        "canvas": canvas,
        "elements": elements,
        "palette": palette,
    }
    conn = get_connection()
    conn.execute(
        "INSERT INTO projects (id, name, data, user_id) VALUES (?, ?, ?, ?)",
        (project_id, name, json.dumps(data, ensure_ascii=False), user_id),
    )
    conn.commit()
    conn.close()


def _clip_wrapper(elements, clip_id="clip"):
    return [{
        "id": clip_id,
        "type": "container",
        "x": 0, "y": 0,
        "width": 1200, "height": 628,
        "overflowHidden": True,
        "locked": True,
        "children": [el["id"] for el in elements],
    }] + elements


def _rect(eid, x=0, y=0, w=1200, h=628, z=200):
    return {
        "id": eid, "type": "shape", "shapeType": "rect",
        "x": x, "y": y, "width": w, "height": h,
        "backgroundColor": "#0F172A", "borderWidth": 0, "zIndex": z,
    }


def _headline(eid, x=80, y=120, z=300):
    return {
        "id": eid, "type": "text", "content": "OLÁ",
        "x": x, "y": y, "width": 300, "height": 60,
        "fontFamily": "Inter", "fontSize": 48, "fontWeight": 800,
        "color": "#FFFFFF", "zIndex": z,
    }


LUXO_PALETTE = {
    "primary": "#0A0A0A", "secondary": "#C9A84C",
    "accent": "#F5E6C8", "text": "#FFFFFF", "background": "#1A1A1A",
}


def test_load_by_id_and_export_updates_in_place():
    async def _run():
        from database import init_db, get_connection
        init_db()
        from services import user_service
        user = user_service.create_user("edit1@test.com", "secret123", "Edit User")

        pid = str(uuid.uuid4())
        _insert_project(pid, "Meu Banner", user["id"],
                        {"width": 1200, "height": 628},
                        _clip_wrapper([_rect("rect_1", z=200), _headline("headline_1", z=300)]),
                        LUXO_PALETTE)

        sid = "edit_session_1"
        creative_state.delete_session(sid)

        # Carrega por projectId
        r = await _call(sid, "loadCreative", {"projectId": pid}, user["id"])
        assert r["projectId"] == pid
        assert r["name"] == "Meu Banner"
        assert r["canvas"] == {"width": 1200, "height": 628}
        assert r["paletteId"] == "luxo"
        assert r["elementCount"] == 2
        ids = {e["id"] for e in r["elements"]}
        assert ids == {"rect_1", "headline_1"}  # clip foi removido

        state = creative_state.get_session(sid)
        assert state.project_id == pid

        # Edita e exporta → deve atualizar o MESMO projeto, sem duplicar
        with patch("services.screenshot_service.get_screenshot_service", return_value=_FakeScreenshot()):
            r2 = await _call(sid, "addHeadline", {
                "text": "NOVO", "x": 80, "y": 220, "fontSize": 24, "color": "#FFFFFF",
            }, user["id"])
            assert r2["elementCount"] == 3

            r3 = await _call(sid, "exportCreative", {}, user["id"])
            assert r3["savedProjectId"] == pid
            assert r3["savedToLibrary"] is True

        conn = get_connection()
        rows = conn.execute("SELECT * FROM projects WHERE id = ?", (pid,)).fetchall()
        conn.close()
        assert len(rows) == 1  # não duplicou
        assert rows[0]["user_id"] == user["id"]
        data = json.loads(rows[0]["data"])
        assert data["name"] == "Meu Banner"  # nome preservado
        assert len(data["elements"]) == 4  # clip + rect + 2 headlines

        # Novo rect após load não colide com ids/z existentes
        r4 = await _call(sid, "addRect", {
            "x": 0, "y": 0, "width": 10, "height": 10, "bgColor": "#000000",
        }, user["id"])
        state = creative_state.get_session(sid)
        rects = [el for el in state.elements if el["type"] == "shape"]
        assert r4["componentId"] == "rect_2"
        assert any(el["zIndex"] > 200 for el in rects)

    asyncio.run(_run())


def test_load_by_name_and_ambiguity():
    async def _run():
        from database import init_db
        init_db()
        from services import user_service
        user = user_service.create_user("edit2@test.com", "secret123", "Edit User")

        a = str(uuid.uuid4())
        b = str(uuid.uuid4())
        c = str(uuid.uuid4())
        # Projeto salvo pelo frontend usa o wrapper container_clip
        _insert_project(a, "Post Premium", user["id"], {"width": 1080, "height": 1080},
                        _clip_wrapper([_rect("r1")], clip_id="container_clip"))
        _insert_project(b, "post outro", user["id"], {"width": 1080, "height": 1080},
                        _clip_wrapper([_rect("r2")]))
        _insert_project(c, "Duplicado", user["id"], {"width": 1080, "height": 1080},
                        _clip_wrapper([_rect("r3")]))
        _insert_project(str(uuid.uuid4()), "Duplicado", user["id"],
                        {"width": 1080, "height": 1080}, _clip_wrapper([_rect("r4")]))

        sid = "edit_session_2"
        creative_state.delete_session(sid)

        # Match exato por nome (case-insensitive) + wrapper container_clip removido
        r = await _call(sid, "loadCreative", {"name": "POST PREMIUM"}, user["id"])
        assert r["projectId"] == a
        assert r["elementCount"] == 1
        assert r["elements"][0]["id"] == "r1"

        # Match contains
        r = await _call(sid, "loadCreative", {"name": "outro"}, user["id"])
        assert r["projectId"] == b

        # Ambíguo → erro orientando usar projectId
        msg = await _call(sid, "loadCreative", {"name": "duplicado"}, user["id"], expect_error=True)
        assert "projectId" in msg and c in msg

        # Não encontrado → lista recentes
        msg = await _call(sid, "loadCreative", {"name": "nao existe"}, user["id"], expect_error=True)
        assert "não encontrado" in msg and "projectId" in msg

    asyncio.run(_run())


def test_list_creatives_and_no_user():
    async def _run():
        from database import init_db
        init_db()
        from services import user_service
        user = user_service.create_user("edit3@test.com", "secret123", "Edit User")

        _insert_project(str(uuid.uuid4()), "Banner A", user["id"],
                        {"width": 1200, "height": 628}, _clip_wrapper([_rect("x1")]))
        _insert_project(str(uuid.uuid4()), "Story B", user["id"],
                        {"width": 1080, "height": 1920}, _clip_wrapper([_rect("x2")]))

        sid = "edit_session_3"
        creative_state.delete_session(sid)

        r = await _call(sid, "listCreatives", {}, user["id"])
        assert r["count"] == 2
        names = {item["name"] for item in r["creatives"]}
        assert names == {"Banner A", "Story B"}

        r = await _call(sid, "listCreatives", {"query": "story"}, user["id"])
        assert r["count"] == 1
        assert r["creatives"][0]["name"] == "Story B"

        # Sessão sem usuário → erro
        anon_sid = "edit_session_anon"
        creative_state.delete_session(anon_sid)
        msg = await _call(anon_sid, "listCreatives", {}, None, expect_error=True)
        assert "autenticado" in msg
        msg = await _call(anon_sid, "loadCreative", {"name": "Banner A"}, None, expect_error=True)
        assert "autenticado" in msg

    asyncio.run(_run())


def test_create_creative_unlinks_project():
    async def _run():
        from database import init_db, get_connection
        init_db()
        from services import user_service
        user = user_service.create_user("edit4@test.com", "secret123", "Edit User")

        pid = str(uuid.uuid4())
        _insert_project(pid, "Original", user["id"], {"width": 1080, "height": 1080},
                        _clip_wrapper([_rect("r1")]))

        sid = "edit_session_4"
        creative_state.delete_session(sid)

        r = await _call(sid, "loadCreative", {"projectId": pid}, user["id"])
        assert r["elementCount"] == 1

        await _call(sid, "createCreative", {"width": 1080, "height": 1080}, user["id"])
        state = creative_state.get_session(sid)
        assert state.project_id is None
        assert state.name is None
        assert state.elements == []

        # Export sem vínculo → cria projeto NOVO
        with patch("services.screenshot_service.get_screenshot_service", return_value=_FakeScreenshot()):
            r2 = await _call(sid, "exportCreative", {}, user["id"])
            assert r2["savedProjectId"] != pid
            assert r2["savedToLibrary"] is True

        conn = get_connection()
        total = conn.execute(
            "SELECT COUNT(*) AS n FROM projects WHERE user_id = ?", (user["id"],)
        ).fetchone()["n"]
        conn.close()
        assert total == 2

    asyncio.run(_run())
