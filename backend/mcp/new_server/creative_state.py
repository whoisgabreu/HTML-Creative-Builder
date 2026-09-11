import time
import logging
import math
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
    "image": "img", "path": "path", "background": "bg",
}

LAYER_MAP = {
    "background": 0,
    "decorative": 1,
    "content":    2,
    "text":       3,
    "action":     4,
    "overlay":    5,
}

TYPE_TO_LAYER = {
    "background": "background",
    "rect": "content", "glow": "decorative", "line": "decorative",
    "ellipse": "content", "circle": "content", "triangle": "content",
    "ring": "content", "frame": "content", "container": "content",
    "image": "content", "path": "content",
    "headline": "text", "paragraph": "text",
    "badge": "action", "btn": "action",
    "overlay": "overlay",
}

LAYER_DESCRIPTIONS = {
    "background": "Fundo do canvas (setBackground). Deve ser o primeiro elemento.",
    "decorative": "Efeitos visuais: glows, linhas de grid, elementos decorativos.",
    "content":    "Elementos estruturais: retangulos, circulos, containers, imagens, paths.",
    "text":       "Textos: headlines, paragrafos. Podem compartilhar a camada sem sobrepor.",
    "action":     "Elementos de acao: badges, botoes. Ultima camada antes de overlays.",
    "overlay":    "Sobreposicoes com blend mode. Ficam acima de tudo.",
}


