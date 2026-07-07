import json
import logging
from typing import Any

from .creative_state import CreativeState, PALETTES, get_session

logger = logging.getLogger("mcp.new_server")


def _err(msg: str) -> dict:
    return {"error": msg}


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

    cid = state.add_element("rect", el)
    return {"componentId": cid, "type": bg_type, "elementCount": state.element_count()}


def handle_setPalette(state: CreativeState, args: dict) -> dict:
    pid = args["paletteId"]
    if pid not in PALETTES:
        return _err(f"Paleta '{pid}' não encontrada. Disponíveis: {', '.join(PALETTES.keys())}")
    state.palette_id = pid
    return {"paletteId": pid, "palette": PALETTES[pid], "elementCount": state.element_count()}


def handle_addRect(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape",
        "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["bgColor"],
        "borderRadius": args.get("borderRadius", 0),
        "borderWidth": args.get("borderWidth", 0),
        "borderColor": args.get("borderColor", "#000000"),
        "borderStyle": "solid",
    }
    cid = state.add_element("rect", el)
    return {"componentId": cid, "type": "rect", "elementCount": state.element_count()}


def handle_addCircle(state: CreativeState, args: dict) -> dict:
    size = args["size"]
    el = {
        "type": "shape",
        "shapeType": "circle",
        "x": args["x"], "y": args["y"],
        "width": size, "height": size,
        "backgroundColor": args.get("bgColor", "#3b82f6"),
        "borderRadius": 999,
        "borderWidth": args.get("borderWidth", 0),
        "borderColor": args.get("borderColor", "#000000"),
        "borderStyle": "solid",
    }
    cid = state.add_element("circle", el)
    return {"componentId": cid, "type": "circle", "elementCount": state.element_count()}


