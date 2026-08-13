import json
import os
import asyncio
import logging
from typing import Any
from collections.abc import AsyncGenerator

from .tool_defs import TOOL_DEFINITIONS
from .creative_state import get_or_create_session, get_session, delete_session, cleanup_expired_sessions
from .handlers import TOOL_HANDLERS
from .bundles import BUNDLE_HANDLERS

logger = logging.getLogger("mcp.new_server")

ALL_HANDLERS = {**TOOL_HANDLERS, **BUNDLE_HANDLERS}

NO_STATE_TOOLS = {"createCreative", "getDesignGuide"}


class ComponentMCPServer:
    def __init__(self):
        self.sessions: dict[str, asyncio.Queue] = {}
        self.session_info: dict[str, dict] = {}

    def _make_jsonrpc_response(self, req_id: Any, result: Any = None, error: Any = None) -> str:
        resp: dict = {"jsonrpc": "2.0", "id": req_id}
        if error:
            resp["error"] = error
        else:
            resp["result"] = result
        return json.dumps(resp)

    async def handle_sse(self, user_id: str | None = None) -> AsyncGenerator[bytes, None]:
        session_id = os.urandom(8).hex()
        self.sessions[session_id] = asyncio.Queue()
        self.session_info[session_id] = {"initialized": False, "client": {}, "user_id": user_id}
        message_url = f"/mcp/message/{session_id}"
        yield f"event: endpoint\ndata: {message_url}\n\n".encode()

        try:
            while True:
                try:
                    response = await asyncio.wait_for(
                        self.sessions[session_id].get(), timeout=30
                    )
                    yield f"data: {response}\n\n".encode()
                except asyncio.TimeoutError:
                    yield b": keepalive\n\n"
        except asyncio.CancelledError:
            pass
        finally:
            self.sessions.pop(session_id, None)
            self.session_info.pop(session_id, None)
            delete_session(session_id)

    async def handle_message(self, session_id: str, body: bytes, user_id: str | None = None):
        try:
            msg = json.loads(body)
        except json.JSONDecodeError:
            return

        if user_id:
            info = self.session_info.setdefault(session_id, {"initialized": False, "client": {}, "user_id": user_id})
            info["user_id"] = user_id

        req_id = msg.get("id")
        method = msg.get("method")
        is_notification = req_id is None

        if method == "initialize":
            params = msg.get("params", {})
            client_version = params.get("protocolVersion", "2025-03-26")
            response = self._make_jsonrpc_response(
                req_id,
                {
                    "protocolVersion": client_version,
                    "capabilities": {"tools": {}},
                    "serverInfo": {
                        "name": "html-creative-builder-component",
                        "version": "2.2.0",
                    },
                },
            )
            self.session_info[session_id] = {"initialized": True, "client": params.get("clientInfo", {})}

        elif method == "notifications/initialized":
            if session_id in self.session_info:
                self.session_info[session_id]["initialized"] = True
            if is_notification:
                return

        elif method == "tools/list":
            response = self._make_jsonrpc_response(req_id, {"tools": TOOL_DEFINITIONS})

        elif method == "tools/call":
            params = msg.get("params", {})
            tool_name = params.get("name")
            arguments = params.get("arguments", {})

            try:
                state = get_session(session_id)

                handler = ALL_HANDLERS.get(tool_name)
                if handler is None:
                    raise ValueError(f"Ferramenta desconhecida: {tool_name}")

                if state is not None:
                    s = state
                else:
                    s = get_or_create_session(session_id)

                if user_id:
                    s.user_id = user_id

                if asyncio.iscoroutinefunction(handler):
                    result = await handler(s, arguments)
                else:
                    result = handler(s, arguments)

                content = {
                    "type": "text",
                    "text": json.dumps(result, ensure_ascii=False),
                }
                response = self._make_jsonrpc_response(req_id, {"content": [content]})

            except Exception as e:
                logger.exception(f"Tool call error: {e}")
                response = self._make_jsonrpc_response(
                    req_id,
                    error={"code": -32000, "message": str(e)},
                )

        else:
            if is_notification:
                return
            response = self._make_jsonrpc_response(
                req_id,
                error={"code": -32601, "message": f"Method not found: {method}"},
            )

        if session_id in self.sessions and req_id is not None:
            await self.sessions[session_id].put(response)
        return response


component_mcp_server = ComponentMCPServer()