class CreativeState:
    def __init__(self, width: int = 1080, height: int = 1080, palette_id: str | None = None,
                 user_id: str | None = None):
        self.canvas: dict[str, int] = {"width": width, "height": height}
        self.palette_id: str | None = palette_id
        self.user_id: str | None = user_id
        self.name: str | None = None
        self.project_id: str | None = None
        self.elements: list[dict[str, Any]] = []
        self.frames: list[dict[str, Any]] = []
        self.current_frame: str | None = None  # None = artboard raiz
        self.next_ids: dict[str, int] = {}
        self.layer_counters: dict[str, int] = {}
        self.created_at: float = time.time()
        self.last_access: float = time.time()

    # === Artboards (frames) ===

    @staticmethod
    def _frame_layout(frames: list[dict[str, Any]], root_w: int, root_h: int,
                      gap: int = 80, max_row_width: int = 4800) -> list[dict[str, Any]]:
        """Reposiciona os artboards em fluxo (lado a lado, com quebra de linha)."""
        if not frames:
            return frames
        cursor_x = root_w + gap
        cursor_y = 0
        row_height = root_h
        laid = []
        for f in frames:
            if cursor_x > 0 and cursor_x + f.get("width", 1080) > max_row_width:
                cursor_x = 0
                cursor_y += row_height + gap
                row_height = 0
            laid.append({**f, "x": cursor_x, "y": cursor_y})
            cursor_x += f.get("width", 1080) + gap
            row_height = max(row_height, f.get("height", 1080))
        return laid

    def active_frame_id(self) -> str | None:
        return self.current_frame

    def get_frame(self, frame_id: str) -> dict[str, Any] | None:
        for f in self.frames:
            if f.get("id") == frame_id:
                return f
        return None

    def add_frame(self, width: int | None = None, height: int | None = None,
                  name: str | None = None) -> dict[str, Any]:
        import uuid
        frame_id = str(uuid.uuid4())
        w = int(width or self.canvas["width"])
        h = int(height or self.canvas["height"])
        frame = {
            "id": frame_id,
            "name": name or f"Painel {len(self.frames) + 1}",
            "x": 0, "y": 0,
            "width": w, "height": h,
        }
        self.frames = self._frame_layout(
            [*self.frames, frame], self.canvas["width"], self.canvas["height"]
        )
        self.current_frame = frame_id
        return frame

    def set_active_frame(self, frame_id: str | None) -> bool:
        if frame_id in (None, "", "root"):
            self.current_frame = None
            return True
        if self.get_frame(frame_id) is None:
            return False
        self.current_frame = frame_id
        return True

    def remove_frame(self, frame_id: str) -> bool:
        before = len(self.frames)
        self.frames = [f for f in self.frames if f.get("id") != frame_id]
        if len(self.frames) == before:
            return False
        self.frames = self._frame_layout(self.frames, self.canvas["width"], self.canvas["height"])
        self.elements = [el for el in self.elements if el.get("frameId") != frame_id]
        if self.current_frame == frame_id:
            self.current_frame = None
        return True

    def duplicate_frame(self, frame_id: str) -> dict[str, Any] | None:
        import copy
        import uuid
        source = self.get_frame(frame_id) if frame_id else None
        if frame_id and source is None:
            return None
        if source is None:
            source = {
                "id": None,
                "name": self.name or "Painel",
                "width": self.canvas["width"],
                "height": self.canvas["height"],
            }
        new_id = str(uuid.uuid4())
        new_frame = {
            "id": new_id,
            "name": f"{source.get('name', 'Painel')} cópia",
            "x": 0, "y": 0,
            "width": source.get("width", self.canvas["width"]),
            "height": source.get("height", self.canvas["height"]),
        }
        self.frames = self._frame_layout(
            [*self.frames, new_frame], self.canvas["width"], self.canvas["height"]
        )
        src_id = source.get("id")  # None = raiz
        src_elements = [el for el in self.elements if el.get("frameId") == src_id]
        id_map: dict[str, str] = {}
        for el in src_elements:
            id_map[el["id"]] = self._next_id("el")
        for el in src_elements:
            copy_el = copy.deepcopy(el)
            copy_el["id"] = id_map[el["id"]]
            copy_el["frameId"] = new_id
            self.elements.append(copy_el)
        self.current_frame = new_id
        return new_frame

    def rename_frame(self, frame_id: str, name: str) -> bool:
        frame = self.get_frame(frame_id)
        if frame is None:
            return False
        frame["name"] = name
        return True

    def resize_frame(self, frame_id: str, width: int, height: int) -> bool:
        frame = self.get_frame(frame_id)
        if frame is None:
            return False
        frame["width"] = max(16, int(width))
        frame["height"] = max(16, int(height))
        self.frames = self._frame_layout(self.frames, self.canvas["width"], self.canvas["height"])
        return True

    def frame_elements(self, frame_id: str | None) -> list[dict[str, Any]]:
        if frame_id in (None, "", "root"):
            return [el for el in self.elements if not el.get("frameId")]
        return [el for el in self.elements if el.get("frameId") == frame_id]

    def list_frames(self) -> dict:
        root_count = len(self.frame_elements(None))
        frames = [{
            "id": f.get("id"),
            "name": f.get("name"),
            "width": f.get("width"),
            "height": f.get("height"),
            "x": f.get("x"),
            "y": f.get("y"),
            "elementCount": len(self.frame_elements(f.get("id"))),
            "isActive": self.current_frame == f.get("id"),
        } for f in self.frames]
        return {
            "root": {
                "id": "root",
                "name": self.name or "Raiz",
                "width": self.canvas["width"],
                "height": self.canvas["height"],
                "elementCount": root_count,
                "isActive": self.current_frame is None,
            },
            "frames": frames,
            "activeFrameId": self.current_frame,
            "totalFrames": len(frames) + 1,
        }

    def _next_id(self, type_key: str) -> str:
        prefix = ID_PREFIXES.get(type_key, "el")
        self.next_ids[type_key] = self.next_ids.get(type_key, 1)
        nid = self.next_ids[type_key]
        self.next_ids[type_key] = nid + 1
        return f"{prefix}_{nid}"

    def _next_z(self, type_key: str) -> int:
        layer_name = TYPE_TO_LAYER.get(type_key, "content")
        base = LAYER_MAP.get(layer_name, 2) * 100
        self.layer_counters[layer_name] = self.layer_counters.get(layer_name, 0) + 1
        return base + self.layer_counters[layer_name]

    @staticmethod
    def _rects_overlap(a: dict, b: dict) -> bool:
        ax1, ay1 = a.get("x", 0), a.get("y", 0)
        ax2 = ax1 + a.get("width", 0)
        ay2 = ay1 + a.get("height", 0)
        bx1, by1 = b.get("x", 0), b.get("y", 0)
        bx2 = bx1 + b.get("width", 0)
        by2 = by1 + b.get("height", 0)
        return ax1 < bx2 and ax2 > bx1 and ay1 < by2 and ay2 > by1

    def _check_layer_overlap(self, element: dict) -> list[dict]:
        z = element.get("zIndex", 0)
        layer = z // 100
        eid = element.get("id", "")
        frame_id = element.get("frameId")
        conflicts = []
        for el in self.elements:
            if el.get("id") == eid:
                continue
            # Elementos de artboards diferentes nunca se sobrepõem visualmente
            if el.get("frameId") != frame_id:
                continue
            if el.get("zIndex", 0) // 100 != layer:
                continue
            if self._rects_overlap(element, el):
                conflicts.append({
                    "id": el["id"],
                    "x": el.get("x", 0),
                    "y": el.get("y", 0),
                    "width": el.get("width", 0),
                    "height": el.get("height", 0),
                    "type": el.get("type", ""),
                })
        return conflicts

    def add_element(self, type_key: str, element: dict[str, Any]) -> dict:
        element["id"] = self._next_id(type_key)
        element["zIndex"] = self._next_z(type_key)
        if self.current_frame is not None:
            element["frameId"] = self.current_frame
        else:
            element.pop("frameId", None)
        self.elements.append(element)
        overlaps = self._check_layer_overlap(element)
        return {"id": element["id"], "overlaps": overlaps}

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
        # Preserva o artboard do elemento se o novo não especificar frameId
        if "frameId" not in new_element:
            if "frameId" in el:
                new_element["frameId"] = el["frameId"]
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
        new_el["zIndex"] = self._next_z(new_el.get("type", "el").lower())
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

    def rebuild_counters(self):
        """Reconstrói next_ids e layer_counters a partir dos elementos carregados,
        para que novos elementos não colidam com ids e z-index existentes."""
        suffix_by_prefix: dict[str, int] = {}
        z_by_layer: dict[str, int] = {}
        for el in self.elements:
            eid = el.get("id", "")
            for prefix in set(ID_PREFIXES.values()):
                marker = f"{prefix}_"
                if eid.startswith(marker):
                    suffix = eid[len(marker):]
                    if suffix.isdigit():
                        n = int(suffix)
                        suffix_by_prefix[prefix] = max(suffix_by_prefix.get(prefix, 0), n)
            z = el.get("zIndex", 0)
            base = (z // 100) * 100
            for layer_name, layer_base in LAYER_MAP.items():
                if base == layer_base * 100:
                    z_by_layer[layer_name] = max(z_by_layer.get(layer_name, 0), z - layer_base * 100)
        self.next_ids = {tk: suffix_by_prefix.get(prefix, 0) + 1 for tk, prefix in ID_PREFIXES.items()}
        self.layer_counters = z_by_layer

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

    def find_background(self) -> dict[str, Any] | None:
        """Retorna o elemento de fundo atual do ARTBOARD ATIVO: shape/image full-canvas mais baixo.

        Um background cobre todo o canvas do artboard (x<=0, y<=0, w/h>=canvas) e é o
        elemento inferior da pilha. Usado pelo setBackground para substituir
        o fundo anterior em vez de empilhar outro."""
        w = self.canvas.get("width", 0)
        h = self.canvas.get("height", 0)
        frame_id = self.current_frame
        candidates = [
            el for el in self.elements
            if el.get("frameId") == frame_id
            and el.get("type") in ("shape", "image")
            and el.get("x", 0) <= 0
            and el.get("y", 0) <= 0
            and el.get("width", 0) >= w
            and el.get("height", 0) >= h
        ]
        if not candidates:
            return None
        return min(candidates, key=lambda el: el.get("zIndex", 0))

    def touch(self):
        self.last_access = time.time()

    def frame_export_project(self, frame_id: str | None) -> dict[str, Any] | None:
        """Sub-projeto para exportar um artboard específico (HTML/PNG).

        frame_id None/''/'root' exporta o artboard base; caso contrário exporta
        o painel indicado (tamanho do painel + seus elementos)."""
        if frame_id in (None, "", "root"):
            frame_id = None
            canvas = dict(self.canvas)
            name = self.name or "Creative"
        else:
            frame = self.get_frame(frame_id)
            if frame is None:
                return None
            canvas = {"width": frame["width"], "height": frame["height"]}
            name = f"{self.name or 'Creative'} - {frame['name']}"
        elements = sorted(self.frame_elements(frame_id), key=lambda e: e.get("zIndex", 1))
        palette_data = PALETTES.get(self.palette_id) if self.palette_id else None
        return {
            "id": "creative_export",
            "name": name,
            "canvas": canvas,
            "elements": elements,
            "palette": palette_data,
        }

    def to_project_json(self, name: str = "Creative Export") -> dict[str, Any]:
        sorted_elements = sorted(self.elements, key=lambda e: e.get("zIndex", 1))
        # O clip da raiz envolve apenas elementos sem frameId (artboard base)
        root_elements = [el for el in sorted_elements if not el.get("frameId")]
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
            "children": [el["id"] for el in root_elements],
        }
        palette_data = PALETTES.get(self.palette_id) if self.palette_id else None
        return {
            "id": "creative_export",
            "name": name,
            "canvas": dict(self.canvas),
            "elements": ([clip_container] if root_elements else []) + sorted_elements,
            "frames": list(self.frames),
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


def estimate_text_height(text: str, font_size: int, box_width: int,
                          line_height: float = 1.2, letter_spacing: float = 0) -> int:
    avg_char = font_size * 0.6 + letter_spacing
    chars_per_line = max(1, int(box_width / avg_char))
    num_lines = max(1, (len(text) + chars_per_line - 1) // chars_per_line)
    return int(num_lines * font_size * line_height)


def estimate_text_width(text: str, font_size: int, letter_spacing: float = 0) -> int:
    """Estima a largura do texto (px) de forma conservadora para não cortar.

    Usa a maior linha (texto pode ter \\n) e um fator acima da média real
    (Inter 800 ~0.5-0.62em) com margem de segurança, mais letter-spacing."""
    lines = (text or "").split("\n")
    longest = max(len(line) for line in lines) if lines else 0
    per_char = font_size * 0.68 + letter_spacing
    return int(math.ceil(longest * per_char * 1.02))


def cleanup_expired_sessions():
    now = time.time()
    expired = [sid for sid, state in sessions.items() if now - state.last_access > SESSION_TTL]
    for sid in expired:
        del sessions[sid]
        logger.info(f"Session {sid} expired and cleaned up")
