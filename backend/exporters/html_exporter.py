import json
import math
import os
import re
from html import escape
from typing import Any

_ICON_REGISTRY = None

_ICON_DATA_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "icon_data.py")


def _get_icon_paths(name: str) -> dict | None:
    global _ICON_REGISTRY
    if _ICON_REGISTRY is None:
        _ICON_REGISTRY = {}
        if os.path.exists(_ICON_DATA_PATH):
            ns: dict = {}
            exec(compile(open(_ICON_DATA_PATH, encoding="utf-8").read(), _ICON_DATA_PATH, "exec"), ns)
            _ICON_REGISTRY = ns.get("ICON_REGISTRY", {})
    return _ICON_REGISTRY.get(name)

_GRADIENT_RE = re.compile(r'^(linear-gradient|radial-gradient|conic-gradient)\(')


def _is_gradient(value: str) -> bool:
    return bool(_GRADIENT_RE.match(value.strip()))


def _background_css(value: str) -> str:
    if _is_gradient(value):
        return f"background: {value};"
    return f"background-color: {value};"


def _split_gradient_args(s: str) -> list[str]:
    parts: list[str] = []
    depth = 0
    current = ""
    for ch in s:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        if ch == "," and depth == 0:
            parts.append(current)
            current = ""
            continue
        current += ch
    if current.strip():
        parts.append(current)
    return parts


def _extract_gradient_color(s: str) -> str | None:
    hexm = re.match(r"^#[0-9a-fA-F]{3,8}", s)
    if hexm:
        return hexm.group(0)
    funcm = re.match(r"^(?:rgba?|hsla?)\([^)]*\)", s, re.IGNORECASE)
    if funcm:
        return funcm.group(0)
    if re.match(r"^[a-zA-Z][a-zA-Z0-9-]*$", s):
        return s
    return None


def _parse_gradient_stop(arg: str) -> tuple[str, float | None] | None:
    trimmed = arg.strip()
    if not trimmed:
        return None
    m = re.search(r"(\d+(?:\.\d+)?)%\s*$", trimmed)
    position = None
    color_str = trimmed
    if m:
        position = float(m.group(1))
        color_str = trimmed[: trimmed.rfind("%")].strip()
    color = _extract_gradient_color(color_str)
    if not color:
        return None
    return color, position


def _fill_gradient_positions(stops: list[tuple[str, float | None]]) -> list[tuple[str, float]]:
    if len(stops) == 1:
        return [(stops[0][0], 0.0)]
    if all(pos is None for _, pos in stops):
        return [(color, i / (len(stops) - 1) * 100) for i, (color, _) in enumerate(stops)]

    filled = [[color, pos] for color, pos in stops]
    run_start = -1
    n = len(filled)
    for i in range(n + 1):
        known = i < n and filled[i][1] is not None
        if not known and run_start == -1:
            run_start = i
        if known or i == n:
            if run_start != -1:
                count = i - run_start
                prev_pos = filled[run_start - 1][1] if run_start > 0 else 0.0
                next_pos = filled[i][1] if i < n else 100.0
                step = (next_pos - prev_pos) / (count + 1)
                for k in range(count):
                    filled[run_start + k][1] = prev_pos + step * (k + 1)
                run_start = -1
    return [(color, float(pos)) for color, pos in filled]


