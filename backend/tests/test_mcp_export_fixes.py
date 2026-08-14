"""
Cobre as correções do relatório técnico de exportação:
- setBackground substitui o background anterior (não empilha) e usa a camada 0;
- estimate_text_width multilinha e com margem (não corta headlines);
- exportCreative de sessão nova: 1ª chamada cria, seguintes atualizam o mesmo projeto;
- exporter respeita objectFit.
"""
import sys
import os
import json
import asyncio
import tempfile
from unittest.mock import patch

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import database

_tmp_dir = tempfile.mkdtemp()
database.DB_PATH = os.path.join(_tmp_dir, "test_mcp_export_fixes.db")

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


def test_set_background_replaces_and_layers():
    async def _run():
        from database import init_db
        init_db()

        sid = "fix_bg_session_1"
        creative_state.delete_session(sid)
        await _call(sid, "createCreative", {"width": 1080, "height": 1350})

        r1 = await _call(sid, "setBackground", {
            "type": "gradient", "value": "linear-gradient(150deg, #000, #333)",
        })
        assert r1["elementCount"] == 1
        assert r1["componentId"] == "bg_1"
        state = creative_state.get_session(sid)
        assert state.elements[0]["zIndex"] < 100

        # Segunda chamada substitui, não empilha
        r2 = await _call(sid, "setBackground", {
            "type": "solid", "value": "#FFFFFF",
        })
        assert r2["elementCount"] == 1
        assert r2["componentId"] == "bg_2"
        state = creative_state.get_session(sid)
        assert len(state.elements) == 1
        assert state.elements[0]["backgroundColor"] == "#FFFFFF"

        # Imagem também substitui
        r3 = await _call(sid, "setBackground", {
            "type": "image", "value": "https://exemplo.com/foto.jpg",
        })
        assert r3["elementCount"] == 1
        state = creative_state.get_session(sid)
        assert state.elements[0]["type"] == "image"
        assert state.elements[0]["src"] == "https://exemplo.com/foto.jpg"

        # Retângulo parcial NÃO é tratado como background
        await _call(sid, "addRect", {
            "x": 10, "y": 10, "width": 300, "height": 300, "bgColor": "#ff0000",
        })
        r4 = await _call(sid, "setBackground", {
            "type": "solid", "value": "#000000",
        })
        assert r4["elementCount"] == 2  # bg + rect parcial

    asyncio.run(_run())


def test_estimate_text_width_multiline_and_margin():
    from mcp.new_server.creative_state import estimate_text_width

    # Multilinha: usa a maior linha, não a soma (não estoura o canvas)
    w = estimate_text_width("Linha curta\nLINHA BEM MAIS LONGA AQUI", 66)
    assert w < 1500  # antes dava 1509 em canvas de 1080
    long_line = "LINHA BEM MAIS LONGA AQUI"
    assert w == estimate_text_width(long_line, 66)

    # Margem conservadora: nunca menor que a média antiga (não corta)
    single = "WWWWWWWWWW"
    assert estimate_text_width(single, 66) > len(single) * 66 * 0.6

    # letter-spacing entra no cálculo
    assert estimate_text_width("ABC", 40, letter_spacing=5) > estimate_text_width("ABC", 40)


def test_export_creative_creates_then_updates_same_project():
    async def _run():
        from database import init_db, get_connection
        init_db()
        from services import user_service

        user = user_service.create_user("exportfix@test.com", "secret123", "Export Fix")

        with patch("services.screenshot_service.get_screenshot_service", return_value=_FakeScreenshot()):
            sid = "fix_export_session_1"
            await _call(sid, "createCreative", {"width": 1080, "height": 1080}, user["id"])
            await _call(sid, "addRect", {
                "x": 0, "y": 0, "width": 1080, "height": 1080, "bgColor": "#0F172A",
            }, user["id"])

            r1 = await _call(sid, "exportCreative", {}, user["id"])
            assert r1.get("savedProjectId")
            first_id = r1["savedProjectId"]

            # Export seguinte atualiza o MESMO projeto
            r2 = await _call(sid, "exportCreative", {}, user["id"])
            assert r2["savedProjectId"] == first_id

        conn = get_connection()
        total = conn.execute(
            "SELECT COUNT(*) AS n FROM projects WHERE user_id = ?", (user["id"],)
        ).fetchone()["n"]
        conn.close()
        assert total == 1

    asyncio.run(_run())


def test_exporter_respects_object_fit():
    from exporters.html_exporter import generate_html

    project = {
        "name": "Teste",
        "canvas": {"width": 1080, "height": 1080},
        "elements": [
            {
                "id": "img_1", "type": "image",
                "src": "/uploads/images/a.jpg", "x": 0, "y": 0,
                "width": 100, "height": 100, "zIndex": 1,
                "objectFit": "contain",
            },
        ],
    }
    html = generate_html(project)
    assert 'object-fit: contain' in html


if __name__ == "__main__":
    test_estimate_text_width_multiline_and_margin()
    test_set_background_replaces_and_layers()
    test_export_creative_creates_then_updates_same_project()
    test_exporter_respects_object_fit()
    print("OK: testes de export fixes")
