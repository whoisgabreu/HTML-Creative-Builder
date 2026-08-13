import json
import logging
from typing import Any

from .creative_state import CreativeState, PALETTES, get_session, estimate_text_height, estimate_text_width

logger = logging.getLogger("mcp.new_server")


def _err(msg: str) -> dict:
    return {"error": msg}


def _result(component_id: str, state: CreativeState, extra: dict | None = None,
            overlaps: list | None = None) -> dict:
    r = {"componentId": component_id, "elementCount": state.element_count()}
    if overlaps:
        r["overlapWarnings"] = overlaps
    if extra:
        r.update(extra)
    return r


def handle_getDesignGuide(state: CreativeState, args: dict) -> dict:
    from .design_guide import get_design_guide
    focus = args.get("focus", "")
    return {"guide": get_design_guide(focus)}


def handle_createCreative(state: CreativeState, args: dict) -> dict:
    width = args.get("width", 1080)
    height = args.get("height", 1080)
    palette_id = args.get("paletteId") or None
    state.canvas["width"] = width
    state.canvas["height"] = height
    state.palette_id = palette_id
    return {
        "creativeId": id(state),
        "canvas": dict(state.canvas),
        "paletteId": palette_id,
        "elementCount": 0,
    }


def handle_setBackground(state: CreativeState, args: dict) -> dict:
    bg_type = args["type"]
    value = args["value"]
    blend = args.get("blendMode", "")
    el = {
        "type": "shape",
        "shapeType": "rect",
        "x": 0, "y": 0,
        "width": state.canvas["width"],
        "height": state.canvas["height"],
        "borderWidth": 0,
    }
    if bg_type == "image":
        el["type"] = "image"
        el["src"] = value
        el["objectFit"] = "cover"
    elif bg_type == "gradient":
        el["backgroundColor"] = value
    else:
        el["backgroundColor"] = value

    if blend:
        el["blendMode"] = blend

    c = state.add_element("rect", el)
    return _result(c["id"], state, {"type": bg_type}, c["overlaps"])


def handle_setPalette(state: CreativeState, args: dict) -> dict:
    pid = args["paletteId"]
    if pid not in PALETTES:
        return _err(f"Paleta '{pid}' não encontrada. Disponíveis: {', '.join(PALETTES.keys())}")
    state.palette_id = pid
    return {"paletteId": pid, "palette": PALETTES[pid], "elementCount": state.element_count()}


def handle_addRect(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape", "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["bgColor"],
        "borderRadius": args.get("borderRadius", 0),
        "borderWidth": args.get("borderWidth", 0),
        "borderColor": args.get("borderColor", "#000000"),
        "borderStyle": "solid",
    }
    c = state.add_element("rect", el)
    return _result(c["id"], state, {"type": "rect"}, c["overlaps"])


def handle_addCircle(state: CreativeState, args: dict) -> dict:
    size = args["size"]
    el = {
        "type": "shape", "shapeType": "circle",
        "x": args["x"], "y": args["y"],
        "width": size, "height": size,
        "backgroundColor": args.get("bgColor", "#3b82f6"),
        "borderRadius": 999,
        "borderWidth": args.get("borderWidth", 0),
        "borderColor": args.get("borderColor", "#000000"),
        "borderStyle": "solid",
    }
    c = state.add_element("circle", el)
    return _result(c["id"], state, {"type": "circle"}, c["overlaps"])


def handle_addEllipse(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape", "shapeType": "ellipse",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["bgColor"],
        "borderWidth": 0,
    }
    blend = args.get("blendMode", "")
    blur = args.get("filterBlur", 0)
    if blend:
        el["blendMode"] = blend
    if blur:
        el["filter"] = {"blur": blur}
    c = state.add_element("ellipse", el)
    return _result(c["id"], state, {"type": "ellipse"}, c["overlaps"])


def handle_addTriangle(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape", "shapeType": "triangle",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["bgColor"],
        "borderWidth": 0,
    }
    c = state.add_element("triangle", el)
    return _result(c["id"], state, {"type": "triangle"}, c["overlaps"])