def _svg_gradient_defs(value: str, uid: str) -> tuple[str, str]:
    """Converte um gradiente CSS em <defs> SVG + fill url(#id). Retorna ('', cor) se não houver defs."""
    value = value.strip()
    m = _GRADIENT_RE.match(value)
    if not m:
        return "", value
    gtype = m.group(1).replace("-gradient", "")
    inner = value[m.end():].strip()
    if inner.endswith(")"):
        inner = inner[:-1].strip()

    parts = _split_gradient_args(inner)
    if not parts:
        return "", value

    angle = 135.0
    remaining = parts
    if gtype == "linear":
        mdeg = re.match(r"^([-+]?\d+(?:\.\d+)?)deg$", parts[0].strip())
        if mdeg:
            angle = float(mdeg.group(1))
            remaining = parts[1:]

    raw_stops = [_parse_gradient_stop(p) for p in remaining]
    stops = [s for s in raw_stops if s is not None]
    if not stops:
        return "", value

    filled = _fill_gradient_positions(stops)
    stop_html = "\n".join(
        f'      <stop offset="{round(pos)}%" stop-color="{color}" />' for color, pos in filled
    )

    if gtype == "conic":
        return "", filled[0][0]

    if gtype == "radial":
        defs = (
            "  <defs>\n"
            f'    <radialGradient id="{uid}" gradientUnits="objectBoundingBox" cx="0.5" cy="0.5" r="0.5">\n'
            f"{stop_html}\n"
            "    </radialGradient>\n"
            "  </defs>"
        )
        return defs, f"url(#{uid})"

    rad = math.radians(angle)
    ux = math.sin(rad)
    uy = -math.cos(rad)
    half = (abs(ux) + abs(uy)) / 2
    x1, y1 = 0.5 - ux * half, 0.5 - uy * half
    x2, y2 = 0.5 + ux * half, 0.5 + uy * half
    defs = (
        "  <defs>\n"
        f'    <linearGradient id="{uid}" gradientUnits="objectBoundingBox" '
        f'x1="{x1:.4f}" y1="{y1:.4f}" x2="{x2:.4f}" y2="{y2:.4f}">\n'
        f"{stop_html}\n"
        "    </linearGradient>\n"
        "  </defs>"
    )
    return defs, f"url(#{uid})"


def _legacy_shadow(element: dict) -> list[dict]:
    color = element.get("shadowColor")
    blur = element.get("shadowBlur")
    if color and blur and blur > 0:
        return [{
            "color": color,
            "blur": blur,
            "offsetX": element.get("shadowOffsetX", 0) or 0,
            "offsetY": element.get("shadowOffsetY", 0) or 0,
            "inset": element.get("shadowInset", False),
        }]
    return []


def _get_shadows(element: dict) -> list[dict]:
    shadows = element.get("shadows")
    if isinstance(shadows, list) and len(shadows) > 0:
        return [s for s in shadows if s.get("color") and s.get("blur") and s["blur"] > 0]
    return _legacy_shadow(element)


def _is_clip_path_element(element: dict) -> bool:
    el_type = element.get("type")
    if el_type == "path":
        return bool(element.get("pathData"))
    if el_type in ("image", "shape", "button", "container", "pasta"):
        return bool(element.get("pathData")) or (len(element.get("vertices", [])) >= 3)
    return False


def _shadow_css(element: dict) -> str:
    shadows = _get_shadows(element)
    if not shadows:
        return ""

    el_type = element.get("type")

    if el_type == "path" or _is_clip_path_element(element):
        non_inset = [s for s in shadows if not s.get("inset")]
        if not non_inset:
            return ""
        drops = " ".join(
            f"drop-shadow({s.get('offsetX', 0)}px {s.get('offsetY', 0)}px {s['blur']}px {s['color']})"
            for s in non_inset
        )
        return f"filter: {drops};"

    if el_type == "text":
        parts = ", ".join(
            f"{s.get('offsetX', 0)}px {s.get('offsetY', 0)}px {s['blur']}px {s['color']}"
            for s in shadows
        )
        return f"text-shadow: {parts};"

    parts = ", ".join(
        _shadow_part(s) for s in shadows
    )
    return f"box-shadow: {parts};"


def _shadow_part(s: dict) -> str:
    offset_x = s.get("offsetX", 0)
    offset_y = s.get("offsetY", 0)
    blur = s["blur"]
    spread = s.get("spread", 0)
    color = s["color"]
    inset = " inset" if s.get("inset") else ""
    return f"{offset_x}px {offset_y}px {blur}px {spread}px {color}{inset}"


def _filter_css(element: dict) -> str:
    f = element.get("filter")
    parts = []
    if f:
        if f.get("blur"):
            parts.append(f"blur({f['blur']}px)")
        if f.get("brightness"):
            parts.append(f"brightness({f['brightness']}%)")
        if f.get("contrast"):
            parts.append(f"contrast({f['contrast']}%)")
        if f.get("grayscale"):
            parts.append(f"grayscale({f['grayscale']}%)")
    for ds in element.get("dropShadow", []):
        if ds.get("color") and ds.get("blur", 0) > 0:
            parts.append(f"drop-shadow({ds.get('offsetX', 0)}px {ds.get('offsetY', 0)}px {ds['blur']}px {ds['color']})")
    if not parts:
        return ""
    return f"filter: {' '.join(parts)};"


