import sys
import os
import json
import asyncio

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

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


async def test():
    print("=" * 60)
    print("TESTE: getDesignGuide")
    print("=" * 60)

    sid = "design_test"

    print("\n1. getDesignGuide() — full guide")
    r = await call_tool(sid, "getDesignGuide", {})
    guide = r["guide"]
    print(f"   Length: {len(guide)} chars")
    assert "Senior Creative Designer" in guide
    assert "Princípios Premium" in guide
    assert "Anti-Patterns" in guide
    assert "Instagram Feed" in guide

    print("\n2. getDesignGuide(focus='typography')")
    r = await call_tool(sid, "getDesignGuide", {"focus": "typography"})
    guide = r["guide"]
    print(f"   Length: {len(guide)} chars")
    assert "Tipografia" in guide
    assert "Inter" in guide

    print("\n3. getDesignGuide(focus='color')")
    r = await call_tool(sid, "getDesignGuide", {"focus": "color"})
    guide = r["guide"]
    print(f"   Length: {len(guide)} chars")
    assert "70/20/10" in guide

    print("\n4. getDesignGuide(focus='platforms')")
    r = await call_tool(sid, "getDesignGuide", {"focus": "platforms"})
    guide = r["guide"]
    print(f"   Length: {len(guide)} chars")
    assert "Instagram Story" in guide
    assert "Facebook Banner" in guide

    print("\n5. Chama sem createCreative primeiro (deve funcionar)")
    r = await call_tool(sid, "getDesignGuide", {"focus": "principles"})
    assert r is not None
    print("   OK — getDesignGuide funciona sem criativo ativo")

    print("\n6. createCreative + getDesignGuide (deve funcionar)")
    r = await call_tool(sid, "createCreative", {"width": 1080, "height": 1080})
    assert r is not None
    r = await call_tool(sid, "getDesignGuide", {"focus": "antipatterns"})
    assert r is not None
    print("   OK — funciona com criativo ativo também")

    print("\n✓ Todos os testes de getDesignGuide passaram!")


if __name__ == "__main__":
    asyncio.run(test())
