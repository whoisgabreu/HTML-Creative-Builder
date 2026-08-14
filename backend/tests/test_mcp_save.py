"""
Testa que exportCreative, chamado via MCP com a chave de um usuário,
salva o criativo na biblioteca daquele usuário.
"""
import sys
import os
import json
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import database

_tmp_dir = tempfile.mkdtemp()
database.DB_PATH = os.path.join(_tmp_dir, "test_mcp.db")

from unittest.mock import patch

from mcp.new_server.server import component_mcp_server


class _FakeScreenshot:
    ready = True

    async def render(self, html, w, h):
        return b"FAKEPNG", []

    async def html_to_png(self, html, w, h):
        return b"FAKEPNG"


async def _call(session_id, name, arguments, user_id=None):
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
    assert "error" not in data, data
    return json.loads(data["result"]["content"][0]["text"])


async def _run():
    from database import init_db
    init_db()

    from services import user_service

    user = user_service.create_user("mcp_user@test.com", "secret123", "MCP User")

    with patch("services.screenshot_service.get_screenshot_service", return_value=_FakeScreenshot()):
        sid = "mcp_session_1"
        r = await _call(sid, "createCreative", {"width": 1080, "height": 1080}, user["id"])
        assert r["elementCount"] == 0
        r = await _call(sid, "addRect", {
            "x": 0, "y": 0, "width": 1080, "height": 1080, "bgColor": "#0F172A",
        }, user["id"])
        assert r["elementCount"] == 1

        r = await _call(sid, "exportCreative", {}, user["id"])
        assert r.get("savedToLibrary") is True, r
        assert r.get("savedProjectId")
        assert r.get("pngUrl", "").endswith(".png")

        # Confere que foi salvo como projeto do usuário
        from database import get_connection
        conn = get_connection()
        row = conn.execute("SELECT * FROM projects WHERE id = ?", (r["savedProjectId"],)).fetchone()
        conn.close()
        assert row is not None
        assert row["user_id"] == user["id"]
        data = json.loads(row["data"])
        assert len(data["elements"]) >= 2

        # PNG persistido em disco
        png_path = os.path.join(
            os.path.dirname(__file__), "..", "uploads", "creatives",
            user["id"], f"{r['savedProjectId']}.png",
        )
        assert os.path.exists(png_path)
        assert open(png_path, "rb").read() == b"FAKEPNG"

        print("OK: exportCreative salvou criativo na biblioteca do usuário")


if __name__ == "__main__":
    import asyncio
    asyncio.run(_run())