def _backdrop_filter_css(element: dict) -> str:
    f = element.get("backdropFilter")
    if not f:
        return ""
    parts = []
    if f.get("blur"):
        parts.append(f"blur({f['blur']}px)")
    if f.get("brightness"):
        parts.append(f"brightness({f['brightness']}%)")
    if f.get("contrast"):
        parts.append(f"contrast({f['contrast']}%)")
    if f.get("grayscale"):
        parts.append(f"grayscale({f['grayscale']}%)")
    if not parts:
        return ""
    value = " ".join(parts)
    return f"-webkit-backdrop-filter: {value}; backdrop-filter: {value};"


def _transform_css(element: dict, base_rotation: float) -> str:
    transforms = []
    scale = element.get("scale")
    if scale is not None and scale != 1:
        transforms.append(f"scale({scale})")
    if base_rotation != 0:
        transforms.append(f"rotate({base_rotation}deg)")
    skew_x = element.get("skewX")
    if skew_x is not None and skew_x != 0:
        transforms.append(f"skewX({skew_x}deg)")
    skew_y = element.get("skewY")
    if skew_y is not None and skew_y != 0:
        transforms.append(f"skewY({skew_y}deg)")
    if not transforms:
        return ""
    return f"transform: {' '.join(transforms)};"


def _blend_mode_css(element: dict) -> str:
    bm = element.get("blendMode")
    if bm and bm != "normal":
        return f"mix-blend-mode: {bm};"
    return ""


def _custom_css(element: dict) -> str:
    return element.get("customCSS", "") or ""


def _css_style(element: dict, offset_x: float = 0, offset_y: float = 0) -> str:
    has_drop_shadow = False
    has_regular_filter = False

    filter_ = _filter_css(element)

    shadow = _shadow_css(element)
    el_type = element.get("type")
    if shadow and shadow.startswith("filter:"):
        has_drop_shadow = True

    if filter_:
        has_regular_filter = True

    if has_drop_shadow and has_regular_filter:
        filter_val = filter_.replace("filter:", "").strip().rstrip(";")
        drop_val = shadow.replace("filter:", "").strip().rstrip(";")
        filter_ = f"filter: {filter_val} {drop_val};"
        shadow = ""
    elif has_drop_shadow:
        pass
    else:
        pass

    backdrop = _backdrop_filter_css(element)
    rotation = element.get("rotation", 0)
    transform = _transform_css(element, rotation)
    blend = _blend_mode_css(element)
    custom = _custom_css(element)

    if not transform:
        transform = f"transform: rotate({rotation}deg);"

    base = (
        f"position: absolute; "
        f"left: {element.get('x', 0) - offset_x}px; "
        f"top: {element.get('y', 0) - offset_y}px; "
        f"width: {element.get('width', 100)}px; "
        f"height: {element.get('height', 100)}px; "
        f"{transform} "
        f"opacity: {element.get('opacity', 1)}; "
        f"z-index: {element.get('zIndex', 1)};"
        f" {shadow}"
        f" {filter_}"
        f" {backdrop}"
        f" {blend}"
        f" {custom}"
    )

    if el_type == "text":
        return (
            f"{base} "
            f"font-family: '{element.get('fontFamily', 'Inter')}', sans-serif; "
            f"font-size: {element.get('fontSize', 16)}px; "
            f"font-weight: {element.get('fontWeight', 400)}; "
            f"font-style: {element.get('fontStyle', 'normal')}; "
            f"color: {element.get('color', '#000000')}; "
            f"text-align: {element.get('textAlign', 'left')}; "
            f"line-height: {element.get('lineHeight', 1.2)}; "
            f"letter-spacing: {element.get('letterSpacing', 0)}px; "
            f"margin: 0; {'overflow: hidden; white-space: nowrap;' if element.get('nowrap') else ''}"
        )
    elif el_type == "image":
        return (
            f"{base} "
            f"border-radius: {element.get('borderRadius', 0)}px; "
            f"object-fit: {element.get('objectFit', 'cover')};"
        )
    elif el_type == "icon":
        return base
    elif el_type == "shape":
        radius = (
            "50%" if element.get("shapeType") in ("circle", "ellipse")
            else f"{element.get('borderRadius', 0)}px"
        )
        path_data = element.get("pathData", "")
        clip_css = f"clip-path: path('{path_data.replace(chr(39), chr(92)+chr(39))}');" if path_data else ""
        return (
            f"{base} "
            f"{_background_css(element.get('backgroundColor', '#3b82f6'))} "
            f"border-radius: {radius}; "
            f"border: {element.get('borderWidth', 0)}px "
            f"{element.get('borderStyle', 'solid')} "
            f"{element.get('borderColor', '#000000')}; "
            f"{clip_css}"
        )
    elif el_type == "container":
        overflow = ""
        if element.get("overflowHidden"):
            overflow = "overflow: hidden;"
        return (
            f"{base} "
            f"{_background_css(element.get('backgroundColor', '#f8fafc'))} "
            f"border-radius: {element.get('borderRadius', 8)}px; "
            f"border: {element.get('borderWidth', 1)}px "
            f"{element.get('borderStyle', 'solid')} "
            f"{element.get('borderColor', '#e2e8f0')}; "
            f"padding: {element.get('padding', 20)}px; "
            f"box-sizing: border-box; "
            f"position: relative; "
            f"{overflow}"
        )
    elif el_type == "button":
        path_data = element.get("pathData", "")
        clip_css = f"clip-path: path('{path_data.replace(chr(39), chr(92)+chr(39))}');" if path_data else ""
        return (
            f"{base} "
            f"font-family: '{element.get('fontFamily', 'Inter')}', sans-serif; "
            f"font-size: {element.get('fontSize', 16)}px; "
            f"font-weight: {element.get('fontWeight', 400)}; "
            f"color: {element.get('color', '#000000')}; "
            f"{_background_css(element.get('backgroundColor', '#3b82f6'))} "
            f"border-radius: {element.get('borderRadius', 8)}px; "
            f"border: {element.get('borderWidth', 0)}px "
            f"{element.get('borderStyle', 'solid')} "
            f"{element.get('borderColor', '#000000')}; "
            f"text-align: center; "
            f"display: flex; align-items: center; justify-content: center; "
            f"cursor: pointer; box-sizing: border-box; "
            f"{clip_css}"
        )

    return base


