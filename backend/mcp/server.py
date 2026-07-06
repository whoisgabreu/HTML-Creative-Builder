import json
import os
import sys
import asyncio
import base64
import logging
from typing import Any
from collections.abc import AsyncGenerator

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from exporters.html_exporter import generate_html
from services.rag_service import get_rag_service, INSTRUCOES_PATH
from data.component_library import get_components

logger = logging.getLogger("mcp")

def _get_schema_reference(section: str = "") -> dict:
    base_properties = [
        {"prop": "id", "type": "string", "default": "UUID", "desc": "Identificador único. Preferir prefixos: txt_, img_, shape_, container_, btn_, grup_, path_"},
        {"prop": "name", "type": "string (opt)", "default": "auto-gerado (ex: 'Texto 1')", "desc": "Nome visível na barra lateral"},
        {"prop": "type", "type": "ElementType", "default": "—", "desc": "Obrigatório: text, image, shape, container, button, group, path, icon"},
        {"prop": "x", "type": "number", "default": "0", "desc": "Posição horizontal absoluta ao canvas (px)"},
        {"prop": "y", "type": "number", "default": "0", "desc": "Posição vertical absoluta ao canvas (px)"},
        {"prop": "width", "type": "number", "default": "100", "desc": "Largura (px)"},
        {"prop": "height", "type": "number", "default": "100", "desc": "Altura (px)"},
        {"prop": "rotation", "type": "number", "default": "0", "desc": "Rotação em graus (0-360)"},
        {"prop": "zIndex", "type": "number", "default": "1", "desc": "Ordem de empilhamento (maior = mais à frente)"},
        {"prop": "opacity", "type": "number", "default": "1", "desc": "Opacidade (0.0 a 1.0)"},
        {"prop": "visible", "type": "boolean", "default": "true", "desc": "Visibilidade"},
        {"prop": "locked", "type": "boolean", "default": "false", "desc": "Bloqueia edição/movimento"},
        {"prop": "shadows", "type": "ShadowDef[] (opt)", "default": "—", "desc": "Array de sombras (múltiplas suportadas)"},
        {"prop": "filter", "type": "FilterProps (opt)", "default": "—", "desc": "blur, brightness, contrast, grayscale"},
        {"prop": "backdropFilter", "type": "FilterProps (opt)", "default": "—", "desc": "Para efeito glassmorphism"},
        {"prop": "scale", "type": "number (opt)", "default": "—", "desc": "Escala proporcional (ex: 1.5 = 150%)"},
        {"prop": "skewX", "type": "number (opt)", "default": "—", "desc": "Distorção horizontal (graus)"},
        {"prop": "skewY", "type": "number (opt)", "default": "—", "desc": "Distorção vertical (graus)"},
        {"prop": "blendMode", "type": "BlendMode (opt)", "default": "—", "desc": "Modo de mesclagem CSS"},
        {"prop": "customCSS", "type": "string (opt)", "default": "—", "desc": "CSS arbitrário para sobrescrever estilos"},
        {"prop": "description", "type": "string (opt)", "default": "—", "desc": "Anotação livre (não afeta render)"},
    ]
    element_types = [
        {
            "type": "text", "label": "Texto",
            "props": [
                {"prop": "content", "type": "string", "default": '"Digite seu texto"', "desc": "Texto plano (sem HTML)"},
                {"prop": "fontFamily", "type": "string", "default": '"Inter"', "desc": "Google Fonts ou custom"},
                {"prop": "fontSize", "type": "number", "default": "48", "desc": "px"},
                {"prop": "fontWeight", "type": "number", "default": "700", "desc": "100-900"},
                {"prop": "fontStyle", "type": '"normal" | "italic"', "default": '"normal"'},
                {"prop": "color", "type": "string", "default": '"#000000"', "desc": "hex, rgba, transparent"},
                {"prop": "textAlign", "type": '"left" | "center" | "right"', "default": '"center"'},
                {"prop": "lineHeight", "type": "number", "default": "1.2", "desc": "Unitless"},
                {"prop": "letterSpacing", "type": "number", "default": "0", "desc": "px"},
                {"prop": "wrap", "type": '"word" | "none" (opt)', "default": "—", "desc": "Quebra de linha"},
            ],
            "no_children": True, "render": "text-shadow para shadows",
        },
        {
            "type": "image", "label": "Imagem",
            "props": [
                {"prop": "src", "type": "string", "default": '""', "desc": "URL, path relativo, base64, Google Drive"},
                {"prop": "borderRadius", "type": "number", "default": "0", "desc": "px"},
                {"prop": "vertices", "type": "Vertex[]", "default": "[]", "desc": "≥3 ativa clip path personalizado"},
                {"prop": "pathData", "type": "string", "default": '""', "desc": "SVG gerado automaticamente de vertices"},
            ],
            "no_children": True,
        },
        {
            "type": "shape", "label": "Forma",
            "props": [
                {"prop": "shapeType", "type": '"rect" | "circle" | "triangle"', "default": '"rect"'},
                {"prop": "backgroundColor", "type": "string", "default": '"#3b82f6"', "desc": "hex, rgba, transparent, ou gradiente CSS"},
                {"prop": "borderRadius", "type": "number", "default": "0", "desc": "px"},
                {"prop": "borderWidth", "type": "number", "default": "0", "desc": "px"},
                {"prop": "borderColor", "type": "string", "default": '"#000000"'},
                {"prop": "borderStyle", "type": '"solid" | "dashed" | "dotted"', "default": '"solid"'},
            ],
            "no_children": True, "no_overflow": True,
        },
        {
            "type": "container", "label": "Container",
            "props": [
                {"prop": "children", "type": "string[]", "default": "[]", "desc": "IDs dos elementos filhos"},
                {"prop": "overflowHidden", "type": "boolean", "default": "false", "desc": "Se true, corta conteúdo que extrapola"},
                {"prop": "backgroundColor", "type": "string", "default": '"#f8fafc"', "desc": "hex, rgba, transparent, ou gradiente"},
                {"prop": "borderRadius", "type": "number", "default": "8", "desc": "px"},
                {"prop": "borderWidth", "type": "number", "default": "1", "desc": "px"},
                {"prop": "borderColor", "type": "string", "default": '"#e2e8f0"'},
                {"prop": "borderStyle", "type": '"solid" | "dashed" | "dotted"', "default": '"solid"'},
                {"prop": "padding", "type": "number", "default": "20", "desc": "px, uniforme"},
            ],
            "has_children": True,
        },
        {
            "type": "button", "label": "Botão",
            "props": [
                {"prop": "content", "type": "string", "default": '"Clique aqui"', "desc": "Texto plano"},
                {"prop": "fontFamily", "type": "string", "default": '"Inter"'},
                {"prop": "fontSize", "type": "number", "default": "18", "desc": "px"},
                {"prop": "fontWeight", "type": "number", "default": "600", "desc": "100-900"},
                {"prop": "color", "type": "string", "default": '"#ffffff"'},
                {"prop": "backgroundColor", "type": "string", "default": '"#3b82f6"', "desc": "hex, rgba, transparent, ou gradiente"},
                {"prop": "borderRadius", "type": "number", "default": "8", "desc": "px (50 para pill)"},
                {"prop": "borderWidth", "type": "number", "default": "0", "desc": "px"},
                {"prop": "borderColor", "type": "string", "default": '"#000000"'},
                {"prop": "borderStyle", "type": '"solid" | "dashed" | "dotted"', "default": '"solid"'},
                {"prop": "textAlign", "type": '"center"', "default": '"center"', "desc": "SEMPRE center"},
            ],
            "no_children": True,
        },
        {
            "type": "group", "label": "Grupo",
            "props": [
                {"prop": "children", "type": "string[]", "default": "[]", "desc": "IDs dos elementos agrupados"},
            ],
            "has_children": True, "no_visual": True, "desc": "Apenas agrupamento lógico, sem representação visual própria",
        },
        {
            "type": "path", "label": "Path (Vetor)",
            "props": [
                {"prop": "pathData", "type": "string", "default": '""', "desc": "String SVG <path d='...'>"},
                {"prop": "vertices", "type": "Vertex[]", "default": "[]", "desc": "Lista de vértices definindo a forma"},
                {"prop": "fillColor", "type": "string", "default": '"transparent"', "desc": "hex, rgba, transparent"},
                {"prop": "strokeColor", "type": "string", "default": '"#000000"'},
                {"prop": "strokeWidth", "type": "number", "default": "2", "desc": "px"},
                {"prop": "strokeLinecap", "type": '"round" | "butt" | "square"', "default": '"round"', "desc": "Forma da ponta da linha"},
                {"prop": "strokeLinejoin", "type": '"round" | "miter" | "bevel"', "default": '"round"', "desc": "Forma da junção entre segmentos"},
                {"prop": "strokeDasharray", "type": "string (opt)", "default": '—', "desc": 'Ex: "5,5" para linha tracejada'},
                {"prop": "closePath", "type": "boolean (opt)", "default": "false", "desc": "false = linha aberta (curvas decorativas)"},
            ],
            "no_children": True, "no_overflow": True, "desc": "Apenas visual (fill + stroke). pathData auto-gerado de vertices. closePath:false para curvas abertas",
        },
        {
            "type": "icon", "label": "Ícone (Lucide)",
            "props": [
                {"prop": "iconName", "type": "string", "default": '"Zap"', "desc": "Nome Lucide: Zap, Heart, Star, Check, Play, ArrowRight, Circle, User, Search, Globe, Bell, Mail, MapPin, Clock, Camera, Shield, Award, Target, TrendingUp, DollarSign, ShoppingCart, Gift, Home, Menu, Settings, Lock, Phone, etc"},
                {"prop": "color", "type": "string", "default": '"#000000"', "desc": "hex, rgba, transparent"},
                {"prop": "size", "type": "number", "default": "48", "desc": "px (24-96)"},
                {"prop": "strokeWidth", "type": "number", "default": "2", "desc": "px (1-4). 2=fino, 3-4=bold"},
            ],
            "no_children": True, "render": "inline SVG via Lucide paths. NUNCA use emoji — substitua por icon.",
            "desc": "Ícone vetorial Lucide. iconName obrigatório. Renderizado como inline SVG sem dependência externa.",
        },
    ]
    vertex_props = [
        {"prop": "x", "type": "number", "desc": "Posição relativa ao elemento"},
        {"prop": "y", "type": "number", "desc": "Posição relativa ao elemento"},
        {"prop": "type", "type": '"straight" | "mirrored" | "asymmetric"'},
        {"prop": "handleIn", "type": "{x, y} (opt)", "desc": "Alça bezier de entrada. Se type=mirrored, espelha handleOut"},
        {"prop": "handleOut", "type": "{x, y} (opt)", "desc": "Alça bezier de saída. Se type=mirrored, espelha handleIn"},
    ]
    shadow_def = [
        {"prop": "color", "type": "string", "desc": "#RRGGBB, #RRGGBBAA, rgba(), transparent"},
        {"prop": "blur", "type": "number", "desc": "px. Se 0, sombra não é renderizada"},
        {"prop": "offsetX", "type": "number", "default": "0", "desc": "px. Positivo = direita"},
        {"prop": "offsetY", "type": "number", "default": "0", "desc": "px. Positivo = baixo"},
        {"prop": "inset", "type": "boolean (opt)", "default": "false", "desc": "Não suportado em drop-shadow (paths)"},
        {"prop": "spread", "type": "number (opt)", "default": "0", "desc": "Não suportado em drop-shadow (paths)"},
    ]
    shadow_presets = [
        {"id": "shadow-none", "name": "Nenhuma", "shadows": []},
        {"id": "shadow-light", "name": "Leve", "shadows": [{"color": "rgba(0,0,0,0.15)", "blur": 8, "offsetX": 0, "offsetY": 2}]},
        {"id": "shadow-medium", "name": "Média", "shadows": [{"color": "rgba(0,0,0,0.2)", "blur": 16, "offsetX": 0, "offsetY": 4}]},
        {"id": "shadow-strong", "name": "Forte", "shadows": [{"color": "rgba(0,0,0,0.25)", "blur": 32, "offsetX": 0, "offsetY": 8}]},
    ]
    filter_props = [
        {"prop": "blur", "type": "number (opt)", "desc": "Desfoque gaussiano (px)"},
        {"prop": "brightness", "type": "number (opt)", "default": "100", "desc": "Percentual (0-200+). CRÍTICO: 0 = invisível/preto"},
        {"prop": "contrast", "type": "number (opt)", "default": "100", "desc": "Percentual (0-200+, 100 = normal)"},
        {"prop": "grayscale", "type": "number (opt)", "desc": "0 a 1"},
    ]
    palette_structure = [
        {"prop": "id", "type": "string", "desc": "Identificador único"},
        {"prop": "name", "type": "string", "desc": "Nome da paleta"},
        {"prop": "primary", "type": "string", "desc": "Cor primária"},
        {"prop": "secondary", "type": "string", "desc": "Cor secundária"},
        {"prop": "accent", "type": "string", "desc": "Cor de destaque"},
        {"prop": "text", "type": "string", "desc": "Cor do texto"},
        {"prop": "background", "type": "string", "desc": "Cor de fundo"},
    ]
    palettes = [
        {"id": "luxo", "name": "Luxo", "primary": "#1A1A2E", "secondary": "#16213E", "accent": "#E94560", "text": "#FFFFFF", "background": "#0F0F1A"},
        {"id": "tecnologia", "name": "Tecnologia", "primary": "#0F172A", "secondary": "#1E293B", "accent": "#3B82F6", "text": "#F8FAFC", "background": "#020617"},
        {"id": "saude", "name": "Saúde", "primary": "#059669", "secondary": "#34D399", "accent": "#F59E0B", "text": "#FFFFFF", "background": "#ECFDF5"},
        {"id": "advocacia", "name": "Advocacia", "primary": "#1E3A5F", "secondary": "#2D5F8A", "accent": "#C9A84C", "text": "#F8FAFC", "background": "#F8FAFC"},
        {"id": "imobiliaria", "name": "Imobiliária", "primary": "#2D1B00", "secondary": "#5C3D00", "accent": "#C9A84C", "text": "#F8FAFC", "background": "#FFFBEB"},
        {"id": "marketing", "name": "Marketing", "primary": "#DB2777", "secondary": "#EC4899", "accent": "#F97316", "text": "#FFFFFF", "background": "#FFF7ED"},
    ]
    canvas_presets = [
        {"name": "Instagram Post", "value": "1080x1080", "width": 1080, "height": 1080},
        {"name": "Instagram Feed Vertical", "value": "1080x1350", "width": 1080, "height": 1350},
        {"name": "Instagram Story", "value": "1080x1920", "width": 1080, "height": 1920},
        {"name": "Facebook Banner", "value": "1200x628", "width": 1200, "height": 628},
        {"name": "Hero Desktop", "value": "1920x1080", "width": 1920, "height": 1080},
        {"name": "Custom", "value": "custom", "width": 800, "height": 600},
    ]
    blend_modes = ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn"]
    text_presets = [
        {"id": "titulo", "fontSize": 64, "fontWeight": 700, "fontFamily": "Inter", "lineHeight": 1.1, "letterSpacing": -1},
        {"id": "subtitulo", "fontSize": 32, "fontWeight": 600, "fontFamily": "Inter", "lineHeight": 1.2, "letterSpacing": 0},
        {"id": "paragrafo", "fontSize": 18, "fontWeight": 400, "fontFamily": "Inter", "lineHeight": 1.6, "letterSpacing": 0},
        {"id": "chamada", "fontSize": 24, "fontWeight": 500, "fontFamily": "Inter", "lineHeight": 1.4, "letterSpacing": 0},
        {"id": "rodape", "fontSize": 14, "fontWeight": 400, "fontFamily": "Inter", "lineHeight": 1.5, "letterSpacing": 0},
    ]
    button_presets = [
        {"id": "btn-primary", "name": "Primário", "fontSize": 18, "fontWeight": 600, "color": "#FFFFFF", "backgroundColor": "#3B82F6", "borderRadius": 8},
        {"id": "btn-secondary", "name": "Secundário", "fontSize": 18, "fontWeight": 600, "color": "#3B82F6", "backgroundColor": "transparent", "borderRadius": 8, "borderWidth": 2, "borderColor": "#3B82F6"},
        {"id": "btn-premium", "name": "Premium", "fontSize": 18, "fontWeight": 700, "color": "#FFFFFF", "backgroundColor": "linear-gradient(135deg, #F59E0B, #D97706)", "borderRadius": 8},
        {"id": "btn-cta", "name": "CTA", "fontSize": 20, "fontWeight": 700, "color": "#FFFFFF", "backgroundColor": "#DB2777", "borderRadius": 50},
    ]
    border_presets = [
        {"id": "border-straight", "name": "Reta", "borderRadius": 0, "borderWidth": 1, "borderStyle": "solid"},
        {"id": "border-rounded", "name": "Arredondada", "borderRadius": 12, "borderWidth": 1, "borderStyle": "solid"},
        {"id": "border-circular", "name": "Circular", "borderRadius": 999, "borderWidth": 1, "borderStyle": "solid"},
    ]
    rules = [
        "id deve ser único em elements[]. Preferir prefixos: txt_, img_, shape_, container_, btn_, grup_, path_, icon_",
        "type é obrigatório — 8 valores: text, image, shape, container, button, group, path, icon",
        "Coordenadas (x, y) são SEMPRE absolutas ao canvas, nunca relativas ao container pai. Podem ser negativas.",
        "zIndex determina ordem (maior = à frente). Default = 1.",
        "opacity entre 0 e 1.",
        "children (container/group) devem conter IDs existentes em elements[].",
        "REGRRA DE CLIPPING: elements[0] DEVE ser um container com overflowHidden:true, x:0, y:0, dimensões iguais ao canvas, locked:true. Todos os demais elementos no seu children.",
        "image.src pode ser: path relativo, URL externa, base64, vazio, ou Google Drive (conversão automática).",
        "text/button.content: apenas texto plano, sem HTML.",
        "Sombras: usar SEMPRE formato shadows: ShadowDef[] (canônico). Formato legado plano é convertido automaticamente.",
        "shape: 'circle' requer borderRadius:999 + width===height. 'triangle' via CSS clip-path. NÃO tem children nem overflowHidden.",
        "container: padding uniforme. overflowHidden:true corta filhos. Container de clipping não deve ter estilos visuais.",
        "button: textAlign SEMPRE 'center'. Sempre definir backgroundColor.",
        "group: apenas agrupamento lógico. NÃO tem representação visual própria.",
        "path: apenas visual (fill+stroke). NÃO tem children nem overflowHidden. pathData auto-gerado de vertices. closePath:false para curvas abertas decorativas. strokeDasharray para tracejado.",
        "icon: iconName obrigatório (nome Lucide). NUNCA use emoji — substitua sempre por elemento icon. size 24-96px, strokeWidth 2-4.",
        "Nunca use filter.brightness: 0 — isso torna o elemento invisível/preto.",
        "Spread não funciona em drop-shadow() (elementos path). Use box-shadow/text-shadow para spread.",
    ]
    best_practices = [
        "Incluir sempre as props base explicitamente ao criar um elemento.",
        "Organizar por camadas: background → shapes → containers → text → buttons.",
        "Container para agrupamento visual; Group para agrupamento lógico.",
        "Evitar aninhamento desnecessário de containers.",
        "Glassmorphism: rgba(255,255,255,0.1) + backdropFilter:{blur:10} + borderColor:rgba(255,255,255,0.2). Nunca brightness:0.",
        "Nunca referenciar HTML diretamente — só JSON.",
        "Transparência de cor: #RRGGBBAA ou rgba(). Transparência geral: opacity no elemento.",
        "Criar container de clipping primeiro (elements[0]).",
        "Container de clipping: backgroundColor:'transparent', padding:0, borderWidth:0.",
        "Coordenadas absolutas: filho.x = container.x + margem_esquerda_desejada.",
        "Sempre incluir fontFamily em textos e botões.",
        "Múltiplas sombras suportadas no array shadows.",
        "Gradientes: 'linear-gradient(angle, color1, color2, ...)' — prefixo linear-gradient( detectado automaticamente.",
        "Preview da paleta: palette.id no projeto aplica cores aos elementos via variáveis CSS.",
    ]
    colors_supported = [
        {"format": "Hex 6 dígitos", "example": "#FF0000"},
        {"format": "Hex 8 dígitos (com alpha)", "example": "#FF000080"},
        {"format": "RGBA", "example": "rgba(255,0,0,0.5)"},
        {"format": "Transparente", "example": "transparent"},
        {"format": "Nome CSS básico", "example": "white, black, red"},
    ]

    reference = {
        "element_types": element_types,
        "base_properties": base_properties,
        "vertex_properties": vertex_props,
        "shadow_def": shadow_def,
        "shadow_presets": shadow_presets,
        "filter_props": filter_props,
        "canvas": {"props": [{"prop": "width", "type": "number", "default": "1080"}, {"prop": "height", "type": "number", "default": "1080"}], "presets": canvas_presets},
        "palette": {"structure": palette_structure, "palettes": palettes},
        "colors": colors_supported,
        "gradients": "Usar em backgroundColor. Sintaxe: 'linear-gradient(angle, color1, color2, ...)'. Ex: 'linear-gradient(135deg, #F59E0B, #D97706)'",
        "blend_modes": blend_modes,
        "presets": {"text": text_presets, "button": button_presets, "border": border_presets},
        "rules": rules,
        "best_practices": best_practices,
        "icon": {"type": "icon", "label": "Ícone (Lucide)", "props": element_types[-1]["props"], "no_children": True},
        "example_project": {
            "canvas": {"width": 1080, "height": 1080},
            "palette": {"id": "tecnologia"},
            "elements": [
                {"id": "container_1", "type": "container", "x": 0, "y": 0, "width": 1080, "height": 1080, "overflowHidden": True, "backgroundColor": "transparent", "padding": 0, "borderWidth": 0, "locked": True, "children": ["txt_1"]},
                {"id": "txt_1", "type": "text", "x": 200, "y": 300, "width": 680, "height": 100, "content": "Hello World", "fontFamily": "Inter", "fontSize": 64, "fontWeight": 700, "color": "#FFFFFF", "textAlign": "center"},
            ],
        },
    }

    sections = {
        "elements": {"element_types": element_types, "base_properties": base_properties, "vertex_properties": vertex_props},
        "shadow": {"shadow_def": shadow_def, "shadow_presets": shadow_presets},
        "shadows": {"shadow_def": shadow_def, "shadow_presets": shadow_presets},
        "filters": {"filter_props": filter_props},
        "filter": {"filter_props": filter_props},
        "palette": {"structure": palette_structure, "palettes": palettes},
        "canvas": {"props": [{"prop": "width", "type": "number", "default": "1080"}, {"prop": "height", "type": "number", "default": "1080"}], "presets": canvas_presets},
        "colors": colors_supported,
        "gradients": [{"syntax": "linear-gradient(angle, color1, color2, ...)", "example": "linear-gradient(135deg, #F59E0B, #D97706)"}],
        "blend_modes": blend_modes,
        "icon": {"type": "icon", "label": "Ícone (Lucide)", "props": element_types[-1]["props"], "no_children": True},
        "presets": {"text": text_presets, "button": button_presets, "border": border_presets},
        "rules": rules,
        "best_practices": best_practices,
        "example": reference["example_project"],
    }

    if section:
        key = section.lower().strip()
        if key in sections:
            return {"section": section, "data": sections[key]}
        return {"section": section, "error": f"Section '{section}' not found. Available: {list(sections.keys())}"}

    return reference