def handle_addRing(state: CreativeState, args: dict) -> dict:
    size = args["size"]
    el = {
        "type": "shape", "shapeType": "circle",
        "x": args["x"], "y": args["y"],
        "width": size, "height": size,
        "backgroundColor": "transparent",
        "borderRadius": 999,
        "borderWidth": args["borderWidth"],
        "borderColor": args["borderColor"],
        "borderStyle": "solid",
        "opacity": args.get("opacity", 1.0),
        "rotation": args.get("rotation", 0),
    }
    c = state.add_element("ring", el)
    return _result(c["id"], state, {"type": "ring"}, c["overlaps"])


def handle_addLine(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape", "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["color"],
        "opacity": args.get("opacity", 1.0),
        "borderWidth": 0,
    }
    c = state.add_element("line", el)
    return _result(c["id"], state, {"type": "line"}, c["overlaps"])


def handle_addGlow(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape", "shapeType": "ellipse",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["color"],
        "opacity": args["opacity"],
        "blendMode": args.get("blendMode", "screen"),
        "filter": {"blur": args["blur"]},
        "borderWidth": 0,
    }
    c = state.add_element("glow", el)
    return _result(c["id"], state, {"type": "glow"}, c["overlaps"])


def handle_addOverlay(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape", "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["bgColor"],
        "blendMode": args["blendMode"],
        "borderWidth": 0,
    }
    c = state.add_element("overlay", el)
    return _result(c["id"], state, {"type": "overlay"}, c["overlaps"])


def handle_addFrame(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape", "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": "transparent",
        "borderWidth": args["borderWidth"],
        "borderColor": args["borderColor"],
        "borderStyle": "solid",
    }
    c = state.add_element("frame", el)
    return _result(c["id"], state, {"type": "frame"}, c["overlaps"])


def handle_addContainer(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "container",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args.get("bgColor", "transparent"),
        "borderRadius": args.get("borderRadius", 0),
        "borderWidth": args.get("borderWidth", 0),
        "borderColor": args.get("borderColor", "#000000"),
        "borderStyle": "solid",
        "padding": args.get("padding", 20),
        "children": [],
        "overflowHidden": False,
    }
    blur = args.get("backdropBlur", 0)
    if blur:
        el["backdropFilter"] = {"blur": blur}
    c = state.add_element("container", el)
    return _result(c["id"], state, {"type": "container"}, c["overlaps"])


def handle_addHeadline(state: CreativeState, args: dict) -> dict:
    text = args["text"]
    font_size = args["fontSize"]
    letter_spacing = args.get("letterSpacing", 0)
    line_height = 1.1
    box_width = args.get("width", 0) or 0
    if not box_width:
        box_width = estimate_text_width(text, font_size)
    box_height = args.get("height", 0) or 0
    if not box_height:
        box_height = estimate_text_height(text, font_size, box_width, line_height, letter_spacing)
    el = {
        "type": "text",
        "content": text,
        "x": args["x"], "y": args["y"],
        "width": box_width,
        "height": box_height,
        "fontFamily": args.get("fontFamily", "Inter"),
        "fontSize": font_size,
        "fontWeight": args.get("fontWeight", 800),
        "color": args["color"],
        "textAlign": args.get("textAlign", "left"),
        "lineHeight": line_height,
        "letterSpacing": letter_spacing,
    }
    tshad = args.get("textShadow", "")
    tstrk = args.get("textStroke", "")
    if tshad:
        el["textShadow"] = tshad
    if tstrk:
        el["textStroke"] = tstrk
    if args.get("nowrap", False):
        el["nowrap"] = True
    c = state.add_element("headline", el)
    return _result(c["id"], state, {"type": "headline", "width": box_width, "height": box_height}, c["overlaps"])