def _html_content(element: dict, all_elements: list[dict], offset_x: float = 0, offset_y: float = 0) -> str:
    el_type = element.get("type")
    style = _css_style(element, offset_x, offset_y)

    if el_type == "text":
        return f'<p style="{style}">{escape(element.get("content", ""))}</p>'
    elif el_type == "image":
        src = escape(element.get("src", ""))
        path_data = element.get("pathData", "")
        if path_data:
            escaped = path_data.replace("'", "\\'")
            clip = f"clip-path: path('{escaped}');-webkit-clip-path: path('{escaped}');"
            return f'<div style="{style} {clip}">\n  <img src="{src}" alt="" style="width:100%;height:100%;object-fit:{element.get("objectFit", "cover")};display:block;" />\n</div>'
        return f'<img src="{src}" alt="" style="{style}" />'
    elif el_type == "shape":
        return f'<div style="{style}"></div>'
    elif el_type == "container":
        children = element.get("children", [])
        child_offset_x = element.get("x", 0) + element.get("borderWidth", 0)
        child_offset_y = element.get("y", 0) + element.get("borderWidth", 0)
        children_html = "\n".join(
            _html_content(el, all_elements, child_offset_x, child_offset_y)
            for el in all_elements
            if el.get("id") in children
        )
        return f'<div style="{style}">\n{children_html}\n</div>'
    elif el_type == "pasta":
        children = element.get("children", [])
        child_offset_x = element.get("x", 0) + element.get("borderWidth", 0)
        child_offset_y = element.get("y", 0) + element.get("borderWidth", 0)
        children_html = "\n".join(
            _html_content(el, all_elements, child_offset_x, child_offset_y)
            for el in all_elements
            if el.get("id") in children
        )
        return f'<div style="{style}">\n{children_html}\n</div>'
    elif el_type == "icon":
        icon_name = element.get("iconName", "Zap")
        icon_data = _get_icon_paths(icon_name)
        if not icon_data:
            return f'<div style="{style}"></div>'
        ic_size = element.get("size", 48)
        ic_color = escape(element.get("color", "#000000"))
        ic_stroke = element.get("strokeWidth", 2)
        el_w = element.get("width", 80)
        el_h = element.get("height", 80)
        cx, cy = el_w / 2, el_h / 2
        half = ic_size / 2
        svg_x = cx - half
        svg_y = cy - half
        paths_html = "\n".join(
            f'    <path d="{p}" fill="none" stroke="{ic_color}" stroke-width="{ic_stroke}" stroke-linecap="round" stroke-linejoin="round" />'
            for p in icon_data.get("paths", [])
        )
        return (
            f'<div style="{style}">\n'
            f'  <svg viewBox="{icon_data.get("viewBox", "0 0 24 24")}" '
            f'style="position:absolute;left:{svg_x}px;top:{svg_y}px;width:{ic_size}px;height:{ic_size}px;overflow:visible;" '
            f'xmlns="http://www.w3.org/2000/svg">\n'
            f'{paths_html}\n'
            f'  </svg>\n'
            f'</div>'
        )
    elif el_type == "path":
        svg_width = element.get("width", 200)
        svg_height = element.get("height", 200)
        path_data = element.get("pathData", "")
        fill_color = element.get("fillColor", "#3b82f6")
        el_id = re.sub(r"[^A-Za-z0-9_-]", "", str(element.get("id", "p")))
        defs, fill = _svg_gradient_defs(fill_color, f"grad-{el_id}")
        defs_block = f"{defs}\n" if defs else ""
        stroke = escape(element.get("strokeColor", "#000000"))
        stroke_width = element.get("strokeWidth", 0)
        linecap = element.get("strokeLinecap", "round")
        linejoin = element.get("strokeLinejoin", "round")
        dasharray = element.get("strokeDasharray", "")
        dash_attr = f' stroke-dasharray="{escape(dasharray)}"' if dasharray else ""
        return (
            f'<div style="{style}">\n'
            f'  <svg viewBox="0 0 {svg_width} {svg_height}" '
            f'style="width:100%;height:100%;overflow:visible;" '
            f'xmlns="http://www.w3.org/2000/svg">\n'
            f"{defs_block}"
            f'    <path d="{path_data}" fill="{fill}" stroke="{stroke}" stroke-width="{stroke_width}" '
            f'stroke-linecap="{linecap}" stroke-linejoin="{linejoin}"{dash_attr} />\n'
            f'  </svg>\n'
            f'</div>'
        )
    elif el_type == "button":
        return f'<button style="{style}">{escape(element.get("content", ""))}</button>'

    return ""