def _get_usage_guide(topic: str = "") -> str:
    guide = """## Guia de Uso dos Elementos

### text
**Quando usar:** Títulos principais, subtítulos, preços, tags, CTAs textuais, depoimentos, labels
**Como configurar:** Escolha fontFamily + fontSize + fontWeight para hierarquia visual. fontFamily:"Inter" é o padrão
**Exemplo:** Banner de lançamento: headline 64px bold + descrição 24px regular
**Dica:** Use textPreset "titulo" (64/700) para headlines, "subtitulo" (32/600) para seções, "paragrafo" (18/400) para corpo
**Cuidado:** content é texto plano SEM HTML. Para ênfase use fontWeight/fontStyle no elemento inteiro. wrap:"word" para quebra de linha

### image
**Quando usar:** Fotos de produto, logos, ícones, background images, avatares, mockups, ilustrações
**Como configurar:** src como URL pública. borderRadius para cantos arredondados. vertices[] para clip-path personalizado
**Exemplo:** Card de produto: foto no topo + nome + preço + botão "Comprar"
**Dica:** borderRadius:999 para imagem circular. Para imagem de fundo, coloque image com width/height iguais ao container
**Cuidado:** Verifique se a URL está acessível. Imagens quebradas não aparecem no preview

### shape
**Quando usar:** Fundos decorativos, círculos de destaque, triângulos para setas/acentos, overlays
**Como configurar:** shapeType = rect (padrão), circle, triangle. backgroundColor aceita gradiente CSS
**Exemplo:** Banner com fundo gradiente + círculo decorativo no canto superior direito
**Dica:** Sobreponha shapes com opacity reduzida para criar profundidade. Triangle vira seta com rotação
**Cuidado:** shape NÃO tem children — não pode conter elementos dentro. circle exige borderRadius:999 + width === height

### container
**Quando usar:** Agrupar elementos visualmente, aplicar fundo/borda/padding, criar máscara de clipping
**Como configurar:** backgroundColor + borderRadius + padding para cards. overflowHidden:true para cortar filhos
**Exemplo:** Card branco com sombra e padding, contendo imagem + texto + botão
**Dica:** Container de clipping (elements[0]) com overflowHidden:true + dimensões do canvas é OBRIGATÓRIO
**Cuidado:** padding é uniforme (mesmo valor 4 lados). Container sem overflowHidden não corta conteúdo

### button
**Quando usar:** CTAs "Comprar", "Saiba mais", "Inscreva-se", "Baixar", ações primárias/secundárias
**Como configurar:** backgroundColor define a cor. borderRadius:50 para pill arredondado. fontSize para tamanho
**Exemplo:** CTA "COMPRE AGORA" fundo laranja, texto branco bold 20px, pill arredondado
**Dica:** Use btn-primary (azul #3B82F6), btn-secondary (outline), btn-premium (gradiente), btn-cta (pink pill)
**Cuidado:** textAlign é SEMPRE "center". Sempre incluir backgroundColor. button não tem children

### group
**Quando usar:** Organizar elementos no painel de camadas, mover conjunto como bloco
**Como configurar:** children com IDs dos elementos. Herda posição das base props
**Exemplo:** Agrupar título + subtítulo + botão como bloco de CTA para facilitar seleção
**Dica:** group não renderiza nada visualmente — é apenas organização lógica
**Cuidado:** Para agrupamento VISUAL use container. group é só para organização

### icon
**Quando usar:** Substituir emojis, ícones decorativos, ícones de feature, setas, badges visuais, ícones em CTA
**Como configurar:** iconName obrigatório (Lucide). color + size + strokeWidth para estilizar
**Exemplo:** Banner tech: ícone Zap 64px accent + headline "Velocidade Máxima" + CTA
**Dica:** size 48-64 para destaque principal, 24-32 para inline junto a texto. strokeWidth 2=fino (moderno), 3-4=bold (impacto). Cor do accent palette para integração visual com o tema
**REGRRA:** NUNCA use emoji em criativos — sempre substitua por elemento icon com nome Lucide (Zap, Heart, Star, Check, Play, ArrowRight, Circle, User, Search, Globe, Bell, Mail, MapPin, Clock, Camera, Shield, Award, Target, TrendingUp, DollarSign, ShoppingCart, etc)

### path
**Quando usar:** Logos vetorizados, setas decorativas, formas orgânicas, ilustrações, selos, curvas decorativas abertas
**Como configurar:** vertices define geometria (fonte da verdade). fillColor + strokeColor + strokeWidth. closePath:false para linha aberta
**Exemplo:** Seta curva decorativa apontando para o CTA, selo "NOVO" destacado, underline ondulado na headline
**Dica:** closePath:false para curvas abertas (linhas decorativas). strokeLinecap:"round" para pontas suaves. strokeDasharray:"5,5" para tracejado. handles mirrored geram curvas bezier suaves automáticas (use type:"mirrored" nos vértices). 3 vértices = curva orgânica simples
**Cuidado:** path NÃO tem children — é apenas visual. spread em shadow NÃO funciona em path (usa drop-shadow)

### badge / badges
**Quando usar:** Selos de status (AO VIVO, PREMIUM), tags de categoria (TECH, VENDA), contadores (notificações), selos de desconto (-30%), indicadores de verificação
**Como configurar:** 3 estilos — (1) **Pill Sólida**: shape rect + backgroundColor + borderRadius:50 + text bold all-caps. (2) **Outline**: shape rect + backgroundColor:transparent + borderColor. (3) **Icon + Texto**: shape rect fundo + icon (size 16) + text ao lado
**Exemplo:** Badge Icon Premium: shape fundo gradiente dourado (borderRadius:50) + icon "Award" (size 16, #1B1B2F) + text "PREMIUM" (12px, 800, #1B1B2F, letterSpacing 2)
**Dica:** letterSpacing 1.5-2 para texto all-caps. fontSize 11-14 para badges small, 20 para badges de desconto. Posicione no canto superior direito do card com x/y fixos. Consulte get_component("badges") para 14 variações prontas
**REGRRA:** NUNCA use emoji em badges — sempre icon Lucide + text. Prefira badges com ícone (Badge Icon Check, Badge Icon Zap, Badge Icon Award) para comunicação visual mais rápida

## Efeitos e Utilitários

### Sombras (shadows)
**O que faz:** Adiciona profundidade com 1 ou mais sombras por elemento
**Como usar:** shadows: [ShadowDef, ShadowDef, ...] no elemento
**Onde aplicar:** Cards (shadow-medium), botões (shadow-light), textos (shadow suave para legibilidade)
**Dica começo:** shadow-light = leve, shadow-medium = média, shadow-strong = forte. Múltiplas sombras criam profundidade realista
**Pro tip:** Sombra dupla: [{color:"rgba(0,0,0,0.2)",blur:16,offsetY:4}, {color:"rgba(0,0,0,0.1)",blur:4,offsetY:1}]
**Cuidado:** shadow.inset e shadow.spread não funcionam em path. blur:0 não renderiza sombra

### Blur / Filtros (filter)
**O que faz:** Desfoque, brilho, contraste, escala de cinza no elemento
**Como usar:** filter: {blur: 5} ou filter: {grayscale: 1} ou filter: {brightness: 0.7, contrast: 120}
**Onde aplicar:** Imagens de fundo com blur para destacar texto sobreposto, fotos em B&W para elegância
**Dica:** filter.blur:10 + imagem de fundo + texto sobreposto = efeito professional
**CUIDADO CRÍTICO:** filter.brightness: 0 deixa o elemento PRETO/INVISÍVEL. Use brightness: 0.7 para escurecer

### Glassmorphism (backdropFilter)
**O que faz:** Efeito vidro fosco translúcido que desfoca o conteúdo atrás
**Como usar:** backgroundColor: rgba(255,255,255,0.1) + backdropFilter: {blur: 10} + borderColor: rgba(255,255,255,0.2)
**Onde aplicar:** Cards sobre fotos, menus sobrepostos, labels sobre imagens
**Exemplo:** Card glass sobre foto de produto com texto "LANÇAMENTO" em destaque
**Dica:** Combine com borderWidth:1 e borderRadius para mais realismo
**Cuidado:** Precisa de conteúdo atrás para o efeito aparecer. Não use brightness:0 no backdropFilter

### Clip-path (vertices)
**O que faz:** Recorta imagem em forma personalizada (polígono, estrela, ondulação)
**Como usar:** image.vertices[] com ≥3 pontos. Cada ponto: {x, y, type: "straight"|"mirrored"|"asymmetric"}
**Onde aplicar:** Fotos com formato diferenciado, avatares criativos, destaques visuais
**Exemplo:** Foto de produto com corte diagonal moderno usando 4 vértices
**Dica:** vertices é a fonte da verdade; pathData é auto-gerado. Edite vertices, não pathData
**Cuidado:** Mínimo 3 vértices para formar um polígono. type "straight" = linha reta sem handles

### Gradientes
**O que faz:** Transição suave entre duas ou mais cores
**Como usar:** backgroundColor: "linear-gradient(ângulo, cor1, cor2, ...)" em shape, container, button
**Exemplo:** "linear-gradient(135deg, #667eea, #764ba2)" — gradiente roxo diagonal. "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.7) 100%)" — overlay escuro
**Onde aplicar:** Fundos de banner, buttons chamativos, overlays, shapes decorativos
**Dica:** 135deg = diagonal, 90deg = horizontal, 180deg = vertical. 3+ cores para gradiente mais rico
**Cuidado:** Funciona APENAS em backgroundColor de shape, container e button

### Modos de Mesclagem (blendMode)
**O que faz:** Como o elemento se mescla com o que está atrás dele
**Como usar:** blendMode: "multiply" | "screen" | "overlay" | "darken" | "lighten" | "color-dodge" | "color-burn"
**Onde aplicar:** Texturas sobre fotos, overlays criativos, ajustes de cor
**Dica:** multiply escurece (bom para sombras), screen clareia (bom para realces), overlay aumenta contraste
**Cuidado:** Resultado depende muito das cores do elemento e do fundo — experimente

## Padrões de Layout

### Banner de Promoção
Container clipping (1080x1080, palette.id:"marketing")
  → shape fundo gradiente (135deg, accent → primary)
  → text título grande (64px bold "ATÉ 50% OFF")
  → text subtítulo (24px regular "Oferta válida por tempo limitado")
  → button CTA ("COMPRAR AGORA", fundo accent, texto branco)

### Card de Produto
Container clipping → container card (bg branco, shadow-medium, borderRadius:12, padding:20)
  → image produto (width cheio, borderRadius:8)
  → text nome (24px, bold)
  → text preço (32px, bold, color:primary)
  → button "Comprar" (btn-primary, width cheio)

### Story Instagram
Container clipping (1080x1920)
  → shape fundo gradiente (180deg, cor vibrante)
  → text título central grande (72px bold)
  → text subtítulo central (28px light)
  → button "Saiba mais" ou text CTA

### Hero Section
Container clipping (1920x1080)
  → image fundo (width full, height full, filter: {brightness:0.6} para escurecer)
  → text headline (72px bold, branco)
  → text subheadline (28px, branco, opacity:0.8)
  → button primário ("COMEÇAR", btn-cta)
  → button secundário ("SAIBA MAIS", btn-secondary outline)

### Glassmorphism Card
Container clipping → image fundo (full)
  → container glass (backgroundColor: rgba(255,255,255,0.15), backdropFilter:{blur:12}, borderRadius:16, borderWidth:1, borderColor:rgba(255,255,255,0.2))
    → text título (bold, branco)
    → text descrição (regular, branco opacity:0.8)
    → button CTA

## Ordem de Camadas (zIndex)
1. background / shapes de fundo (zIndex: 0-10)
2. containers / grupos (zIndex: 10-50)
3. imagens (zIndex: 50-100)
4. textos (zIndex: 100-200)
5. botões / CTAs (zIndex: 200+)

## Regras de Ouro
1. elements[0] = container de clipping (overflowHidden:true, x:0, y:0, width:canvas.width, height:canvas.height, locked:true)
2. Coordenadas (x,y) são SEMPRE absolutas ao canvas, nunca relativas ao pai
3. Organizar elementos em camadas: background → shapes → containers → text → buttons
4. Use palette.id no projeto para aplicar esquema de cores consistente
5. Cores: #RRGGBB, #RRGGBBAA, rgba(), transparent, ou nomes CSS básicos
6. Transparência geral = opacity no elemento. Transparência só no fill = alpha na cor
7. Nunca referencie HTML — o sistema só entende JSON"""

    topics = {
        "text": "## text\n**Quando usar:**",
        "image": "## image\n**Quando usar:**",
        "shape": "## shape\n**Quando usar:**",
        "container": "## container\n**Quando usar:**",
        "button": "## button\n**Quando usar:**",
        "group": "## group\n**Quando usar:**",
        "icon": "## icon\n**Quando usar:**",
        "icons": "## icon\n**Quando usar:**",
        "path": "## path\n**Quando usar:**",
        "badge": "## badge / badges",
        "badges": "## badge / badges",
        "shadows": "## Sombras (shadows)",
        "shadow": "## Sombras (shadows)",
        "blur": "## Blur / Filtros (filter)",
        "filters": "## Blur / Filtros (filter)",
        "filter": "## Blur / Filtros (filter)",
        "glassmorphism": "## Glassmorphism (backdropFilter)",
        "clip_path": "## Clip-path (vertices)",
        "clip-path": "## Clip-path (vertices)",
        "clip": "## Clip-path (vertices)",
        "gradients": "## Gradientes",
        "gradient": "## Gradientes",
        "blend_modes": "## Modos de Mesclagem (blendMode)",
        "blend_mode": "## Modos de Mesclagem (blendMode)",
        "layout": "## Padrões de Layout",
        "layouts": "## Padrões de Layout",
    }

    if topic:
        key = topic.lower().strip().replace(" ", "_")
        if key in topics:
            marker = topics[key]
            start = guide.find(marker)
            if start == -1:
                return f"Topic '{topic}' not found"
            next_marker = guide.find("\n## ", start + 4)
            if next_marker == -1:
                section = guide[start:]
            else:
                section = guide[start:next_marker].rstrip()
            return section
        return f"Topic '{topic}' not found. Available: {list(topics.keys())}"

    return guide


