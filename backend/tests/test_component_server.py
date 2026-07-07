"""
Teste de fluxo completo do novo MCP Component Server.
Simula as chamadas JSON-RPC que a IA faria.
"""
import sys
import os
import json
import asyncio

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
os.environ["MCP_ACCESS_TOKEN"] = "test"

from mcp.new_server.server import component_mcp_server


async def call_tool(session_id: str, name: str, arguments: dict) -> dict:
    msg = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {"name": name, "arguments": arguments},
    }
    resp = await component_mcp_server.handle_message(session_id, json.dumps(msg).encode())
    data = json.loads(resp)
    if "error" in data:
        print(f"  ERROR: {data['error']}")
        return None
    return json.loads(data["result"]["content"][0]["text"])


async def test_full_flow():
    print("=" * 60)
    print("TESTE: Fluxo completo de criação de criativo")
    print("=" * 60)

    session_id = "test_session_123"

    print("\n1. createCreative(1080, 1080, 'advocacia')")
    r = await call_tool(session_id, "createCreative", {
        "width": 1080, "height": 1080, "paletteId": "advocacia"
    })
    print(f"   -> {r}")
    assert r is not None
    assert r["elementCount"] == 0

    print("\n2. setBackground('gradient', 'linear-gradient(150deg, #12121C, #1B1B2F, #23233D)')")
    r = await call_tool(session_id, "setBackground", {
        "type": "gradient",
        "value": "linear-gradient(150deg, #12121C, #1B1B2F, #23233D)",
    })
    print(f"   -> {r}")
    assert r["elementCount"] == 1

    print("\n3. addGlow('#C5A55A', -200, -200, 600, 600, 50, 0.12, 'screen')")
    r = await call_tool(session_id, "addGlow", {
        "color": "#C5A55A", "x": -200, "y": -200,
        "width": 600, "height": 600, "blur": 50, "opacity": 0.12, "blendMode": "screen",
    })
    print(f"   -> {r}")
    glow_id = r["componentId"]

    print("\n4. addHeadline('DIREITO QUE', 70, 190, 54, 800, '#FFFFFF')")
    r = await call_tool(session_id, "addHeadline", {
        "text": "DIREITO QUE", "x": 70, "y": 190,
        "fontSize": 54, "fontWeight": 800, "color": "#FFFFFF",
    })
    print(f"   -> {r}")
    hl_id = r["componentId"]

    print("\n5. addHeadline('PROTEGE', 70, 250, 54, 800, '#E8D4A0', 'Inter', -1.5, 'left')")
    r = await call_tool(session_id, "addHeadline", {
        "text": "PROTEGE", "x": 70, "y": 250,
        "fontSize": 54, "fontWeight": 800, "color": "#E8D4A0",
        "fontFamily": "Inter", "letterSpacing": -1.5, "textAlign": "left",
        "textShadow": "0 0 20px rgba(197,165,90,0.3)",
    })
    print(f"   -> {r}")

    print("\n6. addButton('AGENDAR CONSULTA →', 70, 730, 310, 56, ...)")
    r = await call_tool(session_id, "addButton", {
        "text": "AGENDAR CONSULTA →", "x": 70, "y": 730,
        "width": 310, "height": 56,
        "bgColor": "linear-gradient(135deg, #E8D4A0, #C5A55A)",
        "textColor": "#1B1B2F",
        "fontSize": 13, "fontWeight": 700, "borderRadius": 28, "btnType": "premium",
        "letterSpacing": 1,
    })
    print(f"   -> {r}")

    print("\n7. addParagraph('Soluções jurídicas sólidas para...', 70, 365, 380, 16, 'rgba(255,255,255,0.6)')")
    r = await call_tool(session_id, "addParagraph", {
        "text": "Soluções jurídicas sólidas para empresas e indivíduos.",
        "x": 70, "y": 365, "width": 380,
        "fontSize": 16, "color": "rgba(255,255,255,0.6)",
    })
    print(f"   -> {r}")

    print("\n8. updateElement(hl_id, novas props)")
    r = await call_tool(session_id, "updateElement", {
        "componentId": hl_id,
        "element": {
            "type": "text",
            "content": "DIREITO QUE PROTEGE",
            "x": 70, "y": 190,
            "width": 600, "height": 60,
            "fontFamily": "Inter", "fontSize": 56,
            "fontWeight": 800, "color": "#FFFFFF",
            "textAlign": "left", "letterSpacing": -1.5, "lineHeight": 1,
        },
    })
    print(f"   -> {r}")

    print("\n9. exportCreative()")
    r = await call_tool(session_id, "exportCreative", {})
    print(f"   -> elementCount: {r['elementCount']}")
    print(f"   -> json: {type(r['json']).__name__}")
    print(f"   -> html length: {len(r['html'])} chars")
    print(f"   -> png: {'present' if r['png'] else 'empty'}")
    assert r["json"] is not None
    assert len(r["html"]) > 100
    print("\n✓ Fluxo completo OK!")