def handle_addParagraph(state: CreativeState, args: dict) -> dict:
    text = args["text"]
    font_size = args["fontSize"]
    box_width = args["width"]
    line_height = args.get("lineHeight", 1.5)
    box_height = args.get("height", 0) or 0
    if not box_height:
        box_height = estimate_text_height(text, font_size, box_width, line_height, 0)
    nowrap = args.get("nowrap", False)
    el = {
        "type": "text",
        "content": text,
        "x": args["x"], "y": args["y"],
        "width": box_width,
        "height": box_height,
        "fontFamily": args.get("fontFamily", "Inter"),
        "fontSize": font_size,
        "fontWeight": 400,
        "color": args["color"],
        "textAlign": args.get("textAlign", "left"),
        "lineHeight": line_height,
        "letterSpacing": 0,
    }
    if nowrap:
        el["nowrap"] = True
    c = state.add_element("paragraph", el)
    return _result(c["id"], state, {"type": "paragraph", "height": box_height}, c["overlaps"])


def handle_addBadge(state: CreativeState, args: dict) -> dict:
    text = args["text"]
    variant = args.get("variant", "solid")
    bg = args.get("bgColor", "#3b82f6")
    tc = args.get("textColor", "#ffffff")
    bc = args.get("borderColor", "")
    fs = args.get("fontSize", 12)
    ls = args.get("letterSpacing", 1.5)
    icon = args.get("icon", "")

    eff_char = fs * 0.65 + ls
    box_w = max(int(len(text) * eff_char) + 32, 60)
    box_h = fs + 16

    border_w = 0
    border_c = "#000000"
    bg_color = bg
    txt_color = tc

    if variant == "outline":
        bg_color = "transparent"
        border_w = 2
        border_c = bg
        txt_color = bg
    elif variant == "ghost":
        bg_color = "transparent"
        border_w = 0
    else:
        border_w = 2 if bc else 0
        border_c = bc or "#000000"

    pill = {
        "type": "shape", "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": box_w, "height": box_h,
        "backgroundColor": bg_color,
        "borderRadius": box_h / 2,
        "borderWidth": border_w,
        "borderColor": border_c,
        "borderStyle": "solid",
    }
    text_el = {
        "type": "text",
        "content": text.upper(),
        "x": args["x"], "y": args["y"] + (box_h - fs) / 2 + 1,
        "width": box_w,
        "height": fs + 2,
        "fontFamily": "Inter",
        "fontSize": fs,
        "fontWeight": 700,
        "color": txt_color,
        "textAlign": "center",
        "lineHeight": 1,
        "letterSpacing": ls,
        "isBadgeText": True,
        "nowrap": True,
    }
    if icon:
        pill["icon"] = icon

    pc = state.add_element("badge", pill)
    tc2 = state.add_element("badge", text_el)
    all_overlaps = (pc["overlaps"] or []) + (tc2["overlaps"] or [])
    return _result(pc["id"], state, {"type": "badge", "textId": tc2["id"]},
                   all_overlaps)


def handle_addButton(state: CreativeState, args: dict) -> dict:
    btn_type = args.get("btnType", "solid")
    el = {
        "type": "button",
        "btnType": btn_type,
        "content": args["text"],
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "fontFamily": "Inter",
        "fontSize": args.get("fontSize", 18),
        "fontWeight": args.get("fontWeight", 600),
        "color": args["textColor"],
        "backgroundColor": args["bgColor"],
        "borderRadius": args.get("borderRadius", 8),
        "borderWidth": 0,
        "textAlign": "center",
        "letterSpacing": args.get("letterSpacing", 0),
    }
    c = state.add_element("button", el)
    return _result(c["id"], state, {"type": "button"}, c["overlaps"])


def handle_addImage(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "image",
        "src": args["src"],
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "objectFit": args.get("objectFit", "cover"),
        "borderRadius": args.get("borderRadius", 0),
    }
    brightness = args.get("brightness", 100)
    contrast = args.get("contrast", 100)
    path_data = args.get("pathData", "")
    if path_data:
        el["pathData"] = path_data
    if brightness != 100 or contrast != 100:
        flt = {}
        if brightness != 100:
            flt["brightness"] = brightness
        if contrast != 100:
            flt["contrast"] = contrast
        el["filter"] = flt
    c = state.add_element("image", el)
    return _result(c["id"], state, {"type": "image"}, c["overlaps"])


