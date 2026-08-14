import logging
from typing import Any

from .creative_state import CreativeState, PALETTES, estimate_text_height

logger = logging.getLogger("mcp.new_server.bundles")


def _add_rect(state: CreativeState, x: float, y: float, w: float, h: float, bg: str,
              br: float = 0, bw: float = 0, bc: str = "#000") -> str:
    return state.add_element("rect", {
        "type": "shape", "shapeType": "rect",
        "x": x, "y": y, "width": w, "height": h,
        "backgroundColor": bg, "borderRadius": br,
        "borderWidth": bw, "borderColor": bc, "borderStyle": "solid",
    })["id"]


def _add_glow(state: CreativeState, color: str, x: float, y: float, w: float, h: float,
              blur: float, opacity: float, blend: str = "screen") -> str:
    return state.add_element("glow", {
        "type": "shape", "shapeType": "ellipse",
        "x": x, "y": y, "width": w, "height": h,
        "backgroundColor": color, "opacity": opacity,
        "blendMode": blend, "filter": {"blur": blur},
        "borderWidth": 0,
    })["id"]


def _add_line(state: CreativeState, x: float, y: float, w: float, h: float, color: str, opacity: float = 1.0) -> str:
    return state.add_element("line", {
        "type": "shape", "shapeType": "rect",
        "x": x, "y": y, "width": w, "height": h,
        "backgroundColor": color, "opacity": opacity,
        "borderWidth": 0,
    })["id"]


def _add_headline(state: CreativeState, text: str, x: float, y: float, fs: float,
                  fw: int, color: str, ff: str = "Inter", ls: float = 0,
                  align: str = "left", shadow: str = "", w: int = 0, h: int = 0) -> str:
    box_w = w or 600
    line_h = 1.1
    box_h = h or estimate_text_height(text, int(fs), box_w, line_h, ls)
    el = {
        "type": "text", "content": text,
        "x": x, "y": y, "width": box_w, "height": box_h,
        "fontFamily": ff, "fontSize": fs, "fontWeight": fw,
        "color": color, "textAlign": align, "lineHeight": line_h,
        "letterSpacing": ls,
    }
    if shadow:
        el["textShadow"] = shadow
    return state.add_element("headline", el)["id"]


def _add_paragraph(state: CreativeState, text: str, x: float, y: float, w: float,
                   fs: float, color: str, ff: str = "Inter",
                   lh: float = 1.5, align: str = "left", h: int = 0) -> str:
    box_h = h or estimate_text_height(text, int(fs), int(w), lh, 0)
    return state.add_element("paragraph", {
        "type": "text", "content": text,
        "x": x, "y": y, "width": w, "height": box_h,
        "fontFamily": ff, "fontSize": fs, "fontWeight": 400,
        "color": color, "textAlign": align, "lineHeight": lh, "letterSpacing": 0,
    })["id"]


def _add_button(state: CreativeState, text: str, x: float, y: float, w: float, h: float,
                bg: str, tc: str, fs: float = 18, fw: int = 600, br: float = 8,
                btn_type: str = "solid", ls: float = 0) -> str:
    return state.add_element("button", {
        "type": "button", "btnType": btn_type, "content": text,
        "x": x, "y": y, "width": w, "height": h,
        "fontFamily": "Inter", "fontSize": fs, "fontWeight": fw,
        "color": tc, "backgroundColor": bg, "borderRadius": br,
        "borderWidth": 0, "textAlign": "center", "letterSpacing": ls,
    })["id"]