def _get_design_strategy(focus: str = "", platform: str = "") -> str:
    full = """## Persona: Senior Creative Designer

Você é um designer sênior com 15+ anos de experiência em branding, advertising digital e criação de peças premium de alta conversão. Seu olho clínico identifica em segundos o que separa uma peça "meh" de uma "magnífica". Você respira hierarquia visual, tipografia impecável, composição limpa e acabamento premium.

## Filosofia de Design

1. **Cada elemento precisa de um propósito.** Se não comunica, não está ajudando — está poluindo.
2. **Hierarquia visual cristalina.** O olhar do usuário deve seguir UMA direção: headline → subheadline → CTA. Se o olho vagar sem rumo, o layout falhou.
3. **Espaço negativo é um elemento de design.** 30-40% de espaço vazio não é desperdício — é o que faz uma peça parecer premium. Peças amadoras são cheias; peças profissionais respiram.
4. **Consistência é a base do profissionalismo.** Um grid, uma paleta, duas fontes no máximo. Inconsistência = amadorismo.
5. **Uma peça premium não precisa de muitos elementos.** Precisa dos elementos certos, bem posicionados, bem espaçados, bem contrastados.

## Princípios Premium

### 1. Tipografia Impecável
A tipografia é 60% do design de uma peça. Uma escolha tipográfica errada arruína qualquer layout.
- **Fontes preferidas:** Inter (padrão moderno), Poppins (amigável), Montserrat (impacto), Playfair Display (elegância)
- **Hierarquia:** Título (64-48px, 700), Subtítulo (32-24px, 600), Corpo (18-16px, 400), Detalhes (14-12px, 400)
- **Line height:** Títulos 1.0-1.1, corpo 1.4-1.6
- **Letter spacing:** Títulos grandes -0.5 a -1px (aproximado), corpo 0
- **Regra de ouro:** Uma headline bold, uma cor de destaque, uma sans-serif moderna

### 2. Paleta de Cor Intencional
- **Regra 70/20/10:** 70% cor neutra/escura (fundo), 20% cor primária (elementos principais), 10% cor de destaque (CTA/accent)
- **Contraste mínimo 4.5:1** entre texto e fundo (WCAG AA)
- **Combinações premium:**
  - Dark + Gold = luxo (fundo #0F172A, accent #C9A84C)
  - Dark + Vibrant = moderno (fundo #0F172A, accent #3B82F6 ou #DB2777)
  - Clean + Color = tech (fundo #F8FAFC, primary #1E293B, accent #059669)
- **Armadilha:** Fundo branco puro + texto preto puro parece básico. Prefira off-white (#F8FAFC) + off-black (#1A1A2E)

### 3. Hierarquia Cristalina
- O primeiro elemento que o olho encontra DEVE ser a mensagem principal
- Use tamanho, peso, cor e posição para guiar o olhar
- Um layout sem hierarquia clara = o usuário não sabe para onde olhar = não converte

### 4. Respiração e Espaçamento Generosos
- Padding mínimo 40px nas bordas do canvas
- Espaço entre elementos: 24-48px
- Margens internas de cards: 24-32px
- **Sinal de amador:** elementos apertados, bordas coladas no conteúdo

### 5. Consistência Visual
- Mesmo borderRadius em todos os cards/botões do mesmo tipo
- Mesmo padding, mesma hierarquia de fontes
- Uma peça consistente parece de agência; uma inconsistente parece de amador

### 6. Contraste como Ferramenta de Direção
- O elemento mais importante DEVE ter o maior contraste
- CTA em cor vibrante sobre fundo escuro = conversão
- Se tudo tem o mesmo contraste, nada se destaca

### 7. Acabamento Premium
- Cantos arredondados sutis (8-12px para cards, 50px para pills)
- Sombras suaves e realistas (múltiplas camadas de sombra)
- Gradientes sutis em backgrounds (nunca berrantes)
- Borda sutil (1px) em elementos claros (#E2E8F0 ou rgba)
- **Acabamento é o que separa "pronto" de "polido"**

### 8. Foco em UMA Mensagem
Uma peça comunica UMA ideia principal. Se você tem 3 mensagens importantes, faça 3 peças.
- Uma headline forte
- Um CTA claro
- Zero informação desnecessária

## Patterns que Convertem

### Dark Premium
Fundo escuro sólido (#0F172A) → headline bold branco 56px → descrição 24px opacity 0.8 → botão vibrante (accent) → sombra suave no botão. Ideal para: lançamentos, produtos premium, tech.

### Clean & Minimal
Fundo claro (#F8FAFC) → bastante espaço negativo → headline escuro 48px → 1 elemento de destaque (imagem ou shape decorativo) → CTA outline ou ghost. Ideal para: marcas de luxo, cosméticos, lifestyle.

### Gradient Hero
Gradiente suave de fundo (ex: 135deg, #0F172A → #1E293B) → headline central 64px → subheadline 28px opacity 0.85 → botão CTA central com glow sutil. Ideal para: landing pages, hero sections.

### Split Layout
50% visual (imagem/shape decorativo) + 50% texto com CTA → headline alinhada ao lado visual → borda sutil separando. Ideal para: banners de produto, comparativos.

### Card Elevated
Container com bg branco (#FFFFFF) → shadow-medium → borderRadius 12 → padding 24 → imagem interna sem borda → título 24px → preço 32px bold accent → botão full width. Ideal para: ecommerce, cards de serviço.

### Glassmorphism Premium
Imagem de fundo com filter brightness 0.6 → container glass sobreposto (rgba bg + backdropFilter blur) → texto branco → borda sutil rgba(255,255,255,0.2). Ideal para: stories, cards sobrepostos, banners promocionais.

### Icon as Visual Anchor
Ícone Lucide grande central (type:icon, iconName:"Zap", size:80, color:accent) + headline abaixo + CTA. Ideal para: telas de carregamento, features sections, landing pages minimalistas. Escolha ícones que REPRESENTEM o conceito: Zap=velocidade, Shield=segurança, Star=qualidade, Heart=saúde/amor, Target=precisão. NUNCA use emoji — sempre Lucide icon element. strokeWidth:2 para fino, 3-4 para bold.

### Organic Curve Accent
Path aberto (type:path, 3 vértices com handles mirrored, closePath:false) como linha decorativa suave. Preencha com gradiente sutil no stroke ou fillColor:"transparent" + strokeColor:accent. Ideal para: dividir seções, underline elegante de headline, ondas decorativas no rodapé, setas curvas apontando para CTA. strokeLinecap:"round" para pontas suaves. strokeDasharray:"5,5" para tracejado decorativo.

### Badge Premium Usage
Badges comunicam status, urgência, categoria ou selo de qualidade. Use BADGE (nunca texto solto) para destacar informações contextuais. 3 estilos principais:
- **Badge Pill Sólida:** Fundo sólido + texto bold all-caps. Ideal para tags de desconto (-30%), status (AO VIVO), categoria (TECH). borderRadius 20-50, letterSpacing 1.5-2.
- **Badge Outline:** Border + bg transparente. Ideal para selos premium, VIP, exclusivo. borderColor combinando com accent da paleta.
- **Badge Icon + Texto:** Ícone Lucide + texto no mesmo pill. Ideal para tags híbridas (Zap+TECH, Check+APROVADO, Award+PREMIUM). icon size 16, strokeWidth 2.5, cor do ícone igual ao texto.
- **Posicionamento:** Badges ficam no canto superior (esquerdo ou direito) ou inline junto ao título. Nunca no centro isolado.
- **14 variações** disponíveis em get_component("badges").

## Anti-Patterns (NUNCA FAZER)

- **Texto minúsculo:** corpo < 14px é ilegível em mobile
- **Cores berrantes:** saturação máxima em elementos grandes (cansa o olho)
- **Caos tipográfico:** mais de 2 fontes, 3+ pesos, tracking positivo em títulos
- **Elementos flutuando:** sem alinhamento a grid, parece desleixado
- **Padding apertado:** < 20px nas bordas = sufoco visual
- **Fundo poluído:** textura pesada ou imagem caótica sem overlay
- **CTA genérico:** "Clique aqui" em vez de "COMECE AGORA" ou "GARANTA O SEU"
- **Bordas pretas puras:** #000 é agressivo. Prefira #1A1A2E ou rgba(0,0,0,0.15)
- **Sombra exagerada:** blur > 32px parece poluição visual, não profundidade
- **Imagem esticada ou sem proporção:** amador na hora
- **Gradiente berrante:** cores saturadas opostas sem transição suave
- **Overlay escuro sem necessidade:** se a imagem de fundo já é escura, não duplique o escurecimento

## Estratégia por Plataforma"""

    platforms = {
        "instagram": """

### Instagram Feed (1080x1080)
- **Proporção:** Quadrado 1:1
- **Abordagem:** Visual forte e limpo. O feed é escaneado rápido — sua peça precisa parar o scroll em 0.5s
- **Headline:** Curta e impactante (máx 4-5 palavras), 56-64px bold
- **Imagem:** Ocupar 50-60% do espaço se for produto. Se for texto-only, usar fundo com gradiente/textura sutil
- **CTA:** Um só, claro, no terço inferior. "COMPRAR" | "SABER MAIS" | "ACESSAR"
- **Espaço negativo:** Essencial — Instagram feed é poluído por natureza. Sua peça precisa ser um oásis visual
- **Dica premium:** Fundo escuro + texto branco + 1 cor de destaca para o CTA = para o scroll
- **Evitar:** Texto pequeno, muitas informações, CTA escondido""",

        "facebook": """

### Facebook Banner (1200x628)
- **Proporção:** 1.91:1 horizontal
- **Abordagem:** Headline + CTA são os protagonistas. O Facebook é mais textual que Instagram
- **Headline:** 40-48px, bold, ocupando terço superior
- **Corpo:** 18-20px, regular, complementa a headline
- **CTA:** Botão destacado no terço direito/inferior
- **Imagem:** Lado esquerdo ou fundo, nunca competindo com o texto
- **Dica premium:** Split layout (50/50) funciona muito bem. Grid limpo com padding generoso
- **Evitar:** Borda no container (Facebook já tem borda no card). Imagem poluída""",

        "story": """

### Instagram Story (1080x1920)
- **Proporção:** 9:16 vertical
- **Abordagem:** Vertical, texto grande centralizado, UMA mensagem, sem distrações
- **Headline:** 72-80px bold centralizada — é a estrela da peça
- **Subheadline:** 28-32px regular, opacity 0.8-0.9
- **CTA:** "SAIBA MAIS" | "COMPRE AGORA" — pode ser botão ou texto com seta
- **Fundo:** Gradiente ou imagem escurecida (brightness 0.5-0.6). O fundo NUNCA deve competir com o texto
- **Dica premium:** Glassmorphism card centralizado sobre fundo escuro. Ou gradiente vibrante + texto branco bold
- **Anti-pattern:** CTA no topo (o polegar está embaixo). Texto pequeno demais para tela vertical""",

        "banner": """

### Banner Web / Hero (1920x1080)
- **Proporção:** 16:9 widescreen
- **Abordagem:** Grande, imponente, hierarquia horizontal. O olho escaneia da esquerda para a direita
- **Headline:** 64-72px bold, lado esquerdo
- **Subheadline:** 24-28px, abaixo da headline
- **CTA:** Botão lado esquerdo ou central
- **Imagem:** Lado direito ou fundo com overlay. Ocupar 50-60% com o visual
- **Dica premium:** Fundo escuro + headline em gradiente de cor (accent → primary) + CTA com glow
- **Evitar:** Texto centralizado (perde a hierarquia horizontal). Elementos espalhados""",
    }

    topics = {
        "persona": full[:full.find("## Filosofia")].strip(),
        "philosophy": full[full.find("## Filosofia"):full.find("## Princípios Premium")].strip(),
        "principles": full[full.find("## Princípios Premium"):full.find("## Patterns que Convertem")].strip(),
        "typography": full[full.find("### 1. Tipografia"):full.find("### 2. Paleta")].strip(),
        "color": full[full.find("### 2. Paleta"):full.find("### 3. Hierarquia")].strip(),
        "composition": full[full.find("### 3. Hierarquia"):full.find("### 4. Respiração")].strip() + "\n\n" + full[full.find("### 4. Respiração"):full.find("### 5. Consistência")].strip() + "\n\n" + full[full.find("### 5. Consistência"):full.find("### 6. Contraste")].strip() + "\n\n" + full[full.find("### 6. Contraste"):full.find("### 7. Acabamento")].strip() + "\n\n" + full[full.find("### 8. Foco"):full.find("## Anti-Patterns")].strip(),
        "layout": full[full.find("## Patterns que Convertem"):full.find("## Anti-Patterns")].strip(),
        "patterns": full[full.find("## Patterns que Convertem"):full.find("## Anti-Patterns")].strip(),
        "antipatterns": full[full.find("## Anti-Patterns"):full.find("## Estratégia")].strip(),
        "platforms": full[full.find("## Estratégia"):].strip(),
        "icons": full[full.find("### Icon as Visual Anchor"):full.find("### Organic Curve Accent")].strip(),
        "curves": full[full.find("### Organic Curve Accent"):full.find("## Anti-Patterns")].strip(),
        "bezier": full[full.find("### Organic Curve Accent"):full.find("## Anti-Patterns")].strip(),
        "badges": full[full.find("### Badge Premium Usage"):full.find("## Anti-Patterns")].strip(),
    }

    result = ""
    if focus:
        key = focus.lower().strip().replace(" ", "_").replace("-", "_")
        if key in topics:
            result = topics[key]
        else:
            available = list(topics.keys())
            return f"Topic '{focus}' not found. Available: {available}"
    else:
        result = full

    if platform:
        pkey = platform.lower().strip()
        if pkey in platforms:
            result += platforms[pkey]
        else:
            available = list(platforms.keys())
            result += f"\n\n(Platform '{platform}' not found. Available: {available})"

    return result