def _palette_css(palette: dict) -> str:
    if not palette:
        return ""
    parts = []
    if palette.get("primary"):
        parts.append(f"    --color-primary: {palette['primary']};")
    if palette.get("secondary"):
        parts.append(f"    --color-secondary: {palette['secondary']};")
    if palette.get("accent"):
        parts.append(f"    --color-accent: {palette['accent']};")
    if palette.get("text"):
        parts.append(f"    --color-text: {palette['text']};")
    if palette.get("background"):
        parts.append(f"    --color-background: {palette['background']};")
    if not parts:
        return ""
    return "\n" + "\n".join(parts) + "\n"


def generate_html(project: dict) -> str:
    elements = sorted(project.get("elements", []), key=lambda e: e.get("zIndex", 0))
    canvas = project.get("canvas", {"width": 1080, "height": 1080})

    fonts = set()
    for el in elements:
        if el.get("type") in ("text", "button") and el.get("fontFamily"):
            fonts.add(el["fontFamily"])

    _SYSTEM_FONTS = {"Arial", "Helvetica", "Georgia"}
    font_links = "\n".join(
        f'  <link href="https://fonts.googleapis.com/css2?family={f.replace(" ", "+")}:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />'
        for f in sorted(fonts)
        if f not in _SYSTEM_FONTS
    )

    child_ids = set()
    for el in elements:
        el_type = el.get("type")
        if el_type in ("group", "container", "pasta"):
            raw = el.get("children", [])
            child_ids.update(c["id"] if isinstance(c, dict) else c for c in raw)

    body_parts = []
    for el in elements:
        el_id = el.get("id")
        el_type = el.get("type")
        visible = el.get("visible", True)
        if el_type == "group" or visible is False or el_id in child_ids:
            continue
        body_parts.append(f"    {_html_content(el, elements, 0, 0)}")

    palette = project.get("palette", {})
    palette_css = _palette_css(palette)

    style_extra = ""
    if palette_css:
        style_extra = f"    body {{{palette_css}    }}"

    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{escape(project.get("name", "Creative Export"))}</title>
{font_links}
  <style>
    * {{ margin: 0; padding: 0; box-sizing: border-box; }}
    body {{
      width: {canvas["width"]}px;
      height: {canvas["height"]}px;
      overflow: hidden;
      position: relative;
      background: #ffffff;{palette_css}
    }}
  </style>
</head>
<body>
{chr(10).join(body_parts)}
</body>
</html>"""
