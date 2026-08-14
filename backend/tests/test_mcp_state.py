"""
Testa o isolamento de estado por createCreative e a geometria do stats card.
"""
import sys
import os
import json
import asyncio

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from mcp.new_server.server import component_mcp_server
from mcp.new_server import creative_state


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


def test_create_creative_resets_state():
    async def _run():
        sid = "state_reset_session"
        creative_state.delete_session(sid)
        r = await _call(sid, "createCreative", {"width": 1080, "height": 1080})
        assert r["elementCount"] == 0

        r = await _call(sid, "addRect", {
            "x": 0, "y": 0, "width": 100, "height": 100, "bgColor": "#000000",
        })
        assert r["elementCount"] == 1

        r = await _call(sid, "addHeadline", {
            "text": "Oi", "x": 10, "y": 10, "fontSize": 24, "color": "#FFFFFF",
        })
        assert r["elementCount"] == 2

        r = await _call(sid, "createCreative", {"width": 720, "height": 1280})
        assert r["elementCount"] == 0
        assert r["canvas"] == {"width": 720, "height": 1280}

        state = creative_state.get_session(sid)
        assert state is not None
        assert state.elements == []
        assert state.next_ids == {}
        assert state.layer_counters == {}

    asyncio.run(_run())


def test_stats_card_geometry():
    async def _run():
        sid = "stats_card_session"
        creative_state.delete_session(sid)
        await _call(sid, "createCreative", {"width": 1080, "height": 1080})

        r = await _call(sid, "createStatsCard", {
            "stat": "+500", "label": "CLIENTES", "x": 100, "y": 200, "width": 280,
        })
        assert r["type"] == "stats_card"
        assert len(r["componentIds"]) == 3

        state = creative_state.get_session(sid)
        by_id = {el["id"]: el for el in state.elements}

        glass = by_id[r["componentIds"][0]]
        stat_el = by_id[r["componentIds"][1]]
        label_el = by_id[r["componentIds"][2]]

        assert glass["type"] == "container"
        assert glass["children"] == [stat_el["id"], label_el["id"]]

        pad = 20
        content_w = glass["width"] - 2 * pad
        assert stat_el["width"] == content_w
        assert label_el["width"] == content_w
        assert stat_el["x"] == glass["x"] + pad
        assert label_el["x"] == glass["x"] + pad

        glass_center = glass["x"] + glass["width"] / 2
        assert stat_el["x"] + stat_el["width"] / 2 == glass_center
        assert label_el["x"] + label_el["width"] / 2 == glass_center

    asyncio.run(_run())