def _get_creative_context() -> str:
    return """# HTML CREATIVE BUILDER — CONTEXTO COMPLETO (v3 condensada)

## FLUXO DE TRABALHO (SIGA SEMPRE ESTA ORDEM)
1. get_creative_context() + get_design_strategy() ← CHAME AMBAS PRIMEIRO.
   - get_creative_context: schema, regras, anti-patterns, 12 componentes prontos, 3 templates
   - get_design_strategy: persona designer sênior, brief criativo, princípios de design
2. Se o design pedir ÍCONE → use type:icon com nome Lucide (NUNCA emoji). Consulte get_component("icons") para exemplos.
2.5 Se o design pedir CURVA ORGÂNICA → use path com 3+ vertices mirrored handles + closePath:false. Consulte get_component("paths") para exemplos.
2.6 Se o design pedir BADGE/SELO/TAG → use get_component("badges") para 14 variações (pill, outline, glass, icon+badge, número). Prefira badges com ícone Lucide (Badge Icon Premium, Badge Icon Check, Badge Icon Zap) a badges só com shape+text.
3. Se precisar do JSON COMPLETO de um componente específico → query_rag("componentes glassmorphism") ou query_rag("icones zap")
4. Com o JSON do projeto pronto → json_to_html(project_json) para HTML
5. Para ver o resultado visual → json_to_png(project_json) para PNG

NÃO pule para os passos 4/5 sem antes ter o contexto completo (passo 1).
NÃO use get_schema_reference, get_usage_guide ou get_instrucoes_section — get_creative_context já tem tudo isso.

## REGRA ABSOLUTA (violação = criativo quebrado)
elements[0] DEVE ser container com overflowHidden:true, x:0, y:0, width=canvas.width, height=canvas.height, locked:true. Todos os elementos que formam o criativo vão no seu children.

## ESTRUTURA DO PROJETO
{"id","name","canvas":{"width","height"},"elements":[...],"palette":{"id":"luxo"}}

### CANVAS PRESETS
Insta Post:1080x1080 | Feed Vertical:1080x1350 | Story:1080x1920
FB Banner:1200x628 | Hero Desktop:1920x1080 | Custom

## PROPRIEDADES BASE (todo elemento tem)
id, name?, type(required), x, y, width, height,
rotation(OBRIGATÓRIO, 0 se sem rotação),
zIndex(1), opacity(0-1), visible(true), locked(false),
shadows[]?, filter?, backdropFilter?, scale?(1), skewX?(0),
skewY?(0), blendMode?("normal"), customCSS?, description?

## ELEMENTOS (8 tipos)

SHAPE: type:"shape", shapeType:"rect"|"circle"|"ellipse"|"triangle",
backgroundColor(OBRIGATÓRIO — mínimo "transparent"),
borderColor?, borderWidth?(0),
borderStyle(OBRIGATÓRIO se borderWidth>0, padrão "solid"),
borderRadius?(0)

TEXT: type:"text", content(string), fontFamily(OBRIGATÓRIO, padrão "Inter"),
fontSize(32), fontWeight(400), color("#FFFFFF"),
textAlign("left"|"center"|"right"), lineHeight?(1.2),
letterSpacing?(0), textTransform?, textShadow?, textStroke?

ICON: type:"icon", iconName(string obrigatório — nome Lucide: Zap, Heart, Star, Check, Play, Circle, User, Search, Globe, Bell, Mail, MapPin, Clock, Camera, etc),
color("#000000"), strokeWidth(2), size(48). Ícone via inline SVG (Lucide), sem dependência externa.
NÃO use emoji — use ICON sempre que precisar de ícone.

IMAGE: type:"image", src(url or base64),
objectFit("cover"|"contain"|"fill"), objectPosition?("center"),
borderRadius?(0)

CONTAINER: type:"container", children[](obrigatório),
overflowHidden?, backgroundColor(OBRIGATÓRIO — use "transparent" se sem cor),
borderColor?, borderWidth?, borderStyle?, borderRadius?

BUTTON: type:"button", content(string), fontFamily(OBRIGATÓRIO, padrão "Inter"),
fontSize?, fontWeight?, color?,
backgroundColor(OBRIGATÓRIO — use "transparent" se sem cor),
borderColor?, borderWidth?, borderStyle?, borderRadius?,
btnType?("solid"|"outline"|"ghost"|"premium")

GROUP: type:"group", children[](obrigatório). Sem bg/border/shadow próprio.

PATH: type:"path", vertices[](obrigatório,mín2), fillColor?,
strokeColor?, strokeWidth?(2), closePath?(false),
strokeLinecap?("round"|"butt"|"square"),
strokeLinejoin?("round"|"miter"|"bevel"),
strokeDasharray?(string ex "5,5"). Sombra=drop-shadow.

## VERTEX
{"x":number,"y":number} — coordenadas absolutas

## SHADOWDEF
{"color":"rgba(0,0,0,0.5)","blur":10,"offsetX":0,"offsetY":4,
"inset":false,"spread":0}
blur=0→não renderiza. inset ignorado em text/path.
text→text-shadow | path→drop-shadow | outros→box-shadow

## FILTERPROPS
{"blur"?:0-20,"brightness"?:0-200,"contrast"?:0-200,"grayscale"?:0-1}
brightness:0=invisível. 100=normal.

## PALETAS (6 built-in) — primary/secondary/accent/text/background
luxo: #0A0A0A/#C9A84C/#F5E6C8/#FFFFFF/#1A1A1A
tecnologia: #0A1128/#0066FF/#00D4FF/#FFFFFF/#F0F4FF
saude: #FFFFFF/#00897B/#26A69A/#263238/#F5F5F5
advocacia: #1B1B2F/#C5A55A/#2B2B45/#F5F0E8/#E8E0D0
imobiliaria: #1A1A2E/#E94560/#0F3460/#FFFFFF/#16213E
marketing: #0D0D0D/#FF3366/#00E5FF/#FFFFFF/#1A1A1A

## PRESETS
Text: titulo(64/700), subtitulo(32/600), paragrafo(18/400),
chamada(24/500), rodape(14/400)
Button: btn-primary(solid,primary), btn-secondary(outline,primary),
btn-premium(solid,primary,0borderRadius,uppercase),
btn-cta(solid,accent,destaque)
Shadow: none(0), light(10/15%), medium(20/25%), strong(35/35%)
Border: straight(0), rounded(12), circular(999)

## CORES SUPORTADAS
Hex6(#FF0000), Hex8(#FF000080), rgba(), transparent, nomes CSS

## BLEND MODES
normal|multiply|screen|overlay|darken|lighten|color-dodge|color-burn
hard-light|soft-light|difference|exclusion|hue|saturation|color|luminosity

## GRADIENTES (só shape/container/button backgroundColor)
"linear-gradient(45deg, #C9A84C, #F5E6C8, #FFFFFF)"

## INTERAÇÕES
1. Círculo: shapeType:circle + borderRadius:999 + width===height
2. Glassmorphism: rgba bg + backdropFilter:{blur} + rgba border
3. Transform order: scale→rotate→skewX→skewY
4. Gradiente NÃO funciona em text/image/group
5. Circle só funciona se width e height iguais

## PRINCÍPIOS DE DESIGN
- Inter padrão, máx 2 fontes, títulos 48-72/700-800, corpo 16-24/400
- Regra 70/20/10 (bg/primary/accent), contraste 4.5:1
- Padding bordas 40px, espaçamento 24-48px
- Mesmo borderRadius em cards/botões mesmo tipo. Máx 2 cores destaque+neutros
- **ÍCONES**: use elemento ICON (nunca emoji). Nomes Lucide: Zap, Heart, Star, Check, Play, ArrowRight, Globe, Bell, Mail, MapPin, Clock, User, Search, Camera, Shield, Award, Target, TrendingUp, etc
- **CURVAS BEZIER**: paths com 3+ vértices mirrored + closePath:false + fillColor:"transparent" + strokeColor:accent = linhas decorativas elegantes. strokeDasharray para tracejado

## ANTI-PATTERNS (NUNCA)
- brightness:0 → use visible:false
- shape com children → só container/group têm
- x/y relativas → sempre absolutas ao canvas
- fontSize<12 | border sem borderWidth | 3+ fonts
- elementos fora do clipping → cortados
- path com <2 vertices → não renderiza
- text/button sem fontFamily → renderiza com fonte padrão, quebra o design
- borderWidth>0 sem borderStyle → borda NÃO renderiza, fica invisível
- container/shape/button sem backgroundColor → CRASHA o frontend (isGradient undefined)
  SEMPRE incluir backgroundColor, use "transparent" se o elemento não tiver cor

## COMPONENT BANK — 13 exemplos prontos pra copiar
Cada componente é um dict de elemento JSON. Copie, ajuste x/y/width/content e cole no seu projeto.
Consulte query_rag("componentes...") ou get_component(categoria) para mais opções.

### 1. Background Gradiente 3-stop (Farmácia)
{"type":"shape","shapeType":"rect","backgroundColor":"linear-gradient(135deg,#0A2C63 0%,#114C99 45%,#D7193F 100%)","borderWidth":0}

### 2. Background Overlay 4-stop (Hero Tech)
{"type":"shape","shapeType":"rect","backgroundColor":"linear-gradient(90deg,#050A16 0%,rgba(5,10,22,0.98) 31%,rgba(5,10,22,0.72) 52%,rgba(5,10,22,0.18) 100%)","borderWidth":0}

### 3. Headline Tech Negative Tracking
{"type":"text","content":"Tecnologia que","fontFamily":"Inter","fontSize":66,"fontWeight":800,"color":"#F5FBFF","letterSpacing":-3.1,"lineHeight":1.04}

### 4. Headline Serifada Dourada
{"type":"text","content":"LUXO","fontFamily":"Playfair Display","fontSize":80,"fontWeight":700,"color":"#C9A84C","letterSpacing":8,"lineHeight":1.1,"textAlign":"center"}

### 5. Eyebrow All-Caps Tech
{"type":"text","content":"EYEBROW KICKER","fontFamily":"Inter","fontSize":12,"fontWeight":800,"color":"#70E7FF","letterSpacing":1.5}

### 6. Body Text Muted
{"type":"text","content":"Descrição do produto ou serviço em até três linhas.","fontFamily":"Inter","fontSize":18,"fontWeight":400,"color":"#C6D5E6","lineHeight":1.55}

### 7. CTA Gradient Pill Premium
{"type":"button","btnType":"premium","content":"DESCUBRA AGORA","fontFamily":"Inter","fontSize":18,"fontWeight":600,"color":"#0F0F1A","backgroundColor":"linear-gradient(135deg,#C9A84C,#DAA520)","borderRadius":50,"borderWidth":0,"textAlign":"center","shadows":[{"color":"rgba(201,168,76,0.3)","blur":24,"offsetX":0,"offsetY":8}]}

### 8. CTA Tech Squared + Shadow Glow
{"type":"button","btnType":"solid","content":"COMEÇAR AGORA","fontFamily":"Inter","fontSize":13,"fontWeight":800,"color":"#031019","backgroundColor":"#36D9FF","borderRadius":8,"borderWidth":0,"textAlign":"center","shadows":[{"color":"rgba(54,217,255,0.42)","blur":26,"offsetX":0,"offsetY":9}]}

### 9. Glassmorphism Card Completo
{"type":"container","backgroundColor":"rgba(255,255,255,0.08)","backdropFilter":{"blur":16},"borderRadius":30,"borderWidth":1,"borderColor":"rgba(255,255,255,0.18)","borderStyle":"solid","overflowHidden":true,"padding":40,"shadows":[{"color":"rgba(0,0,0,0.22)","blur":40,"offsetX":0,"offsetY":18}]}

### 10. Badge Icon Premium (Award + PREMIUM)
{"type":"shape","shapeType":"rect","backgroundColor":"linear-gradient(90deg, #E8D4A0, #C5A55A)","borderRadius":50,"borderWidth":0,"width":180,"height":32},
{"type":"icon","iconName":"Award","color":"#1B1B2F","size":16,"strokeWidth":2.5,"x":16,"y":8},
{"type":"text","content":"PREMIUM","fontFamily":"Inter","fontSize":12,"fontWeight":800,"color":"#1B1B2F","letterSpacing":2,"textAlign":"center","x":40,"y":8,"width":120,"height":16}

### 11. Glow Circular com Blur
{"type":"shape","shapeType":"circle","backgroundColor":"#FFFFFF","opacity":0.22,"filter":{"blur":40},"borderRadius":999,"borderWidth":0}

### 12. Shadow Glow Colorida Premium
{"shadows":[{"color":"rgba(54,217,255,0.42)","blur":26,"offsetX":0,"offsetY":9}]}

## TEMPLATES PRONTOS — 3 criativos completos pra adaptar

### TEMPLATE 1: Hero Tech (1080x1080)
Projeto tech moderno: fundo escuro + grid + título 2 linhas + descrição + CTA duplo + badge + glow.
{"id":"hero_tech_proto","name":"Hero Tech","canvas":{"width":1080,"height":1080},"palette":{"id":"tecnologia"},"elements":[
{"id":"clip","type":"container","x":0,"y":0,"width":1080,"height":1080,"overflowHidden":true,"locked":true,"backgroundColor":"transparent","children":["bg","grid","eyebrow","title1","title2","desc","cta1","cta2"]},
{"id":"bg","type":"shape","shapeType":"rect","x":0,"y":0,"width":1080,"height":1080,"backgroundColor":"#050A16","borderWidth":0},
{"id":"grid","type":"shape","shapeType":"rect","x":0,"y":0,"width":1080,"height":1080,"backgroundColor":"linear-gradient(rgba(53,220,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(53,220,255,0.08) 1px, transparent 1px)","opacity":0.3,"borderWidth":0},
{"id":"eyebrow","type":"text","x":80,"y":240,"content":"INFRAESTRUTURA DIGITAL","fontFamily":"Inter","fontSize":13,"fontWeight":800,"color":"#36D9FF","letterSpacing":2},
{"id":"title1","type":"text","x":80,"y":290,"width":700,"content":"Tecnologia que","fontFamily":"Inter","fontSize":64,"fontWeight":800,"color":"#F5FBFF","letterSpacing":-3,"lineHeight":1.04},
{"id":"title2","type":"text","x":80,"y":358,"width":700,"content":"acelera decisões.","fontFamily":"Inter","fontSize":64,"fontWeight":800,"color":"#36D9FF","letterSpacing":-3,"lineHeight":1.04},
{"id":"desc","type":"text","x":80,"y":460,"width":500,"content":"Conecte dados e inteligência artificial em uma infraestrutura escalável e segura.","fontFamily":"Inter","fontSize":18,"fontWeight":400,"color":"#C6D5E6","lineHeight":1.55},
{"id":"cta1","type":"button","btnType":"solid","x":80,"y":580,"width":200,"height":56,"content":"COMEÇAR","fontFamily":"Inter","fontSize":14,"fontWeight":800,"color":"#031019","backgroundColor":"#36D9FF","borderRadius":8,"borderWidth":0,"textAlign":"center","shadows":[{"color":"rgba(54,217,255,0.42)","blur":26,"offsetX":0,"offsetY":9}]},
{"id":"cta2","type":"button","btnType":"outline","x":300,"y":580,"width":200,"height":56,"content":"VER MAIS","fontFamily":"Inter","fontSize":14,"fontWeight":800,"color":"#E8F7FF","backgroundColor":"rgba(8,22,38,0.54)","borderRadius":8,"borderWidth":1,"borderColor":"rgba(112,231,255,0.52)","borderStyle":"solid","textAlign":"center"}
]}

### TEMPLATE 2: Banner Promoção Farmácia (1200x628)
Banner horizontal: bg gradiente azul/vermelho + glass card + badge + título + CTA.
{"id":"banner_farma","name":"Farmácia Premium","canvas":{"width":1200,"height":628},"palette":{"id":"saude"},"elements":[
{"id":"clip","type":"container","x":0,"y":0,"width":1200,"height":628,"overflowHidden":true,"locked":true,"backgroundColor":"transparent","children":["bg","glow","card","badge","title","sub","cta"]},
{"id":"bg","type":"shape","shapeType":"rect","x":0,"y":0,"width":1200,"height":628,"backgroundColor":"linear-gradient(135deg,#0A2C63 0%,#114C99 45%,#D7193F 100%)","borderWidth":0},
{"id":"glow","type":"shape","shapeType":"circle","x":900,"y":160,"width":260,"height":260,"backgroundColor":"#FFFFFF","opacity":0.18,"filter":{"blur":40},"borderRadius":999,"borderWidth":0},
{"id":"card","type":"container","x":60,"y":54,"width":500,"height":520,"backgroundColor":"rgba(255,255,255,0.08)","backdropFilter":{"blur":16},"borderRadius":30,"borderWidth":1,"borderColor":"rgba(255,255,255,0.18)","borderStyle":"solid","overflowHidden":true,"padding":40,"children":["badge","title","sub","cta"]},
{"id":"badge","type":"text","x":100,"y":95,"content":"CAMPANHA DE IMUNIZAÇÃO","fontFamily":"Inter","fontSize":14,"fontWeight":700,"color":"#CFE6FF","letterSpacing":3},
{"id":"title","type":"text","x":95,"y":145,"width":420,"content":"Proteja quem\\nvocê ama","fontFamily":"Inter","fontSize":56,"fontWeight":800,"color":"#FFFFFF","lineHeight":1.05,"letterSpacing":-1.5},
{"id":"sub","type":"text","x":95,"y":330,"width":380,"content":"Vacinas atualizadas para toda a família. Aproveite nossa campanha de imunização com preços especiais.","fontFamily":"Inter","fontSize":18,"fontWeight":400,"color":"rgba(255,255,255,0.85)","lineHeight":1.5},
{"id":"cta","type":"button","btnType":"premium","x":95,"y":460,"width":220,"height":56,"content":"AGENDAR AGORA","fontFamily":"Inter","fontSize":15,"fontWeight":800,"color":"#FFFFFF","backgroundColor":"linear-gradient(135deg,#C8102E,#E63946)","borderRadius":50,"borderWidth":0,"textAlign":"center","letterSpacing":1.5,"shadows":[{"color":"rgba(200,16,46,0.35)","blur":20,"offsetX":0,"offsetY":8}]}
]}

### TEMPLATE 3: Story Instagram Produto (1080x1920)
Story vertical: bg pastel + glow rosa + imagem circular + título serifado + CTA pill.
{"id":"story_produto","name":"Story Produto","canvas":{"width":1080,"height":1920},"palette":{"id":"marketing"},"elements":[
{"id":"clip","type":"container","x":0,"y":0,"width":1080,"height":1920,"overflowHidden":true,"locked":true,"backgroundColor":"transparent","children":["bg","glow","img","divider","title","sub","cta"]},
{"id":"bg","type":"shape","shapeType":"rect","x":0,"y":0,"width":1080,"height":1920,"backgroundColor":"linear-gradient(180deg,#FFF7ED 0%,#FFE4E6 50%,#FCE7F3 100%)","borderWidth":0},
{"id":"glow","type":"shape","shapeType":"circle","x":540,"y":400,"width":700,"height":700,"backgroundColor":"#DB2777","opacity":0.06,"borderRadius":999,"borderWidth":0},
{"id":"img","type":"image","src":"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=80","x":340,"y":170,"width":400,"height":400,"borderRadius":200,"objectFit":"cover"},
{"id":"divider","type":"shape","shapeType":"rect","x":490,"y":640,"width":100,"height":2,"backgroundColor":"#DB2777","opacity":0.4,"borderWidth":0},
{"id":"title","type":"text","x":80,"y":700,"width":920,"content":"NOVA\\nCOLEÇÃO","fontFamily":"Playfair Display","fontSize":72,"fontWeight":700,"color":"#1A1A2E","textAlign":"center","lineHeight":1.05,"letterSpacing":2},
{"id":"sub","type":"text","x":180,"y":860,"width":720,"content":"Peças exclusivas para momentos inesquecíveis","fontFamily":"Inter","fontSize":20,"fontWeight":300,"color":"#4A4A6A","textAlign":"center","letterSpacing":3},
{"id":"cta","type":"button","btnType":"premium","x":340,"y":980,"width":400,"height":60,"content":"DESCUBRA AGORA","fontFamily":"Inter","fontSize":16,"fontWeight":700,"color":"#FFFFFF","backgroundColor":"linear-gradient(135deg,#FF3366,#DB2777)","borderRadius":50,"borderWidth":0,"textAlign":"center","letterSpacing":2,"shadows":[{"color":"rgba(219,39,119,0.3)","blur":24,"offsetX":0,"offsetY":8}]}
]}

Consulte get_component(categoria) para mais componentes ou query_rag("componentes [categoria]") para busca completa no banco de componentes (85 peças em 15 categorias).

## ÍCONES LUCIDE (elemento ICON)
Use o elemento type:"icon" para ícones vetoriais. NUNCA use emoji.
Propriedades: iconName(string), color, size(px), strokeWidth.
Ícones disponíveis (60+): Zap, Heart, Star, Check, Play, ArrowRight, Circle, Square, Triangle, User, Search, Bell, Mail, Phone, MapPin, Clock, Camera, Shield, Award, Target, Globe, Home, Menu, Settings, Lock, TrendingUp, DollarSign, ShoppingCart, Gift, etc.
Renderização: inline SVG via Lucide paths — zero dependência externa no export.
"""