async def test_bundles():
    print("\n" + "=" * 60)
    print("TESTE: Bundles")
    print("=" * 60)

    session_id = "test_bundles_456"

    r = await call_tool(session_id, "createCreative", {
        "width": 1080, "height": 1080, "paletteId": "tecnologia"
    })
    print(f"   createCreative -> {r['elementCount']} elements")

    r = await call_tool(session_id, "setBackground", {
        "type": "solid", "value": "#0F172A",
    })
    print(f"   setBackground -> {r['elementCount']} elements")

    r = await call_tool(session_id, "createHero", {
        "headline": "Tecnologia que\\nacelera decisões.",
        "sub": "Conecte dados e inteligência artificial.",
        "cta": "COMEÇAR AGORA",
        "style": "dark",
    })
    print(f"   createHero -> {r}")
    assert r["elementCount"] > 3

    r = await call_tool(session_id, "exportCreative", {})
    print(f"   exportCreative -> {r['elementCount']} elements total")
    print(f"   html: {len(r['html'])} chars")
    assert r["elementCount"] > 5
    print("\n✓ Bundles OK!")


async def test_modifiers():
    print("\n" + "=" * 60)
    print("TESTE: Modificadores")
    print("=" * 60)

    session_id = "test_mods_789"

    r = await call_tool(session_id, "createCreative", {"width": 1080, "height": 1080})
    r = await call_tool(session_id, "addHeadline", {
        "text": "Título Original", "x": 100, "y": 100,
        "fontSize": 48, "color": "#000000",
    })
    cid = r["componentId"]
    print(f"   addHeadline -> {cid}")

    r = await call_tool(session_id, "setText", {"componentId": cid, "content": "Título Modificado"})
    print(f"   setText -> {r}")

    r = await call_tool(session_id, "setElementPosition", {"componentId": cid, "x": 200, "y": 300})
    print(f"   setElementPosition -> {r}")

    r = await call_tool(session_id, "setElementSize", {"componentId": cid, "width": 500, "height": 70})
    print(f"   setElementSize -> {r}")

    r = await call_tool(session_id, "setFont", {
        "componentId": cid, "family": "Poppins", "size": 52, "weight": 700, "color": "#FF0000",
    })
    print(f"   setFont -> {r}")

    r = await call_tool(session_id, "setElementRotation", {"componentId": cid, "degrees": 5})
    print(f"   setElementRotation -> {r}")

    r = await call_tool(session_id, "setElementOpacity", {"componentId": cid, "opacity": 0.8})
    print(f"   setElementOpacity -> {r}")

    r = await call_tool(session_id, "duplicateElement", {"componentId": cid})
    print(f"   duplicateElement -> {r}")
    dup_id = r["componentId"]

    r = await call_tool(session_id, "bringToFront", {"componentId": dup_id})
    print(f"   bringToFront -> {r}")

    r = await call_tool(session_id, "exportCreative", {})
    print(f"   exportCreative -> {r['elementCount']} elements total")
    assert r["elementCount"] >= 2
    print("\n✓ Modificadores OK!")


if __name__ == "__main__":
    asyncio.run(test_full_flow())
    asyncio.run(test_bundles())
    asyncio.run(test_modifiers())
    print("\n" + "=" * 60)
    print("  TODOS OS TESTES PASSARAM!")
    print("=" * 60)
