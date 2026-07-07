import time
import logging
from typing import Any

logger = logging.getLogger("mcp.new_server")

PALETTES = {
    "luxo":       {"id": "luxo",       "name": "Luxo",        "primary": "#0A0A0A",  "secondary": "#C9A84C",  "accent": "#F5E6C8", "text": "#FFFFFF", "background": "#1A1A1A"},
    "tecnologia": {"id": "tecnologia", "name": "Tecnologia",  "primary": "#0A1128",  "secondary": "#0066FF",  "accent": "#00D4FF", "text": "#FFFFFF", "background": "#F0F4FF"},
    "saude":      {"id": "saude",      "name": "Saúde",       "primary": "#FFFFFF",  "secondary": "#00897B",  "accent": "#26A69A", "text": "#263238", "background": "#F5F5F5"},
    "advocacia":  {"id": "advocacia",  "name": "Advocacia",   "primary": "#1B1B2F",  "secondary": "#C5A55A",  "accent": "#2B2B45", "text": "#F5F0E8", "background": "#E8E0D0"},
    "imobiliaria":{"id": "imobiliaria","name": "Imobiliária", "primary": "#1A1A2E",  "secondary": "#E94560",  "accent": "#0F3460", "text": "#FFFFFF", "background": "#16213E"},
    "marketing":  {"id": "marketing",  "name": "Marketing",   "primary": "#0D0D0D",  "secondary": "#FF3366",  "accent": "#00E5FF", "text": "#FFFFFF", "background": "#1A1A1A"},
}

CANVAS_PRESETS = {
    "instagram_post":      (1080, 1080),
    "instagram_feed":      (1080, 1350),
    "instagram_story":     (1080, 1920),
    "facebook_banner":     (1200, 628),
    "hero_desktop":        (1920, 1080),
}

ID_PREFIXES = {
    "rect": "rect", "circle": "circle", "ellipse": "ellipse", "triangle": "triangle",
    "ring": "ring", "line": "line", "glow": "glow", "overlay": "overlay",
    "frame": "frame", "container": "container", "headline": "headline",
    "paragraph": "paragraph", "badge": "badge", "button": "btn",
    "image": "img", "path": "path",
}


class CreativeState:
    def __init__(self, width: int = 1080, height: int = 1080, palette_id: str | None = None):
        self.canvas: dict[str, int] = {"width": width, "height": height}
        self.palette_id: str | None = palette_id
        self.elements: list[dict[str, Any]] = []
        self.next_ids: dict[str, int] = {}
        self.z_counter: int = 1
        self.created_at: float = time.time()
        self.last_access: float = time.time()

    def _next_id(self, type_key: str) -> str:
        prefix = ID_PREFIXES.get(type_key, "el")
        self.next_ids[type_key] = self.next_ids.get(type_key, 1)
        nid = self.next_ids[type_key]
        self.next_ids[type_key] = nid + 1
        return f"{prefix}_{nid}"

    def _next_z(self) -> int:
        z = self.z_counter
        self.z_counter += 1
        return z

    def add_element(self, type_key: str, element: dict[str, Any]) -> str:
        element["id"] = self._next_id(type_key)
        element["zIndex"] = self._next_z()
        self.elements.append(element)
        return element["id"]

    def get_element(self, component_id: str) -> dict[str, Any] | None:
        for el in self.elements:
            if el.get("id") == component_id:
                return el
        return None

    def remove_element(self, component_id: str) -> bool:
        for i, el in enumerate(self.elements):
            if el.get("id") == component_id:
                self.elements.pop(i)
                return True
        return False

    def update_element(self, component_id: str, updates: dict[str, Any]) -> dict[str, Any] | None:
        el = self.get_element(component_id)
        if el is None:
            return None
        el_id = el.get("id")
        el.update(updates)
        el["id"] = el_id
        return el

    def replace_element(self, component_id: str, new_element: dict[str, Any]) -> dict[str, Any] | None:
        el = self.get_element(component_id)
        if el is None:
            return None
        new_element["id"] = component_id
        for i, existing in enumerate(self.elements):
            if existing.get("id") == component_id:
                self.elements[i] = new_element
                return new_element
        return None

    def duplicate_element(self, component_id: str) -> dict[str, Any] | None:
        el = self.get_element(component_id)
        if el is None:
            return None
        import copy
        new_el = copy.deepcopy(el)
        new_el["id"] = self._next_id("el")
        new_el["zIndex"] = self._next_z()
        name = new_el.get("name", "")
        if name:
            new_el["name"] = f"{name} (cópia)"
        self.elements.append(new_el)
        return new_el

    def max_z(self) -> int:
        if not self.elements:
            return 0
        return max(el.get("zIndex", 1) for el in self.elements)

    def min_z(self) -> int:
        if not self.elements:
            return 0
        return min(el.get("zIndex", 1) for el in self.elements)

    def bring_to_front(self, component_id: str) -> bool:
        el = self.get_element(component_id)
        if el is None:
            return False
        max_z = self.max_z()
        el["zIndex"] = max_z + 1
        return True

    def send_to_back(self, component_id: str) -> bool:
        el = self.get_element(component_id)
        if el is None:
            return False
        min_z = self.min_z()
        el["zIndex"] = min_z - 1
        return True

    def element_count(self) -> int:
        return len(self.elements)

    def touch(self):
        self.last_access = time.time()

    def to_project_json(self, name: str = "Creative Export") -> dict[str, Any]:
        sorted_elements = sorted(self.elements, key=lambda e: e.get("zIndex", 1))
        clip_container = {
            "id": "clip",
            "type": "container",
            "x": 0, "y": 0,
            "width": self.canvas["width"],
            "height": self.canvas["height"],
            "overflowHidden": True,
            "locked": True,
            "backgroundColor": "transparent",
            "borderWidth": 0,
            "padding": 0,
            "children": [el["id"] for el in sorted_elements],
        }
        palette_data = PALETTES.get(self.palette_id) if self.palette_id else None
        return {
            "id": "creative_export",
            "name": name,
            "canvas": dict(self.canvas),
            "elements": [clip_container] + sorted_elements,
            "palette": palette_data,
        }


SESSION_TTL: float = 1800.0
sessions: dict[str, CreativeState] = {}


def get_or_create_session(session_id: str, width: int = 1080, height: int = 1080, palette_id: str | None = None) -> CreativeState:
    if session_id not in sessions:
        sessions[session_id] = CreativeState(width, height, palette_id)
    else:
        sessions[session_id].touch()
    return sessions[session_id]


def get_session(session_id: str) -> CreativeState | None:
    state = sessions.get(session_id)
    if state:
        state.touch()
    return state


def delete_session(session_id: str):
    sessions.pop(session_id, None)


def cleanup_expired_sessions():
    now = time.time()
    expired = [sid for sid, state in sessions.items() if now - state.last_access > SESSION_TTL]
    for sid in expired:
        del sessions[sid]
        logger.info(f"Session {sid} expired and cleaned up")