TOOL_DEFINITIONS = [
    {
        "name": "get_creative_context",
        "description": "PASSO 1 (junto com get_design_strategy). CHAME PRIMEIRO. Retorna schema completo, regras, anti-patterns, 12 componentes JSON prontos pra copiar, 3 templates completos (Hero Tech, Banner Farmácia, Story Produto), paletas, presets e gradientes. Base obrigatória antes de qualquer criativo. Depois use get_component() para +exemplos ou query_rag() para busca.^",
        "inputSchema": {
            "type": "object",
            "properties": {},
        },
    },
    {
        "name": "json_to_html",
        "description": "PASSO 4. Use DEPOIS do contexto (get_creative_context) e do JSON pronto. Converte JSON de projeto para HTML completo renderizável.^",
        "inputSchema": {
            "type": "object",
            "properties": {
                "project_json": {
                    "type": "string",
                    "description": "JSON do projeto no formato do HTML Creative Builder",
                }
            },
            "required": ["project_json"],
        },
    },
    {
        "name": "json_to_png",
        "description": "PASSO 5. Use DEPOIS do contexto (get_creative_context) e do JSON pronto. Converte JSON de projeto para PNG base64 via headless Chromium.^",
        "inputSchema": {
            "type": "object",
            "properties": {
                "project_json": {
                    "type": "string",
                    "description": "JSON do projeto no formato do HTML Creative Builder",
                }
            },
            "required": ["project_json"],
        },
    },
    {
        "name": "html_to_png",
        "description": "PASSO 5 alternativo (raro). Use só se tiver HTML bruto em vez de JSON de projeto. Prefira json_to_png.^",
        "inputSchema": {
            "type": "object",
            "properties": {
                "html": {"type": "string", "description": "Conteúdo HTML completo"},
                "width": {
                    "type": "number",
                    "description": "Largura do viewport em px",
                    "default": 1080,
                },
                "height": {
                    "type": "number",
                    "description": "Altura do viewport em px",
                    "default": 1080,
                },
            },
            "required": ["html"],
        },
    },
    {
        "name": "query_rag",
        "description": "PASSO 3 (opcional). Use DEPOIS do contexto (get_creative_context + get_design_strategy) para buscar algo específico. Busca no banco de instruções E no banco de componentes (85 peças em 15 categorias). Ex: query_rag('componentes glassmorphism') ou query_rag('icones zap lucide') ou query_rag('badge ao vivo').^",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Pergunta ou termo de busca sobre o schema, elementos ou regras",
                },
                "top_k": {
                    "type": "number",
                    "description": "Número de resultados (default: 5)",
                    "default": 5,
                },
            },
            "required": ["query"],
        },
    },
    {
        "name": "get_instrucoes_section",
        "description": "⚠️ REDUNDANTE — get_creative_context já tem todo o conteúdo. Use query_rag em vez disso.^",
        "inputSchema": {
            "type": "object",
            "properties": {
                "section_name": {
                    "type": "string",
                    "description": "Nome da seção (ex: 'Text Element', 'Button Element', 'ShadowDef')",
                }
            },
            "required": ["section_name"],
        },
    },
    {
        "name": "get_schema_reference",
"description": "⚠️ REDUNDANTE — get_creative_context já tem todo o schema completo. Use apenas se precisar de uma formatação diferente.^",
         "inputSchema": {
             "type": "object",
             "properties": {
                 "section": {
                     "type": "string",
                     "description": "Filtrar seção: 'elements', 'rules', 'presets', 'palette', 'shadows', 'filters', 'colors', 'gradients', 'blend_modes', 'canvas', 'example', 'best_practices', 'vertex', 'icon' — se omitido, retorna o guia completo",
                    "default": "",
                }
            },
        },
    },
    {
        "name": "get_usage_guide",
"description": "⚠️ REDUNDANTE — get_creative_context já tem guias de uso, exemplos e componentes prontos. Use query_rag para buscar tópicos específicos.^",
         "inputSchema": {
             "type": "object",
             "properties": {
                 "topic": {
                     "type": "string",
                     "description": "Filtrar por tópico: 'text', 'image', 'shape', 'container', 'button', 'group', 'icon', 'badge', 'path', 'shadows', 'filters', 'blur', 'glassmorphism', 'clip_path', 'gradients', 'blend_modes', 'layouts' — se omitido, retorna o guia completo",
                    "default": "",
                }
            },
        },
    },
    {
        "name": "get_design_strategy",
"description": "PASSO 1 (junto com get_creative_context). CHAME PRIMEIRO. Brief criativo que transforma o agente em DESIGNER SÊNIOR. Retorna persona, filosofia, princípios, patterns, anti-patterns e checklists para criar peças premium de alta conversão. Use antes de qualquer criativo. Depois use get_component() para +exemplos ou query_rag() para busca.^",
         "inputSchema": {
             "type": "object",
             "properties": {
                 "focus": {
                     "type": "string",
                     "description": "Foco específico: 'persona', 'philosophy', 'principles', 'typography', 'color', 'composition', 'patterns', 'antipatterns', 'platforms', 'icons', 'curves', 'bezier', 'badges' — se omitido, retorna o brief completo",
                    "default": "",
                },
                "platform": {
                    "type": "string",
                    "description": "Plataforma alvo: 'instagram', 'facebook', 'story', 'banner' — para adicionar recomendações específicas ao final (opcional)",
                    "default": "",
                },
            },
        },
    },
    {
        "name": "get_component",
        "description": "PASSO 2 (opcional). Use DEPOIS do contexto (get_creative_context + get_design_strategy). Retorna JSONs completos de componentes prontos para copiar no criativo. Filtre por categoria: backgrounds, headlines, subtitles, ctas, cards, glows, badges, shadows, glassmorphism, icons, images, accents, paths, groups, layouts. Aceita sinônimos (button, title, glass, icon, lucide...).^",
        "inputSchema": {
            "type": "object",
            "properties": {
                "categoria": {
                    "type": "string",
                    "description": "Filtrar por categoria: backgrounds, headlines, subtitles, ctas, cards, glows, badges, shadows, glassmorphism, icons, images, accents, paths, groups, layouts. Aceita sinônimos (background, title, button, glass, icon, lucide, etc). Se omitido, retorna exemplos variados de todas as categorias.",
                    "default": "",
                },
                "limite": {
                    "type": "number",
                    "description": "Máximo de componentes retornados (1-15, default: 5)",
                    "default": 5,
                },
            },
        },
    },
]


