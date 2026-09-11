TOOL_DEFINITIONS = [
    {
        "name": "batchTools",
        "description": "EXECUÇÃO EM LOTE. PASSO PRINCIPAL PARA CRIAR O CRIATIVO COMPLETO. Aceita uma lista de ferramentas com seus argumentos e executa tudo em sequência no mesmo estado, retornando resultados agregados. Use UMA chamada de batchTools em vez de N chamadas individuais — economiza ~90% dos tokens de ferramenta. Planeje todo o layout mentalmente, monte a lista na ordem correta (background -> decorativos -> containers -> textos -> botoes -> export) e envie tudo de uma vez. Para ajustes, chame batchTools novamente com as alteracoes.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "tools": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {
                                "type": "string",
                                "description": "Nome da ferramenta a executar (ex: setBackground, addHeadline, addRect, addCircle, createHero, exportCreative)"
                            },
                            "arguments": {
                                "type": "object",
                                "description": "Argumentos da ferramenta conforme o schema individual de cada ferramenta"
                            },
                        },
                        "required": ["name", "arguments"],
                    },
                    "description": "Lista de ferramentas para executar em sequencia. A ordem importa: elementos de fundo primeiro, foreground depois.",
                },
            },
            "required": ["tools"],
        },
    },
    {
        "name": "getDesignGuide",
        "description": "PASSO 1 opcional. Retorna guia de design com persona, workflow, principios premium, patterns, anti-patterns e estrategia por plataforma. Chame antes de criar para alinhar o estilo visual do criativo.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "focus": {
                    "type": "string",
                    "enum": ["workflow", "persona", "philosophy", "principles", "typography", "color", "composition", "patterns", "antipatterns", "platforms"],
                    "description": "Secao especifica do guia. Se omitido, retorna o guia completo.",
                    "default": "",
                },
            },
        },
    },
    {
        "name": "createCreative",
        "description": "PASSO 2 (após getDesignGuide opcional). Cria um novo documento vazio, limpando qualquer elemento anterior do estado da sessão. Todas as funções seguintes usam o creativeId retornado. O estado é mantido no servidor entre chamadas.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "width": {"type": "number", "description": "Largura do canvas em px", "default": 1080},
                "height": {"type": "number", "description": "Altura do canvas em px", "default": 1080},
                "paletteId": {"type": "string", "description": "Paleta de cores: luxo, tecnologia, saude, advocacia, imobiliaria, marketing", "default": ""},
            },
        },
    },
    {
        "name": "setBackground",
        "description": "Define o fundo do canvas. O fundo é um shape que preenche todo o canvas.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "type": {"type": "string", "enum": ["solid", "gradient", "image"], "description": "Tipo de fundo"},
                "value": {"type": "string", "description": "Hex, rgba(), linear-gradient(...) ou URL de imagem"},
                "blendMode": {"type": "string", "description": "Modo de mesclagem CSS (screen, overlay, multiply, etc)", "default": ""},
            },
            "required": ["type", "value"],
        },
    },
    {
        "name": "setPalette",
        "description": "Aplica uma paleta predefinida. Afeta o projeto como um todo (variáveis CSS).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "paletteId": {"type": "string", "description": "ID da paleta: luxo, tecnologia, saude, advocacia, imobiliaria, marketing"},
            },
            "required": ["paletteId"],
        },
    },
    {
        "name": "addRect",
        "description": "Adiciona um retângulo sólido.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "bgColor": {"type": "string", "description": "Cor de fundo (hex, rgba, transparent, ou gradiente CSS)"},
                "borderRadius": {"type": "number", "description": "Arredondamento dos cantos", "default": 0},
                "borderWidth": {"type": "number", "description": "Largura da borda", "default": 0},
                "borderColor": {"type": "string", "description": "Cor da borda", "default": "#000000"},
            },
            "required": ["x", "y", "width", "height", "bgColor"],
        },
    },
    {
        "name": "addCircle",
        "description": "Adiciona um círculo (width === height + borderRadius:999).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "x": {"type": "number", "description": "Posição X (centro do círculo = x + size/2)"},
                "y": {"type": "number", "description": "Posição Y"},
                "size": {"type": "number", "description": "Diâmetro (width === height)"},
                "bgColor": {"type": "string", "description": "Cor de fundo", "default": "#3b82f6"},
                "borderWidth": {"type": "number", "description": "Largura da borda", "default": 0},
                "borderColor": {"type": "string", "description": "Cor da borda", "default": "#000000"},
            },
            "required": ["x", "y", "size"],
        },
    },
    {
        "name": "addEllipse",
        "description": "Adiciona uma elipse com blend mode e blur opcionais. Ideal para glows.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "bgColor": {"type": "string", "description": "Cor de fundo"},
                "blendMode": {"type": "string", "description": "Modo de mesclagem (screen, overlay, etc)", "default": ""},
                "filterBlur": {"type": "number", "description": "Desfoque gaussiano (px)", "default": 0},
            },
            "required": ["x", "y", "width", "height", "bgColor"],
        },
    },
    {
        "name": "addTriangle",
        "description": "Adiciona um triângulo via CSS clip-path.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "bgColor": {"type": "string", "description": "Cor de fundo"},
            },
            "required": ["x", "y", "width", "height", "bgColor"],
        },
    },
    {
        "name": "addRing",
        "description": "Adiciona um círculo vazado com borda (background transparente).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "size": {"type": "number", "description": "Diâmetro"},
                "borderWidth": {"type": "number", "description": "Espessura da borda"},
                "borderColor": {"type": "string", "description": "Cor da borda"},
                "opacity": {"type": "number", "description": "Opacidade (0-1)", "default": 1.0},
                "rotation": {"type": "number", "description": "Rotação em graus", "default": 0},
            },
            "required": ["x", "y", "size", "borderWidth", "borderColor"],
        },
    },
    {
        "name": "addLine",
        "description": "Adiciona uma linha reta (rect com altura fina).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Comprimento da linha"},
                "height": {"type": "number", "description": "Espessura da linha (ex: 1 ou 2)"},
                "color": {"type": "string", "description": "Cor da linha"},
                "opacity": {"type": "number", "description": "Opacidade (0-1)", "default": 1.0},
            },
            "required": ["x", "y", "width", "height", "color"],
        },
    },
    {
        "name": "addGlow",
        "description": "Adiciona um glow circular com blur + screen blend mode.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "color": {"type": "string", "description": "Cor do glow"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "blur": {"type": "number", "description": "Desfoque gaussiano (px)"},
                "opacity": {"type": "number", "description": "Opacidade (0-1)"},
                "blendMode": {"type": "string", "description": "Modo de mesclagem", "default": "screen"},
            },
            "required": ["color", "x", "y", "width", "height", "blur", "opacity"],
        },
    },
    {
        "name": "addOverlay",
        "description": "Adiciona um shape sobreposto com blend mode. Usado para duotone sobre imagens.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "bgColor": {"type": "string", "description": "Cor do overlay"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "blendMode": {"type": "string", "description": "Modo de mesclagem (multiply, overlay, screen, etc)"},
            },
            "required": ["bgColor", "x", "y", "width", "height", "blendMode"],
        },
    },
    {
        "name": "addFrame",
        "description": "Adiciona uma moldura (rect transparente com borda).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "borderWidth": {"type": "number", "description": "Espessura da borda"},
                "borderColor": {"type": "string", "description": "Cor da borda"},
            },
            "required": ["x", "y", "width", "height", "borderWidth", "borderColor"],
        },
    },
    {
        "name": "addContainer",
        "description": "Adiciona um container agrupador com suporte a glassmorphism.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "bgColor": {"type": "string", "description": "Cor de fundo", "default": "transparent"},
                "borderRadius": {"type": "number", "description": "Arredondamento", "default": 0},
                "borderWidth": {"type": "number", "description": "Largura da borda", "default": 0},
                "borderColor": {"type": "string", "description": "Cor da borda", "default": "#000000"},
                "backdropBlur": {"type": "number", "description": "Desfoque de fundo para glassmorphism", "default": 0},
                "padding": {"type": "number", "description": "Padding interno", "default": 20},
            },
            "required": ["x", "y", "width", "height"],
        },
    },
    {
        "name": "addHeadline",
        "description": "Adiciona um título principal.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "text": {"type": "string", "description": "Conteúdo do texto"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "fontSize": {"type": "number", "description": "Tamanho da fonte em px"},
                "fontWeight": {"type": "number", "description": "Peso da fonte (100-900)", "default": 800},
                "color": {"type": "string", "description": "Cor do texto"},
                "fontFamily": {"type": "string", "description": "Fonte (Google Fonts)", "default": "Inter"},
                "letterSpacing": {"type": "number", "description": "Espaçamento entre letras (px)", "default": 0},
                "textAlign": {"type": "string", "enum": ["left", "center", "right"], "description": "Alinhamento", "default": "left"},
                "textShadow": {"type": "string", "description": "Text-shadow CSS (ex: '2px 2px 4px rgba(0,0,0,0.5)')", "default": ""},
                "textStroke": {"type": "string", "description": "Text-stroke CSS (ex: '1px #000')", "default": ""},
                "nowrap": {"type": "boolean", "description": "Se true, impede quebra de linha (white-space: nowrap). Use para headlines que nao devem quebrar mesmo com width subestimado.", "default": False},
            },
            "required": ["text", "x", "y", "fontSize", "color"],
        },
    },
    {
        "name": "addParagraph",
        "description": "Adiciona um corpo de texto.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "text": {"type": "string", "description": "Conteúdo do texto"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura máxima do texto"},
                "fontSize": {"type": "number", "description": "Tamanho da fonte em px"},
                "color": {"type": "string", "description": "Cor do texto"},
                "fontFamily": {"type": "string", "description": "Fonte", "default": "Inter"},
                "lineHeight": {"type": "number", "description": "Altura da linha (unitless)", "default": 1.5},
                "textAlign": {"type": "string", "enum": ["left", "center", "right"], "description": "Alinhamento", "default": "left"},
                "nowrap": {"type": "boolean", "description": "Se true, impede quebra de linha (white-space: nowrap). Use para paragrafos que nao devem quebrar.", "default": False},
            },
            "required": ["text", "x", "y", "width", "fontSize", "color"],
        },
    },
    {
        "name": "addBadge",
        "description": "Adiciona um badge/pill estiloso com borda e glass opcional.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "text": {"type": "string", "description": "Texto do badge"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "bgColor": {"type": "string", "description": "Cor de fundo", "default": "#3b82f6"},
                "textColor": {"type": "string", "description": "Cor do texto", "default": "#ffffff"},
                "borderColor": {"type": "string", "description": "Cor da borda", "default": ""},
                "fontSize": {"type": "number", "description": "Tamanho da fonte", "default": 12},
            },
            "required": ["text", "x", "y"],
        },
    },
    {
        "name": "addButton",
        "description": "Adiciona um botão CTA.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "text": {"type": "string", "description": "Texto do botão"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "bgColor": {"type": "string", "description": "Cor de fundo (hex, rgba, ou gradiente CSS)"},
                "textColor": {"type": "string", "description": "Cor do texto"},
                "fontSize": {"type": "number", "description": "Tamanho da fonte", "default": 18},
                "fontWeight": {"type": "number", "description": "Peso da fonte", "default": 600},
                "borderRadius": {"type": "number", "description": "Arredondamento", "default": 8},
                "btnType": {"type": "string", "enum": ["solid", "outline", "ghost", "premium"], "description": "Tipo de botão", "default": "solid"},
                "letterSpacing": {"type": "number", "description": "Espaçamento entre letras", "default": 0},
            },
            "required": ["text", "x", "y", "width", "height", "bgColor", "textColor"],
        },
    },
    {
        "name": "addImage",
        "description": "Adiciona uma imagem. O src pode ser uma URL pública, uma URL local (/uploads/...), um Data URL (data:image/png;base64,...) ou uma string base64 crua — base64 é automaticamente salvo no servidor.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "src": {"type": "string", "description": "URL, path, Data URL ou base64 da imagem"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "objectFit": {"type": "string", "enum": ["cover", "contain", "fill"], "description": "Modo de ajuste", "default": "cover"},
                "brightness": {"type": "number", "description": "Brilho (percentual, 100 = normal)", "default": 100},
                "contrast": {"type": "number", "description": "Contraste (percentual, 100 = normal)", "default": 100},
                "pathData": {"type": "string", "description": "SVG path para clipping", "default": ""},
                "borderRadius": {"type": "number", "description": "Arredondamento", "default": 0},
            },
            "required": ["src", "x", "y", "width", "height"],
        },
    },
    {
        "name": "addImageFromBase64",
        "description": "Adiciona uma imagem gerada por IA (ex.: resposta em base64 de um modelo de imagem). Recebe a string base64 (crua ou Data URL), salva a imagem no servidor e cria o elemento de imagem com a URL resultante. Suporta PNG, JPEG, WebP, GIF e SVG (máx 8 MB decodificado).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "data": {"type": "string", "description": "String base64 da imagem (com ou sem prefixo data:image/png;base64,)"},
                "mimeType": {"type": "string", "description": "Tipo MIME da imagem (ex.: image/png, image/jpeg). Opcional — detectado automaticamente.", "default": ""},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
                "objectFit": {"type": "string", "enum": ["cover", "contain", "fill"], "description": "Modo de ajuste", "default": "cover"},
                "brightness": {"type": "number", "description": "Brilho (percentual, 100 = normal)", "default": 100},
                "contrast": {"type": "number", "description": "Contraste (percentual, 100 = normal)", "default": 100},
                "pathData": {"type": "string", "description": "SVG path para clipping", "default": ""},
                "borderRadius": {"type": "number", "description": "Arredondamento", "default": 0},
            },
            "required": ["data", "x", "y", "width", "height"],
        },
    },
    {
        "name": "addPath",
        "description": "Adiciona um path SVG.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "pathData": {"type": "string", "description": "String SVG <path d='...'>"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "strokeColor": {"type": "string", "description": "Cor do traço"},
                "strokeWidth": {"type": "number", "description": "Largura do traço"},
                "fillColor": {"type": "string", "description": "Cor de preenchimento", "default": "transparent"},
                "closePath": {"type": "boolean", "description": "Se true, fecha o path", "default": False},
                "opacity": {"type": "number", "description": "Opacidade (0-1)", "default": 1.0},
            },
            "required": ["pathData", "x", "y", "strokeColor", "strokeWidth"],
        },
    },
    {
        "name": "setText",
        "description": "Altera o conteúdo de texto de um headline/paragraph/badge/button.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "content": {"type": "string", "description": "Novo conteúdo de texto"},
            },
            "required": ["componentId", "content"],
        },
    },
    {
        "name": "setFont",
        "description": "Altera fonte de um elemento de texto (headline/paragraph/badge/button).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "family": {"type": "string", "description": "Nome da fonte"},
                "size": {"type": "number", "description": "Tamanho em px"},
                "weight": {"type": "number", "description": "Peso (100-900)"},
                "color": {"type": "string", "description": "Cor do texto"},
            },
            "required": ["componentId", "family", "size", "weight", "color"],
        },
    },
    {
        "name": "setElementPosition",
        "description": "Reposiciona um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "x": {"type": "number", "description": "Nova posição X"},
                "y": {"type": "number", "description": "Nova posição Y"},
            },
            "required": ["componentId", "x", "y"],
        },
    },
    {
        "name": "setElementSize",
        "description": "Redimensiona um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "width": {"type": "number", "description": "Nova largura"},
                "height": {"type": "number", "description": "Nova altura"},
            },
            "required": ["componentId", "width", "height"],
        },
    },
    {
        "name": "setElementColor",
        "description": "Altera a cor de fundo de um elemento (shape/container/button).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "bgColor": {"type": "string", "description": "Nova cor de fundo"},
            },
            "required": ["componentId", "bgColor"],
        },
    },
    {
        "name": "setElementBorder",
        "description": "Altera a borda e borderRadius de um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "width": {"type": "number", "description": "Nova largura da borda"},
                "color": {"type": "string", "description": "Nova cor da borda"},
                "radius": {"type": "number", "description": "Novo borderRadius", "default": 0},
            },
            "required": ["componentId", "width", "color"],
        },
    },
    {
        "name": "setElementShadow",
        "description": "Aplica box-shadow a um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "color": {"type": "string", "description": "Cor da sombra"},
                "blur": {"type": "number", "description": "Blur em px"},
                "offsetY": {"type": "number", "description": "Deslocamento vertical em px", "default": 4},
            },
            "required": ["componentId", "color", "blur"],
        },
    },
    {
        "name": "setTextShadow",
        "description": "Aplica text-shadow a um elemento de texto.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "color": {"type": "string", "description": "Cor da sombra"},
                "blur": {"type": "number", "description": "Blur em px"},
            },
            "required": ["componentId", "color", "blur"],
        },
    },
    {
        "name": "setTextStroke",
        "description": "Aplica text-stroke (contorno) a um elemento de texto.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "color": {"type": "string", "description": "Cor do contorno"},
                "width": {"type": "number", "description": "Largura do contorno em px"},
            },
            "required": ["componentId", "color", "width"],
        },
    },
    {
        "name": "setTextAlign",
        "description": "Altera o alinhamento de um elemento de texto.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "align": {"type": "string", "enum": ["left", "center", "right"], "description": "Alinhamento"},
            },
            "required": ["componentId", "align"],
        },
    },
    {
        "name": "setTextTransform",
        "description": "Altera o text-transform de um elemento de texto.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "transform": {"type": "string", "enum": ["uppercase", "lowercase", "capitalize", "none"], "description": "Transformação"},
            },
            "required": ["componentId", "transform"],
        },
    },
    {
        "name": "setElementRotation",
        "description": "Rotaciona um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "degrees": {"type": "number", "description": "Graus de rotação (0-360)"},
            },
            "required": ["componentId", "degrees"],
        },
    },
    {
        "name": "setElementZIndex",
        "description": "Altera a camada (zIndex) de um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "zIndex": {"type": "number", "description": "Novo zIndex (maior = mais à frente)"},
            },
            "required": ["componentId", "zIndex"],
        },
    },
    {
        "name": "setElementOpacity",
        "description": "Altera a opacidade de um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "opacity": {"type": "number", "description": "Opacidade (0.0 a 1.0)"},
            },
            "required": ["componentId", "opacity"],
        },
    },
    {
        "name": "setImageFilter",
        "description": "Ajusta brightness/contrast de uma imagem.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "brightness": {"type": "number", "description": "Brilho percentual (100 = normal)", "default": 100},
                "contrast": {"type": "number", "description": "Contraste percentual (100 = normal)", "default": 100},
            },
            "required": ["componentId"],
        },
    },
    {
        "name": "setImagePathClip",
        "description": "Aplica path clipping a uma imagem.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "pathData": {"type": "string", "description": "SVG path para clipping"},
            },
            "required": ["componentId", "pathData"],
        },
    },
    {
        "name": "setBackdropFilter",
        "description": "Aplica glassmorphism (backdrop-filter: blur) a um container.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "blur": {"type": "number", "description": "Desfoque em px"},
            },
            "required": ["componentId", "blur"],
        },
    },
    {
        "name": "setBlendMode",
        "description": "Altera o modo de mesclagem (mix-blend-mode) de um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "mode": {"type": "string", "enum": ["normal", "multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn"], "description": "Modo de mesclagem"},
            },
            "required": ["componentId", "mode"],
        },
    },
    {
        "name": "setBorderStyle",
        "description": "Define o estilo da borda de um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "style": {"type": "string", "enum": ["solid", "dashed", "dotted"], "description": "Estilo da borda"},
            },
            "required": ["componentId", "style"],
        },
    },
    {
        "name": "setButtonType",
        "description": "Muda o tipo visual de um botão.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "type": {"type": "string", "enum": ["solid", "outline", "ghost", "premium"], "description": "Tipo do botão"},
            },
            "required": ["componentId", "type"],
        },
    },
    {
        "name": "setOverflowHidden",
        "description": "Controla overflow: hidden em containers.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "hidden": {"type": "boolean", "description": "Se true, ativa overflow:hidden"},
            },
            "required": ["componentId", "hidden"],
        },
    },
    {
        "name": "setElementVisible",
        "description": "Mostra ou esconde um elemento.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
                "visible": {"type": "boolean", "description": "Visibilidade"},
            },
            "required": ["componentId", "visible"],
        },
    },
    {
        "name": "updateElement",
        "description": "Substitui todas as propriedades de um elemento existente. O id original é preservado. Economiza tokens substituindo múltiplas chamadas set* por uma única chamada.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento a ser alterado"},
                "element": {"type": "object", "description": "Elemento completo com as novas propriedades (mesmo formato dos elementos dos criativos)"},
            },
            "required": ["componentId", "element"],
        },
    },
    {
        "name": "removeElement",
        "description": "Remove um elemento do criativo.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento a remover"},
            },
            "required": ["componentId"],
        },
    },
    {
        "name": "duplicateElement",
        "description": "Duplica um elemento e retorna o novo componentId.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento a duplicar"},
            },
            "required": ["componentId"],
        },
    },
    {
        "name": "bringToFront",
        "description": "Move o elemento para o topo da pilha (zIndex máximo).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
            },
            "required": ["componentId"],
        },
    },
    {
        "name": "sendToBack",
        "description": "Move o elemento para o fundo da pilha (zIndex mínimo).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "componentId": {"type": "string", "description": "ID do elemento"},
            },
            "required": ["componentId"],
        },
    },
    {
        "name": "createHero",
        "description": "Macro: cria uma seção hero completa com BG gradiente, glow, grid, headline 2 cores, subtítulo opcional e CTA.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "headline": {"type": "string", "description": "Texto principal do título (aceita \\n para quebra)"},
                "sub": {"type": "string", "description": "Subtítulo opcional", "default": ""},
                "cta": {"type": "string", "description": "Texto do botão CTA opcional", "default": ""},
                "style": {"type": "string", "enum": ["dark", "gradient", "minimal"], "description": "Estilo visual", "default": "dark"},
            },
            "required": ["headline"],
        },
    },
    {
        "name": "createSplitLayout",
        "description": "Macro: cria layout dividido 50/50 com imagem de um lado e conteúdo do outro.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "headline": {"type": "string", "description": "Título principal"},
                "description": {"type": "string", "description": "Texto descritivo"},
                "imageSrc": {"type": "string", "description": "URL da imagem"},
                "cta": {"type": "string", "description": "Texto do CTA", "default": ""},
                "side": {"type": "string", "enum": ["left", "right"], "description": "Lado da imagem", "default": "right"},
            },
            "required": ["headline", "description", "imageSrc"],
        },
    },
    {
        "name": "createGlassCard",
        "description": "Macro: cria um container com efeito glassmorphism.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura"},
                "height": {"type": "number", "description": "Altura"},
            },
            "required": ["x", "y", "width", "height"],
        },
    },
    {
        "name": "createStatsCard",
        "description": "Macro: cria um card de estatística com glass card + valor + label.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "stat": {"type": "string", "description": "Valor da estatística (ex: '+500')"},
                "label": {"type": "string", "description": "Label da estatística (ex: 'CLIENTES')"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
                "width": {"type": "number", "description": "Largura do card", "default": 280},
            },
            "required": ["stat", "label", "x", "y"],
        },
    },
    {
        "name": "createPostFooter",
        "description": "Macro: cria texto de rodapé estilizado.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "text": {"type": "string", "description": "Texto do rodapé"},
                "x": {"type": "number", "description": "Posição X"},
                "y": {"type": "number", "description": "Posição Y"},
            },
            "required": ["text", "x", "y"],
        },
    },
    {
        "name": "createBackgroundFull",
        "description": "Macro: cria um cenário completo de fundo com gradiente, glow e elementos decorativos.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "bgColor": {"type": "string", "description": "Cor/base do gradiente de fundo", "default": ""},
                "paletteId": {"type": "string", "description": "Paleta para determinar cores do fundo", "default": ""},
                "glowColor": {"type": "string", "description": "Cor do glow decorativo", "default": ""},
            },
        },
    },
    {
        "name": "listCreatives",
        "description": "Lista os criativos da biblioteca do usuário logado. Use para descobrir o nome/projectId exato antes de editar com loadCreative.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Filtro opcional por nome (case-insensitive)", "default": ""},
                "limit": {"type": "number", "description": "Máximo de resultados (1-100)", "default": 20},
            },
        },
    },
    {
        "name": "createFrame",
        "description": "Cria um NOVO ARTBOARD (painel/variação) dentro do projeto. Diferente do addFrame (que desenha uma moldura decorativa), isto adiciona uma nova área de trabalho independente — cada artboard tem seu próprio tamanho e seus próprios elementos. O artboard criado passa a ser o ATIVO: as ferramentas add* seguintes colocam elementos nele. Use para criar variações do mesmo criativo (ex.: um post quadrado e um story) no mesmo projeto. O artboard base (raiz) continua acessível com setActiveFrame('root').",
        "inputSchema": {
            "type": "object",
            "properties": {
                "width": {"type": "number", "description": "Largura do artboard em px (padrão: largura do projeto)", "default": 0},
                "height": {"type": "number", "description": "Altura do artboard em px (padrão: altura do projeto)", "default": 0},
                "name": {"type": "string", "description": "Nome do artboard (ex.: 'Story', 'Variação B')", "default": ""},
            },
        },
    },
    {
        "name": "listFrames",
        "description": "Lista todos os artboards do projeto: o artboard base (raiz) e os painéis, com id, nome, tamanho, quantidade de elementos e qual está ativo.",
        "inputSchema": {"type": "object", "properties": {}},
    },
    {
        "name": "setActiveFrame",
        "description": "Define qual artboard receberá os próximos elementos (add*). Use o frameId retornado por createFrame/listFrames, ou 'root' para voltar ao artboard base. Todas as ferramentas add*, macros e setBackground respeitam o artboard ativo.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "frameId": {"type": "string", "description": "ID do artboard, ou 'root' para o artboard base"},
            },
            "required": ["frameId"],
        },
    },
    {
        "name": "removeFrame",
        "description": "Remove um artboard e TODOS os seus elementos. O artboard base (raiz) não pode ser removido.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "frameId": {"type": "string", "description": "ID do artboard a remover"},
            },
            "required": ["frameId"],
        },
    },
    {
        "name": "duplicateFrame",
        "description": "Duplica um artboard (com todos os seus elementos) para criar uma variação. O novo artboard vira o ativo. Sem frameId, duplica o artboard base (raiz).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "frameId": {"type": "string", "description": "ID do artboard a duplicar (padrão: artboard base/raiz)", "default": ""},
            },
        },
    },
    {
        "name": "resizeFrame",
        "description": "Altera o tamanho de um artboard (não redimensiona os elementos). Sem frameId, altera o artboard base.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "frameId": {"type": "string", "description": "ID do artboard (padrão: artboard base/raiz)", "default": ""},
                "width": {"type": "number", "description": "Nova largura em px"},
                "height": {"type": "number", "description": "Nova altura em px"},
            },
            "required": ["width", "height"],
        },
    },
    {
        "name": "renameFrame",
        "description": "Renomeia um artboard.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "frameId": {"type": "string", "description": "ID do artboard"},
                "name": {"type": "string", "description": "Novo nome do artboard"},
            },
            "required": ["frameId", "name"],
        },
    },
    {
        "name": "loadCreative",
        "description": "Carrega um criativo existente da biblioteca do usuário no estado da sessão para edição. Informe o projectId (exato) ou o name. Requer sessão autenticada com API key de usuário. Após carregar, use as ferramentas de edição e exportCreative atualiza o criativo original (mesmo id).",
        "inputSchema": {
            "type": "object",
            "properties": {
                "name": {"type": "string", "description": "Nome do criativo (busca case-insensitive). Se ambíguo, retorna candidatos com projectId."},
                "projectId": {"type": "string", "description": "ID único do criativo na biblioteca"},
            },
        },
    },
    {
        "name": "exportCreative",
        "description": "Finaliza e exporta o criativo. Retorna JSON (projeto completo com todos os artboards), HTML e PNG base64. O param 'frame' escolhe qual artboard renderizar no HTML/PNG: o id de um painel ou 'root' (padrão) para o artboard base. Ao salvar na biblioteca, o projeto completo (todos os artboards) é persistido.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "frame": {"type": "string", "description": "Artboard a exportar: id do painel ou 'root' para o base (padrão)", "default": ""},
            },
        },
    },
]