def handle_addPath(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "path",
        "pathData": args["pathData"],
        "x": args["x"], "y": args["y"],
        "width": args.get("width", 200),
        "height": args.get("height", 200),
        "fillColor": args.get("fillColor", "transparent"),
        "strokeColor": args["strokeColor"],
        "strokeWidth": args["strokeWidth"],
        "closePath": args.get("closePath", False),
        "opacity": args.get("opacity", 1.0),
        "strokeLinecap": "round",
        "strokeLinejoin": "round",
    }
    c = state.add_element("path", el)
    return _result(c["id"], state, {"type": "path"}, c["overlaps"])


def _get_text_element(state: CreativeState, cid: str) -> dict | None:
    el = state.get_element(cid)
    if el is None:
        return None
    if el.get("type") not in ("text", "button"):
        return None
    return el


def handle_setText(state: CreativeState, args: dict) -> dict:
    el = _get_text_element(state, args["componentId"])
    if el is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é texto")
    state.update_element(args["componentId"], {"content": args["content"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setFont(state: CreativeState, args: dict) -> dict:
    el = _get_text_element(state, args["componentId"])
    if el is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é texto")
    state.update_element(args["componentId"], {
        "fontFamily": args["family"],
        "fontSize": args["size"],
        "fontWeight": args["weight"],
        "color": args["color"],
    })
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementPosition(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    state.update_element(args["componentId"], {"x": args["x"], "y": args["y"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementSize(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    state.update_element(args["componentId"], {"width": args["width"], "height": args["height"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementColor(state: CreativeState, args: dict) -> dict:
    el = state.get_element(args["componentId"])
    if el is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    el_type = el.get("type")
    if el_type in ("shape", "container", "button"):
        state.update_element(args["componentId"], {"backgroundColor": args["bgColor"]})
    elif el_type == "text":
        state.update_element(args["componentId"], {"color": args["bgColor"]})
    else:
        return _err(f"Tipo '{el_type}' não suporta alteração de cor via setElementColor")
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementBorder(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    updates = {"borderWidth": args["width"], "borderColor": args["color"]}
    if "radius" in args:
        updates["borderRadius"] = args["radius"]
    state.update_element(args["componentId"], updates)
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementShadow(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    shadow = {"color": args["color"], "blur": args["blur"], "offsetX": 0, "offsetY": args.get("offsetY", 4)}
    state.update_element(args["componentId"], {"shadows": [shadow]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setTextShadow(state: CreativeState, args: dict) -> dict:
    el = _get_text_element(state, args["componentId"])
    if el is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é texto")
    shadow = f"0 {args.get('offsetY', 4)}px {args['blur']}px {args['color']}"
    state.update_element(args["componentId"], {"textShadow": shadow})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setTextStroke(state: CreativeState, args: dict) -> dict:
    el = _get_text_element(state, args["componentId"])
    if el is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é texto")
    stroke = f"{args['width']}px {args['color']}"
    state.update_element(args["componentId"], {"textStroke": stroke})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setTextAlign(state: CreativeState, args: dict) -> dict:
    el = _get_text_element(state, args["componentId"])
    if el is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é texto")
    state.update_element(args["componentId"], {"textAlign": args["align"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setTextTransform(state: CreativeState, args: dict) -> dict:
    el = _get_text_element(state, args["componentId"])
    if el is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é texto")
    state.update_element(args["componentId"], {"textTransform": args["transform"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementRotation(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    state.update_element(args["componentId"], {"rotation": args["degrees"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementZIndex(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    state.update_element(args["componentId"], {"zIndex": args["zIndex"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementOpacity(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    state.update_element(args["componentId"], {"opacity": args["opacity"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setImageFilter(state: CreativeState, args: dict) -> dict:
    el = state.get_element(args["componentId"])
    if el is None or el.get("type") != "image":
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é imagem")
    flt = {}
    if "brightness" in args:
        flt["brightness"] = args["brightness"]
    if "contrast" in args:
        flt["contrast"] = args["contrast"]
    state.update_element(args["componentId"], {"filter": flt})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setImagePathClip(state: CreativeState, args: dict) -> dict:
    el = state.get_element(args["componentId"])
    if el is None or el.get("type") != "image":
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é imagem")
    state.update_element(args["componentId"], {"pathData": args["pathData"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setBackdropFilter(state: CreativeState, args: dict) -> dict:
    el = state.get_element(args["componentId"])
    if el is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    state.update_element(args["componentId"], {"backdropFilter": {"blur": args["blur"]}})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setBlendMode(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    state.update_element(args["componentId"], {"blendMode": args["mode"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setBorderStyle(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    state.update_element(args["componentId"], {"borderStyle": args["style"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setButtonType(state: CreativeState, args: dict) -> dict:
    el = state.get_element(args["componentId"])
    if el is None or el.get("type") != "button":
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é botão")
    state.update_element(args["componentId"], {"btnType": args["type"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setOverflowHidden(state: CreativeState, args: dict) -> dict:
    el = state.get_element(args["componentId"])
    if el is None or el.get("type") != "container":
        return _err(f"Elemento '{args['componentId']}' não encontrado ou não é container")
    state.update_element(args["componentId"], {"overflowHidden": args["hidden"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementVisible(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    state.update_element(args["componentId"], {"visible": args["visible"]})
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_updateElement(state: CreativeState, args: dict) -> dict:
    cid = args["componentId"]
    new_element = args["element"]
    el = state.get_element(cid)
    if el is None:
        return _err(f"Elemento '{cid}' não encontrado")
    state.replace_element(cid, new_element)
    return {"componentId": cid, "elementCount": state.element_count()}


def handle_removeElement(state: CreativeState, args: dict) -> dict:
    cid = args["componentId"]
    if not state.remove_element(cid):
        return _err(f"Elemento '{cid}' não encontrado")
    return {"elementCount": state.element_count()}


def handle_duplicateElement(state: CreativeState, args: dict) -> dict:
    new_el = state.duplicate_element(args["componentId"])
    if new_el is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    return {"componentId": new_el["id"], "elementCount": state.element_count()}


def handle_bringToFront(state: CreativeState, args: dict) -> dict:
    if not state.bring_to_front(args["componentId"]):
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_sendToBack(state: CreativeState, args: dict) -> dict:
    if not state.send_to_back(args["componentId"]):
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


async def handle_exportCreative(state: CreativeState, args: dict) -> dict:
    import sys
    import os
    import json as _json
    import uuid
    from datetime import datetime
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))
    from exporters.html_exporter import generate_html
    import base64

    project = state.to_project_json()
    html = generate_html(project)

    png_b64 = ""
    png_bytes = None
    try:
        from services.screenshot_service import get_screenshot_service
        ss = get_screenshot_service()
        if not ss.ready:
            try:
                await ss.initialize()
            except Exception as e:
                logger.warning(f"Screenshot init failed: {e}")
        if ss.ready:
            canvas_w = state.canvas["width"]
            canvas_h = state.canvas["height"]
            png_bytes = await ss.html_to_png(html, canvas_w, canvas_h)
            if png_bytes:
                png_b64 = base64.b64encode(png_bytes).decode("utf-8")
    except Exception as e:
        logger.warning(f"Screenshot error: {e}")

    saved_id = None
    png_url = ""
    if state.user_id:
        try:
            saved_id = _save_creative_to_library(state.user_id, project, png_bytes)
            png_url = f"/uploads/creatives/{state.user_id}/{saved_id}.png"
        except Exception as e:
            logger.warning(f"Save creative to library failed: {e}")

    result = {
        "json": project,
        "html": html,
        "png": f"data:image/png;base64,{png_b64}" if png_b64 else "",
        "elementCount": state.element_count(),
    }
    if saved_id:
        result["savedProjectId"] = saved_id
        result["savedToLibrary"] = True
        result["pngUrl"] = png_url
    return result


def _save_creative_to_library(user_id: str, project: dict, png_bytes: bytes | None) -> str:
    import os
    import json as _json
    import uuid
    from datetime import datetime

    from database import get_connection

    project_id = str(uuid.uuid4())
    now = datetime.now()
    name = f"Criativo via IA — {now.strftime('%d/%m/%Y %H:%M')}"
    project["name"] = name
    project["id"] = project_id

    if png_bytes:
        creatives_dir = os.path.join(
            os.path.dirname(__file__), "..", "..", "uploads", "creatives", user_id
        )
        os.makedirs(creatives_dir, exist_ok=True)
        png_path = os.path.join(creatives_dir, f"{project_id}.png")
        with open(png_path, "wb") as f:
            f.write(png_bytes)
        project["thumbnail"] = f"/uploads/creatives/{user_id}/{project_id}.png"

    conn = get_connection()
    conn.execute(
        "INSERT INTO projects (id, name, data, user_id) VALUES (?, ?, ?, ?)",
        (project_id, name, _json.dumps(project, ensure_ascii=False), user_id),
    )
    conn.commit()
    conn.close()
    return project_id


async def handle_batchTools(state: CreativeState, args: dict) -> dict:
    import asyncio
    from .server import ALL_HANDLERS
    tools = args["tools"]
    results = []
    errors = []
    all_overlaps = []
    for tool_call in tools:
        name = tool_call["name"]
        arguments = tool_call.get("arguments", {})
        handler = ALL_HANDLERS.get(name)
        if handler is None:
            errors.append({"tool": name, "error": f"Ferramenta desconhecida: {name}"})
            continue
        try:
            if asyncio.iscoroutinefunction(handler):
                result = await handler(state, arguments)
            else:
                result = handler(state, arguments)
            if "overlapWarnings" in result:
                all_overlaps.extend(result["overlapWarnings"] if isinstance(result["overlapWarnings"], list) else [])
            results.append({"tool": name, "result": result})
        except Exception as e:
            errors.append({"tool": name, "error": str(e)})
    r = {
        "results": results,
        "errors": errors,
        "totalElements": state.element_count(),
        "canvas": dict(state.canvas),
    }
    if all_overlaps:
        r["allOverlaps"] = all_overlaps
    return r


TOOL_HANDLERS = {
    "batchTools": handle_batchTools,
    "getDesignGuide": handle_getDesignGuide,
    "createCreative": handle_createCreative,
    "setBackground": handle_setBackground,
    "setPalette": handle_setPalette,
    "addRect": handle_addRect,
    "addCircle": handle_addCircle,
    "addEllipse": handle_addEllipse,
    "addTriangle": handle_addTriangle,
    "addRing": handle_addRing,
    "addLine": handle_addLine,
    "addGlow": handle_addGlow,
    "addOverlay": handle_addOverlay,
    "addFrame": handle_addFrame,
    "addContainer": handle_addContainer,
    "addHeadline": handle_addHeadline,
    "addParagraph": handle_addParagraph,
    "addBadge": handle_addBadge,
    "addButton": handle_addButton,
    "addImage": handle_addImage,
    "addPath": handle_addPath,
    "setText": handle_setText,
    "setFont": handle_setFont,
    "setElementPosition": handle_setElementPosition,
    "setElementSize": handle_setElementSize,
    "setElementColor": handle_setElementColor,
    "setElementBorder": handle_setElementBorder,
    "setElementShadow": handle_setElementShadow,
    "setTextShadow": handle_setTextShadow,
    "setTextStroke": handle_setTextStroke,
    "setTextAlign": handle_setTextAlign,
    "setTextTransform": handle_setTextTransform,
    "setElementRotation": handle_setElementRotation,
    "setElementZIndex": handle_setElementZIndex,
    "setElementOpacity": handle_setElementOpacity,
    "setImageFilter": handle_setImageFilter,
    "setImagePathClip": handle_setImagePathClip,
    "setBackdropFilter": handle_setBackdropFilter,
    "setBlendMode": handle_setBlendMode,
    "setBorderStyle": handle_setBorderStyle,
    "setButtonType": handle_setButtonType,
    "setOverflowHidden": handle_setOverflowHidden,
    "setElementVisible": handle_setElementVisible,
    "updateElement": handle_updateElement,
    "removeElement": handle_removeElement,
    "duplicateElement": handle_duplicateElement,
    "bringToFront": handle_bringToFront,
    "sendToBack": handle_sendToBack,
    "exportCreative": handle_exportCreative,
}