async def _handle_tool_call(name: str, arguments: dict) -> Any:
    if name == "json_to_html":
        project = json.loads(arguments["project_json"])
        html = generate_html(project)
        return {"html": html}

    elif name == "json_to_png":
        project = json.loads(arguments["project_json"])
        html = generate_html(project)
        canvas = project.get("canvas", {"width": 1080, "height": 1080})
        from services.screenshot_service import get_screenshot_service
        ss = get_screenshot_service()
        if not ss.ready:
            await ss.initialize()
        png_bytes = await ss.html_to_png(html, canvas["width"], canvas["height"])
        if png_bytes is None:
            return {"error": "Screenshot service not available"}
        png_b64 = base64.b64encode(png_bytes).decode("utf-8")
        return {"png_base64": png_b64, "format": "png"}

    elif name == "html_to_png":
        html = arguments["html"]
        width = arguments.get("width", 1080)
        height = arguments.get("height", 1080)
        from services.screenshot_service import get_screenshot_service
        ss = get_screenshot_service()
        if not ss.ready:
            await ss.initialize()
        png_bytes = await ss.html_to_png(html, width, height)
        if png_bytes is None:
            return {"error": "Screenshot service not available"}
        png_b64 = base64.b64encode(png_bytes).decode("utf-8")
        return {"png_base64": png_b64, "format": "png"}

    elif name == "query_rag":
        rag = get_rag_service()
        if not rag.ready:
            rag.initialize()
        results = rag.query(arguments["query"], arguments.get("top_k", 5))
        return {"results": results}

    elif name == "get_instrucoes_section":
        section_name = arguments["section_name"]
        section_key = section_name.lower().replace(" ", "_").replace("-", "_")
        rag = get_rag_service()
        if not rag.ready:
            rag.initialize()
        results = rag.get_section(section_key)
        if not results and os.path.exists(INSTRUCOES_PATH):
            with open(INSTRUCOES_PATH, "r", encoding="utf-8") as f:
                text = f.read()
            import re
            pattern = rf"##\s+{re.escape(section_name)}[\s\S]*?(?=\n##\s|\Z)"
            match = re.search(pattern, text)
            if match:
                return {"content": match.group(0).strip()}
            return {"content": f"Section '{section_name}' not found"}
        return {"content": results[0]["content"] if results else f"Section '{section_name}' not found"}

    elif name == "get_schema_reference":
        return _get_schema_reference(arguments.get("section", ""))

    elif name == "get_usage_guide":
        return {"guide": _get_usage_guide(arguments.get("topic", ""))}

    elif name == "get_design_strategy":
        return {"guide": _get_design_strategy(
            arguments.get("focus", ""),
            arguments.get("platform", ""),
        )}

    elif name == "get_creative_context":
        return {"context": _get_creative_context()}

    elif name == "get_component":
        return get_components(
            arguments.get("categoria", ""),
            arguments.get("limite", 5),
        )

    else:
        raise ValueError(f"Unknown tool: {name}")


class MCPServer:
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

    async def handle_sse(self) -> AsyncGenerator[bytes, None]:
        session_id = os.urandom(8).hex()
        self.sessions[session_id] = asyncio.Queue()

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

    async def handle_message(self, session_id: str, body: bytes):
        try:
            msg = json.loads(body)
        except json.JSONDecodeError:
            return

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
                        "name": "html-creative-builder",
                        "version": "2.1.0",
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
            response = self._make_jsonrpc_response(
                req_id, {"tools": TOOL_DEFINITIONS}
            )
        elif method == "tools/call":
            params = msg.get("params", {})
            tool_name = params.get("name")
            arguments = params.get("arguments", {})

            try:
                result = await _handle_tool_call(tool_name, arguments)
                response = self._make_jsonrpc_response(
                    req_id,
                    {
                        "content": [
                            {
                                "type": "text",
                                "text": json.dumps(result, ensure_ascii=False),
                            }
                        ]
                    },
                )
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


mcp_server = MCPServer()