def handle_createHero(state: CreativeState, args: dict) -> dict:
    cw = state.canvas["width"]
    ch = state.canvas["height"]
    headline = args["headline"]
    sub = args.get("sub", "")
    cta = args.get("cta", "")
    style = args.get("style", "dark")

    ids = []

    if style == "gradient":
        bg = _add_rect(state, 0, 0, cw, ch, "linear-gradient(135deg, #0F172A, #1E293B, #334155)")
    elif style == "minimal":
        bg = _add_rect(state, 0, 0, cw, ch, "#F8FAFC")
    else:
        bg = _add_rect(state, 0, 0, cw, ch, "#0F172A")
    ids.append(bg)

    if style != "minimal":
        glow = _add_glow(state, "#FFFFFF", -cw * 0.15, -ch * 0.15,
                         cw * 0.5, ch * 0.5, 50, 0.04, "screen")
        ids.append(glow)

        grid = _add_line(state, 0, ch / 2, cw, 1, "rgba(255,255,255,0.03)")
        ids.append(grid)
        grid2 = _add_line(state, cw / 2, 0, 1, ch, "rgba(255,255,255,0.03)")
        ids.append(grid2)

    lines = headline.split("\\n")
    y_offset = ch * 0.25
    text_color = "#FFFFFF" if style != "minimal" else "#1A1A2E"
    accent_color = "#36D9FF" if style != "minimal" else "#3B82F6"

    for i, line in enumerate(lines):
        col = accent_color if i > 0 else text_color
        shadow = f"0 0 20px rgba(54,217,255,0.15)" if i > 0 and style == "dark" else ""
        hl = _add_headline(state, line, cw * 0.1, y_offset, 54, 800, col,
                           "Inter", -1.5, "left", shadow)
        ids.append(hl)
        y_offset += 60

    if sub:
        sub_color = "rgba(255,255,255,0.6)" if style != "minimal" else "rgba(26,26,46,0.6)"
        p = _add_paragraph(state, sub, cw * 0.1, y_offset + 30, int(cw * 0.4), 18,
                           sub_color, "Inter", 1.6, "left")
        ids.append(p)

    if cta:
        btn_y = y_offset + 100 if sub else y_offset + 40
        btn = _add_button(state, cta, cw * 0.1, btn_y, 220, 56,
                          "linear-gradient(135deg, #36D9FF, #0EA5E9)", "#031019",
                          14, 800, 8, "solid", 0.5)
        ids.append(btn)

    return {"componentIds": ids, "type": "hero", "elementCount": state.element_count()}


def handle_createSplitLayout(state: CreativeState, args: dict) -> dict:
    cw = state.canvas["width"]
    ch = state.canvas["height"]
    headline = args["headline"]
    desc = args["description"]
    img_src = args["imageSrc"]
    cta = args.get("cta", "")
    side = args.get("side", "right")

    ids = []
    bg = _add_rect(state, 0, 0, cw, ch, "#1B1B2F")
    ids.append(bg)

    if side == "right":
        img_x, img_y = int(cw * 0.5), 0
        txt_x = int(cw * 0.06)
    else:
        img_x, img_y = 0, 0
        txt_x = int(cw * 0.52)

    img = state.add_element("image", {
        "type": "image", "src": img_src,
        "x": img_x, "y": img_y,
        "width": int(cw * 0.5), "height": ch,
        "objectFit": "cover",
        "filter": {"brightness": 70},
    })["id"]
    ids.append(img)

    overlay = state.add_element("overlay", {
        "type": "shape", "shapeType": "rect",
        "x": img_x, "y": 0,
        "width": int(cw * 0.5), "height": ch,
        "backgroundColor": "#1B1B2F",
        "blendMode": "multiply",
        "borderWidth": 0,
    })["id"]
    ids.append(overlay)

    if side == "right":
        blend_grad = _add_rect(state, int(cw * 0.48), 0, int(cw * 0.04), ch,
                               "linear-gradient(90deg, #1B1B2F, transparent)")
    else:
        blend_grad = _add_rect(state, int(cw * 0.48), 0, int(cw * 0.04), ch,
                               "linear-gradient(90deg, transparent, #1B1B2F)")
    ids.append(blend_grad)

    hl = _add_headline(state, headline, txt_x, int(ch * 0.25), 48, 700, "#FFFFFF",
                       "Inter", -1, "left")
    ids.append(hl)

    accent_bar = _add_rect(state, txt_x, int(ch * 0.25) + 70, 60, 4, "#E8D4A0")
    ids.append(accent_bar)

    p = _add_paragraph(state, desc, txt_x, int(ch * 0.25) + 100, int(cw * 0.35), 16,
                       "rgba(255,255,255,0.65)", "Inter", 1.6, "left")
    ids.append(p)

    if cta:
        btn = _add_button(state, cta, txt_x, int(ch * 0.7), 220, 56,
                          "linear-gradient(135deg, #E8D4A0, #C5A55A)", "#1B1B2F",
                          14, 700, 28, "premium", 1)
        ids.append(btn)

    return {"componentIds": ids, "type": "split_layout", "elementCount": state.element_count()}


