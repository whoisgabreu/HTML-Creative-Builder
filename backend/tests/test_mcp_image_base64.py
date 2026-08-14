"""
Testa as tools de imagem base64 (addImageFromBase64) e a robustez de
addImage/setBackground para base64 e Data URL.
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
database.DB_PATH = os.path.join(_tmp_dir, "test_mcp_image.db")

from mcp.new_server.server import component_mcp_server
from mcp.new_server import creative_state
from mcp.new_server import handlers

PNG_B64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
PNG_DATA_URL = f"data:image/png;base64,{PNG_B64}"
SVG_B64 = "PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSJyZWQiLz48L3N2Zz4="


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


def _file_exists(url: str) -> bool:
    if not url.startswith("/uploads/images/"):
        return False
    fname = os.path.basename(url)
    uploads_root = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
    return os.path.isfile(os.path.join(uploads_root, "images", fname))


def test_add_image_from_base64():
    async def _run():
        from database import init_db
        init_db()

        sid = "img_session_1"
        creative_state.delete_session(sid)
        await _call(sid, "createCreative", {"width": 1080, "height": 1080})

        # Base64 crua
        r = await _call(sid, "addImageFromBase64", {
            "data": PNG_B64, "x": 10, "y": 20, "width": 200, "height": 150,
        })
        assert r["elementCount"] == 1
        state = creative_state.get_session(sid)
        el = state.elements[0]
        assert el["type"] == "image"
        assert el["src"].startswith("/uploads/images/")
        assert el["src"].endswith(".png")
        assert _file_exists(el["src"])
        assert el["x"] == 10 and el["y"] == 20
        assert el["width"] == 200 and el["height"] == 150
        assert el["objectFit"] == "cover"

        # Data URL
        r2 = await _call(sid, "addImageFromBase64", {
            "data": PNG_DATA_URL, "x": 50, "y": 50, "width": 100, "height": 100,
        })
        assert r2["elementCount"] == 2
        state = creative_state.get_session(sid)
        el2 = state.elements[1]
        assert el2["src"].startswith("/uploads/images/") and el2["src"].endswith(".png")

        # MIME explícito + SVG
        r3 = await _call(sid, "addImageFromBase64", {
            "data": SVG_B64, "mimeType": "image/svg+xml",
            "x": 0, "y": 0, "width": 50, "height": 50,
        })
        state = creative_state.get_session(sid)
        el3 = state.elements[2]
        assert el3["src"].endswith(".svg")

    asyncio.run(_run())


def test_add_image_and_set_background_convert_base64():
    async def _run():
        from database import init_db
        init_db()

        sid = "img_session_2"
        creative_state.delete_session(sid)
        await _call(sid, "createCreative", {"width": 1080, "height": 1080})

        # addImage com base64 crua no src → converte
        r = await _call(sid, "addImage", {
            "src": PNG_B64, "x": 0, "y": 0, "width": 300, "height": 300,
        })
        assert r["elementCount"] == 1
        state = creative_state.get_session(sid)
        assert state.elements[0]["src"].startswith("/uploads/images/")

        # addImage com URL pública → mantém
        r2 = await _call(sid, "addImage", {
            "src": "https://exemplo.com/foto.png", "x": 0, "y": 0, "width": 100, "height": 100,
        })
        state = creative_state.get_session(sid)
        assert state.elements[1]["src"] == "https://exemplo.com/foto.png"

        # addImage com base64 inválida → mantém como veio (sem quebrar)
        r3 = await _call(sid, "addImage", {
            "src": "nao-eh-base64!!!", "x": 0, "y": 0, "width": 100, "height": 100,
        })
        state = creative_state.get_session(sid)
        assert state.elements[2]["src"] == "nao-eh-base64!!!"

        # setBackground com Data URL → converte
        r4 = await _call(sid, "setBackground", {"type": "image", "value": PNG_DATA_URL})
        assert r4["elementCount"] == 4
        state = creative_state.get_session(sid)
        bg = state.elements[3]
        assert bg["src"].startswith("/uploads/images/") and bg["width"] == 1080

    asyncio.run(_run())


def test_add_image_from_base64_errors():
    async def _run():
        from database import init_db
        init_db()

        sid = "img_session_3"
        creative_state.delete_session(sid)
        await _call(sid, "createCreative", {"width": 1080, "height": 1080})

        args = {"data": PNG_B64, "x": 0, "y": 0, "width": 10, "height": 10}

        # Base64 inválido
        msg = await _call(sid, "addImageFromBase64", {**args, "data": "%%%nao-base64%%%"}, expect_error=True)
        assert "Base64 inválido" in msg

        # Base64 de algo que não é imagem (texto)
        msg = await _call(sid, "addImageFromBase64", {**args, "data": "SGVsbG8gV29ybGQ="}, expect_error=True)
        assert "não suportada" in msg or "inválido" in msg

        # MIME não suportado
        msg = await _call(sid, "addImageFromBase64", {**args, "mimeType": "image/tiff"}, expect_error=True)
        assert "não suportado" in msg

        # Limite de tamanho (patch para limite minúsculo)
        with patch.object(handlers, "_IMAGE_MAX_BYTES", 32):
            msg = await _call(sid, "addImageFromBase64", {**args}, expect_error=True)
            assert "muito grande" in msg

    asyncio.run(_run())


def test_export_html_has_image_url():
    async def _run():
        from database import init_db
        init_db()

        sid = "img_session_4"
        creative_state.delete_session(sid)
        await _call(sid, "createCreative", {"width": 1080, "height": 1080})
        await _call(sid, "addImageFromBase64", {"data": PNG_B64, "x": 0, "y": 0, "width": 100, "height": 100})

        with patch("services.screenshot_service.get_screenshot_service",
                   return_value=type("Fake", (), {"ready": True,
                     "render": lambda self, html, w, h: __import__("asyncio").sleep(0) or (b"FAKEPNG", []),
                     "html_to_png": lambda self, html, w, h: __import__("asyncio").sleep(0) or b"FAKEPNG"})()):
            r = await _call(sid, "exportCreative", {})
        state = creative_state.get_session(sid)
        src = state.elements[0]["src"]
        assert f'src="{src}"' in r["html"]
        exported = r["json"]["elements"]
        image_el = next(e for e in exported if e.get("type") == "image")
        assert image_el["src"] == src
        assert not image_el["src"].startswith("data:")

    asyncio.run(_run())
