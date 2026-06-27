import json
import re
from html import escape
from typing import Any


_GRADIENT_RE = re.compile(r'^(linear-gradient|radial-gradient|conic-gradient)\(')


def _is_gradient(value: str) -> bool:
    return bool(_GRADIENT_RE.match(value.strip()))


def _background_css(value: str) -> str:
    if _is_gradient(value):
        return f"background: {value};"
    return f"background-color: {value};"


def _shadow_css(element: dict) -> str:
    color = element.get("shadowColor")
    blur = element.get("shadowBlur")
    if not color or not blur or blur <= 0:
        return ""
    offset_x = element.get("shadowOffsetX", 0) or 0
    offset_y = element.get("shadowOffsetY", 0) or 0
    inset = " inset" if element.get("type") != "text" and element.get("shadowInset") else ""
    prop = "text-shadow" if element.get("type") == "text" else "box-shadow"
    return f"{prop}: {offset_x}px {offset_y}px {blur}px {color}{inset};"


def _filter_css(element: dict) -> str:
    f = element.get("filter")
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
    shadow = _shadow_css(element)
    filter_ = _filter_css(element)
    backdrop = _backdrop_filter_css(element)
    rotation = element.get("rotation", 0)
    transform = _transform_css(element, rotation)
    blend = _blend_mode_css(element)
    custom = _custom_css(element)

    if not transform:
        transform = f"transform: rotate({rotation}deg);"

    base = (
        f"position: absolute; "
        f"left: {element['x'] - offset_x}px; "
        f"top: {element['y'] - offset_y}px; "
        f"width: {element['width']}px; "
        f"height: {element['height']}px; "
        f"{transform} "
        f"opacity: {element['opacity']}; "
        f"z-index: {element['zIndex']};"
        f" {shadow}"
        f" {filter_}"
        f" {backdrop}"
        f" {blend}"
        f" {custom}"
    )

    el_type = element.get("type")

    if el_type == "text":
        return (
            f"{base} "
            f"font-family: '{element['fontFamily']}', sans-serif; "
            f"font-size: {element['fontSize']}px; "
            f"font-weight: {element['fontWeight']}; "
            f"font-style: {element['fontStyle']}; "
            f"color: {element['color']}; "
            f"text-align: {element['textAlign']}; "
            f"line-height: {element['lineHeight']}; "
            f"letter-spacing: {element['letterSpacing']}px; "
            f"margin: 0; overflow: hidden;"
        )
    elif el_type == "image":
        return (
            f"{base} "
            f"border-radius: {element.get('borderRadius', 0)}px; "
            f"object-fit: cover;"
        )
    elif el_type == "path":
        return base
    elif el_type == "shape":
        radius = (
            "50%" if element.get("shapeType") == "circle"
            else f"{element.get('borderRadius', 0)}px"
        )
        return (
            f"{base} "
            f"{_background_css(element.get('backgroundColor', '#3b82f6'))} "
            f"border-radius: {radius}; "
            f"border: {element.get('borderWidth', 0)}px "
            f"{element.get('borderStyle', 'solid')} "
            f"{element.get('borderColor', '#000000')}; "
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
        return (
            f"{base} "
            f"font-family: '{element['fontFamily']}', sans-serif; "
            f"font-size: {element['fontSize']}px; "
            f"font-weight: {element['fontWeight']}; "
            f"color: {element['color']}; "
            f"{_background_css(element['backgroundColor'])} "
            f"border-radius: {element.get('borderRadius', 8)}px; "
            f"border: {element.get('borderWidth', 0)}px "
            f"{element.get('borderStyle', 'solid')} "
            f"{element.get('borderColor', '#000000')}; "
            f"text-align: center; "
            f"display: flex; align-items: center; justify-content: center; "
            f"cursor: pointer; box-sizing: border-box;"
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
            return f'<div style="{style} {clip}">\n  <img src="{src}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" />\n</div>'
        return f'<img src="{src}" alt="" style="{style}" />'
    elif el_type == "shape":
        return f'<div style="{style}"></div>'
    elif el_type == "container":
        children = element.get("children", [])
        child_offset_x = element["x"] + element.get("padding", 0)
        child_offset_y = element["y"] + element.get("padding", 0)
        children_html = "\n".join(
            _html_content(el, all_elements, child_offset_x, child_offset_y)
            for el in all_elements
            if el.get("id") in children
        )
        return f'<div style="{style}">\n{children_html}\n</div>'
    elif el_type == "path":
        svg_width = element.get("width", 200)
        svg_height = element.get("height", 200)
        path_data = escape(element.get("pathData", ""))
        fill = escape(element.get("fillColor", "#3b82f6"))
        stroke = escape(element.get("strokeColor", "#000000"))
        stroke_width = element.get("strokeWidth", 0)
        return (
            f'<div style="{style}">\n'
            f'  <svg viewBox="0 0 {svg_width} {svg_height}" '
            f'style="width:100%;height:100%;overflow:visible;" '
            f'xmlns="http://www.w3.org/2000/svg">\n'
            f'    <path d="{path_data}" fill="{fill}" stroke="{stroke}" stroke-width="{stroke_width}" />\n'
            f'  </svg>\n'
            f'</div>'
        )
    elif el_type == "button":
        return f'<button style="{style}">{escape(element.get("content", ""))}</button>'

    return ""


def generate_html(project: dict) -> str:
    elements = sorted(project.get("elements", []), key=lambda e: e.get("zIndex", 0))
    canvas = project.get("canvas", {"width": 1080, "height": 1080})

    fonts = set()
    for el in elements:
        if el.get("type") in ("text", "button") and el.get("fontFamily"):
            fonts.add(el["fontFamily"])

    font_links = "\n".join(
        f'  <link href="https://fonts.googleapis.com/css2?family={f.replace(" ", "+")}:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />'
        for f in sorted(fonts)
    )

    child_ids = set()
    for el in elements:
        el_type = el.get("type")
        if el_type == "group":
            child_ids.update(el.get("children", []))
        elif el_type == "container":
            child_ids.update(el.get("children", []))

    body_parts = []
    for el in elements:
        el_id = el.get("id")
        el_type = el.get("type")
        visible = el.get("visible", True)
        if el_type == "group" or visible is False or el_id in child_ids:
            continue
        body_parts.append(f"    {_html_content(el, elements, 0, 0)}")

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
      background: #ffffff;
    }}
  </style>
</head>
<body>
{chr(10).join(body_parts)}
</body>
</html>"""