def handle_createGlassCard(state: CreativeState, args: dict) -> dict:
    x, y = args["x"], args["y"]
    w, h = args["width"], args["height"]

    c = state.add_element("container", {
        "type": "container",
        "x": x, "y": y,
        "width": w, "height": h,
        "backgroundColor": "rgba(255,255,255,0.05)",
        "backdropFilter": {"blur": 12},
        "borderRadius": 16,
        "borderWidth": 1,
        "borderColor": "rgba(255,255,255,0.15)",
        "borderStyle": "solid",
        "padding": 24,
        "children": [],
        "overflowHidden": True,
        "shadows": [{"color": "rgba(0,0,0,0.15)", "blur": 24, "offsetX": 0, "offsetY": 8}],
    })
    return {"componentId": c["id"], "type": "glass_card", "elementCount": state.element_count()}


def handle_createStatsCard(state: CreativeState, args: dict) -> dict:
    stat = args["stat"]
    label = args["label"]
    x, y = args["x"], args["y"]
    w = args.get("width", 280)
    pad = 20
    content_w = max(1, w - 2 * pad)

    ids = []
    glass = state.add_element("container", {
        "type": "container",
        "x": x, "y": y,
        "width": w, "height": 120,
        "backgroundColor": "rgba(255,255,255,0.05)",
        "backdropFilter": {"blur": 12},
        "borderRadius": 16,
        "borderWidth": 1,
        "borderColor": "rgba(255,255,255,0.15)",
        "borderStyle": "solid",
        "padding": pad,
        "children": [],
        "overflowHidden": True,
        "shadows": [{"color": "rgba(0,0,0,0.1)", "blur": 16, "offsetX": 0, "offsetY": 4}],
    })["id"]
    ids.append(glass)

    stat_el = _add_headline(state, stat, x + pad, y + 15, 36, 800, "#FFFFFF",
                            "Inter", -1, "center", w=content_w)
    ids.append(stat_el)

    label_el = _add_headline(state, label.upper(), x + pad, y + 60, 12, 600,
                             "rgba(255,255,255,0.6)", "Inter", 2, "center", w=content_w)
    ids.append(label_el)

    container = state.get_element(glass)
    if container is not None:
        container["children"] = [stat_el, label_el]

    return {"componentIds": ids, "type": "stats_card", "elementCount": state.element_count()}


def handle_createPostFooter(state: CreativeState, args: dict) -> dict:
    text = args["text"]
    x = args["x"]
    y = args["y"]
    cid = _add_headline(state, text, x, y, 12, 400, "rgba(255,255,255,0.4)",
                        "Inter", 2, "left")
    return {"componentId": cid, "type": "footer", "elementCount": state.element_count()}


def handle_createBackgroundFull(state: CreativeState, args: dict) -> dict:
    cw = state.canvas["width"]
    ch = state.canvas["height"]

    palette_id = args.get("paletteId", "") or state.palette_id or ""
    bg_color = args.get("bgColor", "")
    glow_color = args.get("glowColor", "")

    if not bg_color:
        if palette_id in PALETTES:
            p = PALETTES[palette_id]
            bg_color = f"linear-gradient(150deg, {p['primary']}, {p.get('secondary', p['primary'])})"
        else:
            bg_color = "linear-gradient(150deg, #12121C, #1B1B2F, #23233D)"

    if not glow_color:
        glow_color = "#C5A55A" if palette_id == "advocacia" else "#FFFFFF"

    ids = []
    bg = _add_rect(state, 0, 0, cw, ch, bg_color)
    ids.append(bg)

    glow = _add_glow(state, glow_color, -int(cw * 0.2), -int(ch * 0.2),
                     int(cw * 0.5), int(ch * 0.5), 50, 0.1, "screen")
    ids.append(glow)

    glow2 = _add_glow(state, "#FFFFFF", int(cw * 0.7), int(ch * 0.65),
                      int(cw * 0.3), int(ch * 0.3), 40, 0.03, "screen")
    ids.append(glow2)

    grid = _add_line(state, 0, ch / 2, cw, 1, "rgba(255,255,255,0.03)")
    ids.append(grid)
    grid2 = _add_line(state, cw / 2, 0, 1, ch, "rgba(255,255,255,0.03)")
    ids.append(grid2)

    return {"componentIds": ids, "type": "background_full", "elementCount": state.element_count()}


BUNDLE_HANDLERS = {
    "createHero": handle_createHero,
    "createSplitLayout": handle_createSplitLayout,
    "createGlassCard": handle_createGlassCard,
    "createStatsCard": handle_createStatsCard,
    "createPostFooter": handle_createPostFooter,
    "createBackgroundFull": handle_createBackgroundFull,
}