def handle_addEllipse(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape",
        "shapeType": "ellipse",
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
    cid = state.add_element("ellipse", el)
    return {"componentId": cid, "type": "ellipse", "elementCount": state.element_count()}


def handle_addTriangle(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape",
        "shapeType": "triangle",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["bgColor"],
        "borderWidth": 0,
    }
    cid = state.add_element("triangle", el)
    return {"componentId": cid, "type": "triangle", "elementCount": state.element_count()}


def handle_addRing(state: CreativeState, args: dict) -> dict:
    size = args["size"]
    el = {
        "type": "shape",
        "shapeType": "circle",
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
    cid = state.add_element("ring", el)
    return {"componentId": cid, "type": "ring", "elementCount": state.element_count()}


def handle_addLine(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape",
        "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["color"],
        "opacity": args.get("opacity", 1.0),
        "borderWidth": 0,
    }
    cid = state.add_element("line", el)
    return {"componentId": cid, "type": "line", "elementCount": state.element_count()}


def handle_addGlow(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape",
        "shapeType": "ellipse",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["color"],
        "opacity": args["opacity"],
        "blendMode": args.get("blendMode", "screen"),
        "filter": {"blur": args["blur"]},
        "borderWidth": 0,
    }
    cid = state.add_element("glow", el)
    return {"componentId": cid, "type": "glow", "elementCount": state.element_count()}


def handle_addOverlay(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape",
        "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": args["bgColor"],
        "blendMode": args["blendMode"],
        "borderWidth": 0,
    }
    cid = state.add_element("overlay", el)
    return {"componentId": cid, "type": "overlay", "elementCount": state.element_count()}


def handle_addFrame(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "shape",
        "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": args["width"], "height": args["height"],
        "backgroundColor": "transparent",
        "borderWidth": args["borderWidth"],
        "borderColor": args["borderColor"],
        "borderStyle": "solid",
    }
    cid = state.add_element("frame", el)
    return {"componentId": cid, "type": "frame", "elementCount": state.element_count()}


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
    cid = state.add_element("container", el)
    return {"componentId": cid, "type": "container", "elementCount": state.element_count()}


def handle_addHeadline(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "text",
        "content": args["text"],
        "x": args["x"], "y": args["y"],
        "width": args.get("width", 600),
        "height": args.get("height", 80),
        "fontFamily": args.get("fontFamily", "Inter"),
        "fontSize": args["fontSize"],
        "fontWeight": args.get("fontWeight", 800),
        "color": args["color"],
        "textAlign": args.get("textAlign", "left"),
        "lineHeight": 1.1,
        "letterSpacing": args.get("letterSpacing", 0),
    }
    tshad = args.get("textShadow", "")
    tstrk = args.get("textStroke", "")
    if tshad:
        el["textShadow"] = tshad
    if tstrk:
        el["textStroke"] = tstrk
    cid = state.add_element("headline", el)
    return {"componentId": cid, "type": "headline", "elementCount": state.element_count()}


def handle_addParagraph(state: CreativeState, args: dict) -> dict:
    el = {
        "type": "text",
        "content": args["text"],
        "x": args["x"], "y": args["y"],
        "width": args["width"],
        "height": args.get("height", 60),
        "fontFamily": args.get("fontFamily", "Inter"),
        "fontSize": args["fontSize"],
        "fontWeight": 400,
        "color": args["color"],
        "textAlign": args.get("textAlign", "left"),
        "lineHeight": args.get("lineHeight", 1.5),
        "letterSpacing": 0,
    }
    cid = state.add_element("paragraph", el)
    return {"componentId": cid, "type": "paragraph", "elementCount": state.element_count()}


def handle_addBadge(state: CreativeState, args: dict) -> dict:
    bg = args.get("bgColor", "#3b82f6")
    tc = args.get("textColor", "#ffffff")
    bc = args.get("borderColor", "")
    fs = args.get("fontSize", 12)
    text = args["text"]
    text_len = len(text) * (fs * 0.65)
    box_w = max(text_len + 32, 60)
    box_h = fs + 16
    el = {
        "type": "shape",
        "shapeType": "rect",
        "x": args["x"], "y": args["y"],
        "width": box_w, "height": box_h,
        "backgroundColor": bg,
        "borderRadius": box_h / 2,
        "borderWidth": 2 if bc else 0,
        "borderColor": bc or "#000000",
        "borderStyle": "solid",
    }
    text_el = {
        "type": "text",
        "content": text.upper(),
        "x": args["x"], "y": args["y"] + (box_h - fs) / 2,
        "width": box_w,
        "height": fs + 4,
        "fontFamily": "Inter",
        "fontSize": fs,
        "fontWeight": 700,
        "color": tc,
        "textAlign": "center",
        "lineHeight": 1,
        "letterSpacing": 1.5,
    }
    cid = state.add_element("badge", el)
    text_el["id"] = state.add_element("badge", text_el)
    return {"componentId": cid, "type": "badge", "elementCount": state.element_count()}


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
    cid = state.add_element("button", el)
    return {"componentId": cid, "type": "button", "elementCount": state.element_count()}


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
    cid = state.add_element("image", el)
    return {"componentId": cid, "type": "image", "elementCount": state.element_count()}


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
    cid = state.add_element("path", el)
    return {"componentId": cid, "type": "path", "elementCount": state.element_count()}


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
    updates = {
        "borderWidth": args["width"],
        "borderColor": args["color"],
    }
    if "radius" in args:
        updates["borderRadius"] = args["radius"]
    state.update_element(args["componentId"], updates)
    return {"componentId": args["componentId"], "elementCount": state.element_count()}


def handle_setElementShadow(state: CreativeState, args: dict) -> dict:
    if state.get_element(args["componentId"]) is None:
        return _err(f"Elemento '{args['componentId']}' não encontrado")
    shadow = {
        "color": args["color"],
        "blur": args["blur"],
        "offsetX": 0,
        "offsetY": args.get("offsetY", 4),
    }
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
    sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))
    from exporters.html_exporter import generate_html
    import base64

    project = state.to_project_json()
    html = generate_html(project)

    png_b64 = ""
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

    return {
        "json": project,
        "html": html,
        "png": f"data:image/png;base64,{png_b64}" if png_b64 else "",
        "elementCount": state.element_count(),
    }


TOOL_HANDLERS = {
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
