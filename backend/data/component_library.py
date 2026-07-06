COMPONENT_LIBRARY = [
    # ── BACKGROUNDS ──
    {
        "nome": "Gradiente 3-stop diagonal (Farmácia)",
        "categoria": "backgrounds",
        "tags": ["gradient", "diagonal", "3-stop"],
        "descricao": "Gradiente linear 135 graus com 3 stops: azul escuro → azul médio → vermelho. Ideal para banners promocionais de saúde/farmácia.",
        "dica": "Use com texto branco e glassmorphism card sobreposto. Paleta: azul + vermelho.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(135deg,#0A2C63 0%,#114C99 45%,#D7193F 100%)",
                "borderRadius": 0, "borderWidth": 0
            }
        ]
    },
    {
        "nome": "Gradiente overlay 4-stop (Hero Tech)",
        "categoria": "backgrounds",
        "tags": ["gradient", "overlay", "4-stop", "ltr"],
        "descricao": "Overlay gradiente left-to-right com 4 stops: sólido → semi-transparente → fade. Usado sobre imagem de fundo para garantir legibilidade.",
        "dica": "Posicione sobre uma IMAGE full-bleed. A parte sólida (0%) fica sobre o texto, a transparente (100%) revela a imagem.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(90deg, #050A16 0%, rgba(5,10,22,0.98) 31%, rgba(5,10,22,0.72) 52%, rgba(5,10,22,0.18) 100%)",
                "borderRadius": 0, "borderWidth": 0
            }
        ]
    },
    {
        "nome": "Gradiente pastel suave (Marketing)",
        "categoria": "backgrounds",
        "tags": ["gradient", "pastel", "soft", "180deg"],
        "descricao": "Gradiente vertical 180 graus em tons pastel: off-white → rosa claro → lilás. Ideal para moda, beleza, marketing feminino.",
        "dica": "Combine com fonte escura (#1A1A2E) e CTA rosa (#DB2777). Funciona bem para Stories Instagram.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(180deg, #FFF7ED 0%, #FFE4E6 50%, #FCE7F3 100%)",
                "borderRadius": 0, "borderWidth": 0
            }
        ]
    },
    {
        "nome": "Gradiente radial grain (Hamburgueria)",
        "categoria": "backgrounds",
        "tags": ["radial", "grain", "texture", "dark"],
        "descricao": "Fundo escuro #17100C com overlay de radial-gradiente simulando granulação. Efeito artesanal premium.",
        "dica": "Use em criativos de comida/bebida com tons dourados e iluminação quente.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "#17100C",
                "borderRadius": 0, "borderWidth": 0
            },
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "radial-gradient(circle at 2px 2px, rgba(255,234,193,0.12) 1px, transparent 1.5px)",
                "opacity": 0.2,
                "blendMode": "screen",
                "borderRadius": 0, "borderWidth": 0
            }
        ]
    },
    {
        "nome": "Gradiente escuro 3-stop premium (Friedland Law)",
        "categoria": "backgrounds",
        "tags": ["gradient", "dark", "premium", "150deg"],
        "descricao": "Gradiente 150 graus em tons escuros: quase preto → vinho escuro → azul noturno. Base para criativos de advocacia, finanças, luxo.",
        "dica": "Combine com acentos dourados (#C5A55A) e tipografia serifada ou Inter bold.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(150deg, #12121C 0%, #1B1B2F 55%, #23233D 100%)",
                "borderRadius": 0, "borderWidth": 0
            }
        ]
    },

    # ── HEADLINES ──
    {
        "nome": "Título Serifado Dourado (Luxo)",
        "categoria": "headlines",
        "tags": ["serif", "gold", "elegant", "large"],
        "descricao": "Fonte Playfair Display 80px, peso 700, cor dourada #C9A84C, letter-spacing 8px. Transmite luxo e exclusividade.",
        "dica": "Centralizar em canvas com subtítulo Inter 300 abaixo. Paleta: fundo escuro + ouro.",
        "elementos": [
            {
                "type": "text",
                "content": "LUXO",
                "fontFamily": "Playfair Display", "fontSize": 80,
                "fontWeight": 700, "color": "#C9A84C",
                "textAlign": "center", "letterSpacing": 8,
                "lineHeight": 1.1
            }
        ]
    },
    {
        "nome": "Título Tech Negativo (Hero Tech)",
        "categoria": "headlines",
        "tags": ["sans-serif", "negative-tracking", "bold", "large"],
        "descricao": "Fonte Inter 66px, peso 800, cor branca, letter-spacing -3.1px, line-height 1.04. Visual moderno e denso.",
        "dica": "Duas linhas: primeira branca, segunda em cyan (#36D9FF) para contraste. Use em hero sections.",
        "elementos": [
            {
                "type": "text",
                "content": "Tecnologia que",
                "fontFamily": "Inter", "fontSize": 66,
                "fontWeight": 800, "color": "#F5FBFF",
                "textAlign": "left", "letterSpacing": -3.1,
                "lineHeight": 1.04
            }
        ]
    },
    {
        "nome": "Título Esportivo Duas Linhas (Hero Bet)",
        "categoria": "headlines",
        "tags": ["two-tone", "sports", "bold", "large"],
        "descricao": "Duas linhas com cores contrastantes: 'Seu palpite' em azul escuro, 'vira dinheiro' em azul primary. Ambas Inter 76px 900.",
        "dica": "A segunda linha em cor de destaque (CTA color). Ótimo para betting, finanças, promoções.",
        "elementos": [
            {
                "type": "text",
                "content": "Seu palpite",
                "fontFamily": "Inter", "fontSize": 76,
                "fontWeight": 900, "color": "#021A48",
                "textAlign": "left", "letterSpacing": -2.5,
                "lineHeight": 1.0
            },
            {
                "type": "text",
                "content": "vira dinheiro.",
                "fontFamily": "Inter", "fontSize": 76,
                "fontWeight": 900, "color": "#0A4AAD",
                "textAlign": "left", "letterSpacing": -2.5,
                "lineHeight": 1.0
            }
        ]
    },
    {
        "nome": "Título Stacked Anton (Hamburgueria)",
        "categoria": "headlines",
        "tags": ["display", "stacked", "bold", "warm"],
        "descricao": "Fonte Anton 74px em linhas empilhadas. Tom quente e impacto visual. Ideal para comidas, bebidas, eventos.",
        "dica": "Use letter-spacing 2px e cor contrastante com o fundo. Combine com badge circular e path dourado.",
        "elementos": [
            {
                "type": "text",
                "content": "BURGER",
                "fontFamily": "Anton", "fontSize": 74,
                "fontWeight": 400, "color": "#FFECD2",
                "textAlign": "left", "letterSpacing": 2,
                "lineHeight": 1.0
            },
            {
                "type": "text",
                "content": "ARTESANAL",
                "fontFamily": "Anton", "fontSize": 74,
                "fontWeight": 400, "color": "#D6A54A",
                "textAlign": "left", "letterSpacing": 2,
                "lineHeight": 1.0
            }
        ]
    },
    {
        "nome": "Título Advocacia Serifado (Friedland Law)",
        "categoria": "headlines",
        "tags": ["serif", "law", "premium", "gold"],
        "descricao": "Título em duas linhas: 'INJURED IN AN' (Inter 22px 800 tracking 4px, dourado) + 'ACCIDENT?' (Playfair Display 62px 700, branco). Hierarquia visual advocacia.",
        "dica": "Eyebrow all-caps tracking alto + título serifado grande. Padrão para escritórios de advocacia premium.",
        "elementos": [
            {
                "type": "text",
                "content": "INJURED IN AN",
                "fontFamily": "Inter", "fontSize": 22,
                "fontWeight": 800, "color": "#E8D4A0",
                "textAlign": "left", "letterSpacing": 4,
                "lineHeight": 1.2
            },
            {
                "type": "text",
                "content": "ACCIDENT?",
                "fontFamily": "Playfair Display", "fontSize": 62,
                "fontWeight": 700, "color": "#FFFFFF",
                "textAlign": "left", "letterSpacing": 0,
                "lineHeight": 1.1
            }
        ]
    },

    # ── SUBTITLES / BODY ──
    {
        "nome": "Subtítulo Lightweight (Luxo)",
        "categoria": "subtitles",
        "tags": ["light", "letter-spacing", "elegant"],
        "descricao": "Inter 24px 300, cor #F8FAFC, letter-spacing 4px. Transmite leveza e sofisticação.",
        "dica": "Use abaixo de título serifado grande. Espaçamento generoso entre letras.",
        "elementos": [
            {
                "type": "text",
                "content": "Coleção Exclusiva",
                "fontFamily": "Inter", "fontSize": 24,
                "fontWeight": 300, "color": "#F8FAFC",
                "textAlign": "center", "letterSpacing": 4,
                "lineHeight": 1.4
            }
        ]
    },
    {
        "nome": "Body Text Muted (Hero Tech)",
        "categoria": "subtitles",
        "tags": ["body", "muted", "description"],
        "descricao": "Inter 18px 400, cor #C6D5E6, line-height 1.55. Texto de descrição legível sobre fundo escuro.",
        "dica": "Mantenha largura máxima de ~520px para legibilidade. Opacity 0.82 para hierarquia visual.",
        "elementos": [
            {
                "type": "text",
                "content": "Descrição do produto ou serviço em até três linhas para manter a legibilidade e o impacto visual.",
                "fontFamily": "Inter", "fontSize": 18,
                "fontWeight": 400, "color": "#C6D5E6",
                "textAlign": "left", "lineHeight": 1.55,
                "letterSpacing": 0
            }
        ]
    },
    {
        "nome": "Eyebrow/Kicker All-Caps (Hero Tech)",
        "categoria": "subtitles",
        "tags": ["eyebrow", "kicker", "all-caps", "tech"],
        "descricao": "Inter 12px 800, cor cyan #70E7FF, letter-spacing 1.5px. Eyebrow/kicker acima do título principal.",
        "dica": "Acompanhe com um dot indicator (shape ellipse 10x10) antes do texto para um visual mais refinado.",
        "elementos": [
            {
                "type": "text",
                "content": "EYEBROW KICKER TEXT",
                "fontFamily": "Inter", "fontSize": 12,
                "fontWeight": 800, "color": "#70E7FF",
                "textAlign": "left", "letterSpacing": 1.5,
                "lineHeight": 1.2
            }
        ]
    },
    {
        "nome": "Subtítulo Esportivo (Hero Bet)",
        "categoria": "subtitles",
        "tags": ["description", "sports", "muted"],
        "descricao": "Inter 16px 400, cor slate escuro #475569, line-height 1.6. Subtítulo descritivo para hero sections.",
        "dica": "Posicione entre o título e os CTAs. Use opacity 0.85 se quiser tom ainda mais suave.",
        "elementos": [
            {
                "type": "text",
                "content": "Descrição secundária que explica o valor da oferta em poucas linhas.",
                "fontFamily": "Inter", "fontSize": 16,
                "fontWeight": 400, "color": "#475569",
                "textAlign": "left", "lineHeight": 1.6,
                "letterSpacing": 0
            }
        ]
    },

    # ── CTAs / BUTTONS ──
    {
        "nome": "CTA Gradient Pill + Glow (Marketing)",
        "categoria": "ctas",
        "tags": ["gradient", "pill", "glow", "premium"],
        "descricao": "Botão premium com bg gradiente (#C9A84C→#DAA520), border-radius 50px, shadow dourada 24px. Estilo 'Descubra Agora'.",
        "dica": "Use em criativos de luxo com fundo escuro. Texto escuro (#0F0F1A) para contraste máximo.",
        "elementos": [
            {
                "type": "button", "btnType": "premium",
                "content": "DESCUBRA AGORA",
                "fontFamily": "Inter", "fontSize": 18,
                "fontWeight": 600, "color": "#0F0F1A",
                "backgroundColor": "linear-gradient(135deg, #C9A84C, #DAA520)",
                "borderRadius": 50, "borderWidth": 0,
                "textAlign": "center",
                "shadows": [{"color": "rgba(201,168,76,0.3)", "blur": 24, "offsetX": 0, "offsetY": 8}]
            }
        ]
    },
    {
        "nome": "CTA Tech Squared + Arrow (Hero Tech)",
        "categoria": "ctas",
        "tags": ["tech", "squared", "arrow", "glow"],
        "descricao": "Botão retangular com bg cyan #36D9FF, texto escuro, shadow glow ciano 26px e seta '→' no texto. Tracking moderno.",
        "dica": "Acompanhe com outline button secundário ao lado. Ideal para hero sections de tecnologia.",
        "elementos": [
            {
                "type": "button", "btnType": "solid",
                "content": "COMEÇAR AGORA  →",
                "fontFamily": "Inter", "fontSize": 13,
                "fontWeight": 800, "color": "#031019",
                "backgroundColor": "#36D9FF",
                "borderRadius": 8, "borderWidth": 0,
                "textAlign": "center",
                "shadows": [{"color": "rgba(54,217,255,0.42)", "blur": 26, "offsetX": 0, "offsetY": 9}]
            }
        ]
    },
    {
        "nome": "CTA Ghost Outline (Hero Tech Secundário)",
        "categoria": "ctas",
        "tags": ["outline", "ghost", "transparent"],
        "descricao": "Botão outline com bg semi-transparente, borda 1px cyan 52% opacity, texto claro. Efeito ghost/premium.",
        "dica": "Use como CTA secundário ao lado do primário. Fundo escuro necessário para contraste da borda.",
        "elementos": [
            {
                "type": "button", "btnType": "outline",
                "content": "VER A PLATAFORMA",
                "fontFamily": "Inter", "fontSize": 13,
                "fontWeight": 800, "color": "#E8F7FF",
                "backgroundColor": "rgba(8,22,38,0.54)",
                "borderRadius": 8, "borderWidth": 1,
                "borderColor": "rgba(112,231,255,0.52)",
                "borderStyle": "solid",
                "textAlign": "center"
            }
        ]
    },
    {
        "nome": "CTA Outline Ghost Branco (Imobiliária)",
        "categoria": "ctas",
        "tags": ["outline", "white", "ghost", "clean"],
        "descricao": "Botão ghost com borda branca 2px, bg transparente, texto branco. Simples e elegante para sobreposição de imagens.",
        "dica": "Use sobre imagens escuras ou com overlay gradiente. border-radius 12 para um visual mais suave.",
        "elementos": [
            {
                "type": "button", "btnType": "ghost",
                "content": "SAIBA MAIS",
                "fontFamily": "Inter", "fontSize": 16,
                "fontWeight": 700, "color": "#FFFFFF",
                "backgroundColor": "transparent",
                "borderRadius": 12, "borderWidth": 2,
                "borderColor": "rgba(255,255,255,0.85)",
                "borderStyle": "solid",
                "textAlign": "center"
            }
        ]
    },
    {
        "nome": "CTA Red Pill (Farmácia)",
        "categoria": "ctas",
        "tags": ["pill", "red", "health", "urgent"],
        "descricao": "Botão gradiente vermelho pill com letter-spacing 2px. Tom de urgência para saúde/farmácia.",
        "dica": "bg gradiente (primary→accent) e border-radius 50. Texto branco bold. Ideal para 'AGENDE AGORA'.",
        "elementos": [
            {
                "type": "button", "btnType": "premium",
                "content": "AGENDE AGORA",
                "fontFamily": "Inter", "fontSize": 16,
                "fontWeight": 800, "color": "#FFFFFF",
                "backgroundColor": "linear-gradient(135deg, #C8102E, #E63946)",
                "borderRadius": 50, "borderWidth": 0,
                "textAlign": "center",
                "letterSpacing": 2,
                "shadows": [{"color": "rgba(200,16,46,0.35)", "blur": 20, "offsetX": 0, "offsetY": 8}]
            }
        ]
    },

    # ── CARDS ──
    {
        "nome": "Glassmorphism Card Completo (Farmácia)",
        "categoria": "cards",
        "tags": ["glassmorphism", "blur", "backdrop"],
        "descricao": "Card glass completo com rgba(255,255,255,0.08), backdropFilter blur 16, borda rgba branca 18%, border-radius 30, shadow 40px. Referência de glassmorphism.",
        "dica": "Use padding 40, children alinhados à esquerda. Funciona sobre qualquer fundo escuro ou gradiente.",
        "elementos": [
            {
                "type": "container",
                "backgroundColor": "rgba(255,255,255,0.08)",
                "borderRadius": 30,
                "borderWidth": 1,
                "borderColor": "rgba(255,255,255,0.18)",
                "borderStyle": "solid",
                "padding": 40,
                "backdropFilter": {"blur": 16},
                "overflowHidden": True,
                "shadows": [{"color": "rgba(0,0,0,0.22)", "blur": 40, "offsetX": 0, "offsetY": 18}]
            }
        ]
    },
    {
        "nome": "Card Semi-Transparente Rotacionado (Hero Bet)",
        "categoria": "cards",
        "tags": ["rotated", "dark", "semi-transparent"],
        "descricao": "Card escuro semi-transparente rgba(0,0,0,0.45) com rotação -2deg, borda sutil. Efeito dinâmico para estatísticas ou match cards.",
        "dica": "Rotações pequenas (-3 a 3deg) dão dinamismo sem quebrar o layout. Combine com texto branco.",
        "elementos": [
            {
                "type": "container",
                "backgroundColor": "rgba(2,26,72,0.55)",
                "borderRadius": 16,
                "borderWidth": 1,
                "borderColor": "rgba(255,255,255,0.10)",
                "borderStyle": "solid",
                "rotation": -2,
                "overflowHidden": True,
                "padding": 24,
                "shadows": [{"color": "rgba(0,0,0,0.18)", "blur": 30, "offsetX": 0, "offsetY": 12}]
            }
        ]
    },
    {
        "nome": "Card Glass Métricas (Hero Tech)",
        "categoria": "cards",
        "tags": ["glass", "metrics", "stats", "dark"],
        "descricao": "Container glass com bg rgba(8,22,38,0.54), backdrop blur 12, borda sutil. Ideal para métricas/estatísticas.",
        "dica": "Use com 3 colunas de métricas dentro (cada uma com value + label). Funciona bem sobre fundo escuro com imagem.",
        "elementos": [
            {
                "type": "container",
                "backgroundColor": "rgba(8,22,38,0.54)",
                "borderRadius": 16,
                "borderWidth": 1,
                "borderColor": "rgba(112,231,255,0.12)",
                "borderStyle": "solid",
                "backdropFilter": {"blur": 12},
                "overflowHidden": True,
                "padding": 24
            }
        ]
    },
    {
        "nome": "Card Pseudo-Glass (Imobiliária)",
        "categoria": "cards",
        "tags": ["glass", "dark", "overlay", "stat"],
        "descricao": "Card escuro sem blur (fallback para navegadores que não suportam backdropFilter), com bg gradiente sutil e borda.",
        "dica": "Use quando precisar de compatibilidade máxima. Simula glassmorphism com gradiente escuro + shadow.",
        "elementos": [
            {
                "type": "container",
                "backgroundColor": "linear-gradient(135deg, rgba(15,23,42,0.82), rgba(30,41,59,0.72))",
                "borderRadius": 20,
                "borderWidth": 1,
                "borderColor": "rgba(255,255,255,0.08)",
                "borderStyle": "solid",
                "overflowHidden": True,
                "padding": 32,
                "shadows": [{"color": "rgba(0,0,0,0.30)", "blur": 35, "offsetX": 0, "offsetY": 15}]
            }
        ]
    },

    # ── GLOWS / RINGS ──
    {
        "nome": "Glow Circular Blur (Farmácia)",
        "categoria": "glows",
        "tags": ["glow", "circle", "blur", "light"],
        "descricao": "Círculo branco com filter blur 40, opacity 22%, width/height 280px. Glow suave para destacar áreas.",
        "dica": "Posicione atrás de elementos-chave (CTA, produto). Quanto maior o blur, mais suave o glow.",
        "elementos": [
            {
                "type": "shape", "shapeType": "circle",
                "backgroundColor": "#FFFFFF",
                "borderRadius": 999,
                "opacity": 0.22,
                "filter": {"blur": 40}
            }
        ]
    },
    {
        "nome": "Glow Elíptico Screen Mode (Hero Bet)",
        "categoria": "glows",
        "tags": ["glow", "ellipse", "screen", "blend"],
        "descricao": "Elipse azul com blendMode screen e blur 40. Cria aura luminosa atrás de elementos.",
        "dica": "Use blendMode screen para glow realista. Posicione atrás de títulos ou CTAs.",
        "elementos": [
            {
                "type": "shape", "shapeType": "ellipse",
                "backgroundColor": "#0A4AAD",
                "opacity": 0.15,
                "blendMode": "screen",
                "filter": {"blur": 40}
            }
        ]
    },
    {
        "nome": "Rings Concêntricos (Friedland Law)",
        "categoria": "glows",
        "tags": ["rings", "concentric", "border", "gold"],
        "descricao": "Par de círculos concêntricos com borda dourada semi-transparente e rotação sutil. Efeito de auréola/prestígio.",
        "dica": "Sobreponha dois círculos com borderWidth diferentes e opacity decrescente. Adicione rotation para dinamismo.",
        "elementos": [
            {
                "type": "shape", "shapeType": "circle",
                "backgroundColor": "transparent",
                "borderColor": "rgba(197,165,90,0.22)",
                "borderWidth": 2,
                "borderStyle": "solid",
                "borderRadius": 999,
                "rotation": 8
            },
            {
                "type": "shape", "shapeType": "circle",
                "backgroundColor": "transparent",
                "borderColor": "rgba(197,165,90,0.14)",
                "borderWidth": 2,
                "borderStyle": "solid",
                "borderRadius": 999
            }
        ]
    },
    {
        "nome": "Círculo Decorativo Gigante (Luxo)",
        "categoria": "glows",
        "tags": ["circle", "decorative", "large", "gold"],
        "descricao": "Círculo dourado #C9A84C 600x600 com opacity 8%, borda dourada 20% opacity. Cria moldura ornamental.",
        "dica": "Centralize (x=240, y=240 em canvas 1080x1080) para criar auréola ao redor do produto. Opacidade muito baixa (0.08).",
        "elementos": [
            {
                "type": "shape", "shapeType": "circle",
                "backgroundColor": "#C9A84C",
                "opacity": 0.08,
                "borderRadius": 999,
                "borderColor": "rgba(201,168,76,0.2)",
                "borderWidth": 1,
                "borderStyle": "solid"
            }
        ]
    },
    {
        "nome": "Glow Gradiente Interno (Marketing)",
        "categoria": "glows",
        "tags": ["glow", "pink", "gradient", "large"],
        "descricao": "Círculo rosa #DB2777 900x900 com opacity 6%. Glow sutil e elegante para fundos claros.",
        "dica": "Posicione descentralizado para criar assimetria interessante. Ideal para moda e beleza com fundo pastel.",
        "elementos": [
            {
                "type": "shape", "shapeType": "circle",
                "backgroundColor": "#DB2777",
                "opacity": 0.06,
                "borderRadius": 999,
                "borderWidth": 0
            }
        ]
    },

    # ── BADGES / PILLS ──
    {
        "nome": "Badge Pill + Dot + Texto (Hero Bet)",
        "categoria": "badges",
        "tags": ["pill", "live", "dot", "composite"],
        "descricao": "Pill redonda #E53935 com dot branco + texto 'AO VIVO'. Composite de shape + text.",
        "dica": "Use para indicar 'AO VIVO', 'LIMITADA', 'LANÇAMENTO'. Efeito de urgência/novidade.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "#E53935",
                "borderRadius": 20
            },
            {
                "type": "shape", "shapeType": "circle",
                "backgroundColor": "#FFFFFF",
                "opacity": 0.9,
                "borderRadius": 999
            },
            {
                "type": "text",
                "content": "AO VIVO",
                "fontFamily": "Inter", "fontSize": 14,
                "fontWeight": 800, "color": "#FFFFFF",
                "letterSpacing": 1.5,
                "textAlign": "center"
            }
        ]
    },
    {
        "nome": "Badge Dourado Premium (Friedland Law)",
        "categoria": "badges",
        "tags": ["pill", "gold", "premium", "shadow"],
        "descricao": "Pill gradiente dourado #E8D4A0→#C5A55A com shadow glow dourada. Ideal para 'FREE CONSULTATION', 'LIMITADA'.",
        "dica": "Combine com texto no mesmo tom escuro (#1B1B2F). shadowColor dourada reforça o brilho.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(90deg, #E8D4A0, #C5A55A)",
                "borderRadius": 23,
                "shadows": [{"color": "rgba(197,165,90,0.55)", "blur": 26, "offsetX": 0, "offsetY": 8}]
            },
            {
                "type": "text",
                "content": "FREE CONSULTATION",
                "fontFamily": "Inter", "fontSize": 14,
                "fontWeight": 700, "color": "#1B1B2F",
                "textAlign": "center", "letterSpacing": 2
            }
        ]
    },
    {
        "nome": "Badge Tag All-Caps (Marketing)",
        "categoria": "badges",
        "tags": ["tag", "all-caps", "minimal"],
        "descricao": "Badge minimalista com delimitadores • antes e depois. Apenas texto com opacidade e letter-spacing.",
        "dica": "Use como tag de categoria sem shape de fundo. Economiza elementos e fica elegante.",
        "elementos": [
            {
                "type": "text",
                "content": "• NOVA COLEÇÃO •",
                "fontFamily": "Inter", "fontSize": 14,
                "fontWeight": 600, "color": "#DB2777",
                "textAlign": "center", "letterSpacing": 3,
                "opacity": 0.8
            }
        ]
    },
    {
        "nome": "Badge Gradiente Tech (Imobiliária)",
        "categoria": "badges",
        "tags": ["pill", "gradient", "dual", "tech"],
        "descricao": "Pill com gradiente diagonal cyan→roxo #38BDF8→#A78BFA. Visual tech moderno para tags de destaque.",
        "dica": "Largura ~320px, altura 40px para texto all-caps 12px. Use em cima de imagens com overlay escuro.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(135deg, #38BDF8, #A78BFA)",
                "borderRadius": 20
            },
            {
                "type": "text",
                "content": "IMÓVEIS SELECIONADOS",
                "fontFamily": "Inter", "fontSize": 12,
                "fontWeight": 700, "color": "#0B1220",
                "textAlign": "center", "letterSpacing": 2
            }
        ]
    },
    {
        "nome": "Seal Circular (Hamburgueria)",
        "categoria": "badges",
        "tags": ["circle", "seal", "stamp", "gold"],
        "descricao": "Selo circular composto: círculo dourado maior + círculo interno vazado com borda. Efeito de stamp/selo de qualidade.",
        "dica": "Posicione no canto superior direito. Dois circles concêntricos: um sólido e um com border apenas.",
        "elementos": [
            {
                "type": "shape", "shapeType": "circle",
                "backgroundColor": "#D6A54A",
                "borderRadius": 999,
                "opacity": 0.9
            },
            {
                "type": "shape", "shapeType": "circle",
                "backgroundColor": "transparent",
                "borderColor": "#FFECD2",
                "borderWidth": 2,
                "borderStyle": "solid",
                "borderRadius": 999,
                "opacity": 0.7
            }
        ]
    },

    # ── SHADOWS ──
    {
        "nome": "Shadow Glow Colorida (Marketing)",
        "categoria": "shadows",
        "tags": ["glow", "colored", "premium"],
        "descricao": "Sombra colorida com 45% opacity, 24px blur. Ideal para botões premium e badges.",
        "dica": "Use shadowColor = mesma cor do bg do elemento. blur alto (20-30) para glow suave.",
        "elementos": [
            {
                "shadows": [{"color": "rgba(201,168,76,0.45)", "blur": 24, "offsetX": 0, "offsetY": 8}]
            }
        ]
    },
    {
        "nome": "Double Shadow Glass Card (Friedland Law)",
        "categoria": "shadows",
        "tags": ["double", "glass", "elevated"],
        "descricao": "Sombra dupla para efeito de elevação: uma shadow suave e outra mais intensa. Ideal para cards.",
        "dica": "Use duas shadows: uma com blur baixo (10-15) e outra com blur alto (30-40). OffsetY = blur/2.",
        "elementos": [
            {
                "shadows": [
                    {"color": "rgba(0,0,0,0.12)", "blur": 10, "offsetX": 0, "offsetY": 4},
                    {"color": "rgba(0,0,0,0.18)", "blur": 30, "offsetX": 0, "offsetY": 14}
                ]
            }
        ]
    },
    {
        "nome": "Shadow Faint 10% (Hero Bet)",
        "categoria": "shadows",
        "tags": ["faint", "subtle", "light"],
        "descricao": "Sombra sutil 10% opacity, 14px blur. Para elementos que precisam de leve profundidade sem destaque.",
        "dica": "Use em botões outline ou ghost. Opacidade baixa (0.08-0.12) e blur médio (12-18).",
        "elementos": [
            {
                "shadows": [{"color": "rgba(10,74,173,0.10)", "blur": 14, "offsetX": 0, "offsetY": 5}]
            }
        ]
    },
    {
        "nome": "Shadow Tech Glow Ciano (Hero Tech)",
        "categoria": "shadows",
        "tags": ["glow", "cyan", "tech", "neon"],
        "descricao": "Sombra glow ciano 38-42% opacity, 22-26px blur. Efeito neon tech para CTAs e elementos interativos.",
        "dica": "A cor da shadow deve match com a cor do elemento. Quanto maior o blur, mais 'neon' o efeito.",
        "elementos": [
            {
                "shadows": [{"color": "rgba(54,217,255,0.38)", "blur": 22, "offsetX": 0, "offsetY": 7}]
            }
        ]
    },

    # ── GLASSMORPHISM ──
    {
        "nome": "Container Glass Completo (Farmácia)",
        "categoria": "glassmorphism",
        "tags": ["blur", "backdrop", "glass", "complete"],
        "descricao": "Container com backdropFilter blur 16, bg rgba branco 8%, borda rgba branco 18%, border-radius 30, shadow dupla. Referência máxima de glassmorphism.",
        "dica": "bg SEMPRE rgba com alpha baixo (0.06-0.12). backdropFilter blur 12-20. borderColor rgba branco 12-20%. Funciona sobre fundos escuros ou gradientes.",
        "elementos": [
            {
                "type": "container",
                "backgroundColor": "rgba(255,255,255,0.08)",
                "backdropFilter": {"blur": 16},
                "borderRadius": 30,
                "borderWidth": 1,
                "borderColor": "rgba(255,255,255,0.18)",
                "borderStyle": "solid",
                "overflowHidden": True,
                "padding": 40,
                "shadows": [
                    {"color": "rgba(0,0,0,0.12)", "blur": 10, "offsetX": 0, "offsetY": 4},
                    {"color": "rgba(0,0,0,0.22)", "blur": 40, "offsetX": 0, "offsetY": 18}
                ]
            }
        ]
    },
    {
        "nome": "Glass Semi-Transparente (Hero Tech)",
        "categoria": "glassmorphism",
        "tags": ["glass", "semi-transparent", "dark"],
        "descricao": "Container semi-transparente escuro com backdropFilter blur 12. Alternativa mais escura ao glass clássico.",
        "dica": "Use rgba(8,22,38,0.54) para glass escuro. blur 12-16. Ideal para tech com fundo claro ou gradiente.",
        "elementos": [
            {
                "type": "container",
                "backgroundColor": "rgba(8,22,38,0.54)",
                "backdropFilter": {"blur": 12},
                "borderRadius": 16,
                "borderWidth": 1,
                "borderColor": "rgba(112,231,255,0.12)",
                "borderStyle": "solid",
                "overflowHidden": True,
                "padding": 24
            }
        ]
    },
    {
        "nome": "Glass Overlay Gradiente (Hero Bet)",
        "categoria": "glassmorphism",
        "tags": ["glass", "gradient", "overlay", "sports"],
        "descricao": "Overlay gradiente left-to-right sobre imagem de estádio. Combina glass + gradiente para transição suave.",
        "dica": "Use linear-gradient com alpha nas pontas: 0% sólido, 100% transparente. Cria transição de texto→imagem.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(90deg, #0A4AAD 0%, rgba(7,55,127,0.78) 38%, rgba(2,26,72,0.52) 100%)"
            }
        ]
    },

    # ── IMAGES ──
    {
        "nome": "Full-bleed BG com Filtro (Hero Tech)",
        "categoria": "images",
        "tags": ["full-bleed", "filter", "dark"],
        "descricao": "Imagem full-bleed que cobre todo o canvas, com filter brightness/contrast para escurecer e garantir legibilidade do texto.",
        "dica": "Sempre adicione overlay gradiente sobre a imagem para legibilidade. filter: brightness(0.6) contrast(1.1) para escurecer.",
        "elementos": [
            {
                "type": "image",
                "objectFit": "cover",
                "objectPosition": "center",
                "filter": {"brightness": 60, "contrast": 110}
            }
        ]
    },
    {
        "nome": "Imagem com Clip-Path Circular (Luxo)",
        "categoria": "images",
        "tags": ["clip-path", "circle", "bezier", "organic"],
        "descricao": "Imagem com path circular bezier (4 vertices com handles). Cria moldura orgânica para foto de produto.",
        "dica": "Use vertices com handles mirror para curvas suaves. x/y centralizado no canvas. Ideal para joias, produtos premium.",
        "elementos": [
            {
                "type": "image",
                "objectFit": "cover",
                "borderRadius": 0,
                "vertices": [
                    {"x": 200, "y": 0, "type": "mirrored", "handleOut": {"x": 310, "y": 0}, "handleIn": {"x": 90, "y": 0}},
                    {"x": 400, "y": 200, "type": "mirrored", "handleIn": {"x": 400, "y": 90}, "handleOut": {"x": 400, "y": 310}},
                    {"x": 200, "y": 400, "type": "mirrored", "handleIn": {"x": 310, "y": 400}, "handleOut": {"x": 90, "y": 400}},
                    {"x": 0, "y": 200, "type": "mirrored", "handleIn": {"x": 0, "y": 310}, "handleOut": {"x": 0, "y": 90}}
                ]
            }
        ]
    },
    {
        "nome": "Imagem com Overlay Gradiente (Friedland Law)",
        "categoria": "images",
        "tags": ["overlay", "gradient", "split", "law"],
        "descricao": "Imagem posicionada na metade direita do canvas com overlay gradiente na borda esquerda para blend suave com o fundo.",
        "dica": "Use shape com 'blend_gradient' na borda entre fundo e imagem. x da imagem > 50% do canvas.",
        "elementos": [
            {
                "type": "image",
                "objectFit": "cover",
                "objectPosition": "center"
            },
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(90deg, #12121C 0%, #17172480 45%, rgba(18,18,28,0) 100%)"
            }
        ]
    },

    # ── ACCENTS / DIVIDERS ──
    {
        "nome": "Linha Vertical Fina (Hero Tech)",
        "categoria": "accents",
        "tags": ["vertical", "line", "thin", "separator"],
        "descricao": "Linha vertical fina 1px branca com opacidade 12%. Separador elegante entre seções.",
        "dica": "Use em barras de navegação ou entre métricas. 1-2px width, opacity 0.10-0.15.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "rgba(255,255,255,0.12)",
                "borderRadius": 0, "borderWidth": 0
            }
        ]
    },
    {
        "nome": "Golden Divider Center (Gastronomia)",
        "categoria": "accents",
        "tags": ["gold", "horizontal", "center"],
        "descricao": "Linha horizontal dourada #C9A84C 200x2px centralizada. Divisor elegante para seções.",
        "dica": "Centralize entre título e subtítulo. opacity 0.6 para suavizar. width 100-200px.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "#C9A84C",
                "opacity": 0.6,
                "borderRadius": 0, "borderWidth": 0
            }
        ]
    },
    {
        "nome": "Gradiente Transparente Divider (Farmácia)",
        "categoria": "accents",
        "tags": ["gradient", "fade", "horizontal"],
        "descricao": "Linha gradiente de transparente→branco→transparente. 400x1px. Efeito fade sutil.",
        "dica": "Use entre seções de texto ou como separador de conteúdo no glass card.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)",
                "borderRadius": 0, "borderWidth": 0
            }
        ]
    },
    {
        "nome": "Barra Lateral Vertical (Friedland Law)",
        "categoria": "accents",
        "tags": ["vertical", "bar", "gold", "gradient"],
        "descricao": "Barra vertical 10px de largura, altura total do canvas, gradiente dourado vertical. Acostamento elegante.",
        "dica": "Posicione x=0, y=0. Cria moldura lateral. Gradiente com 3 stops dourados de intensidade variada.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "linear-gradient(180deg, #E8D4A0, #C5A55A, #8A7239)",
                "borderRadius": 0, "borderWidth": 0
            }
        ]
    },
    {
        "nome": "Ornament Quadrado Rotacionado (Advocacia)",
        "categoria": "accents",
        "tags": ["ornament", "square", "rotated", "decorative"],
        "descricao": "Quadrado pequeno rotacionado 45deg com borda dourada. Ornamento decorativo para cantos.",
        "dica": "Use como elemento decorativo em cantos do canvas. borderWidth 1-2, size 20-40px.",
        "elementos": [
            {
                "type": "shape", "shapeType": "rect",
                "backgroundColor": "transparent",
                "borderColor": "rgba(197,165,90,0.5)",
                "borderWidth": 1.5,
                "borderStyle": "solid",
                "rotation": 45
            }
        ]
    },

    # ── PATHS ──
    {
        "nome": "Bezier Swoosh Duplo (Hamburgueria)",
        "categoria": "paths",
        "tags": ["bezier", "swoosh", "gold", "curved"],
        "descricao": "Duas curvas bezier aninhadas: uma com stroke 3px gold 70% opacity, outra com 1px 48% opacity. Efeito de assinatura ornamental.",
        "dica": "Use vertices com handleOut/handleIn mirror para curvas suaves. Duas camadas com opacidade e espessura diferentes.",
        "elementos": [
            {
                "type": "path",
                "fillColor": "transparent",
                "strokeColor": "#D6A54A",
                "strokeWidth": 3,
                "opacity": 0.7,
                "vertices": [
                    {"x": 24, "y": 368, "type": "mirrored", "handleOut": {"x": 90, "y": 125}},
                    {"x": 494, "y": 43, "type": "mirrored", "handleIn": {"x": 294, "y": -38}, "handleOut": {"x": 650, "y": 106}},
                    {"x": 554, "y": 448, "type": "mirrored", "handleIn": {"x": 680, "y": 314}}
                ],
                "closePath": False
            },
            {
                "type": "path",
                "fillColor": "transparent",
                "strokeColor": "#D6A54A",
                "strokeWidth": 1,
                "opacity": 0.48,
                "vertices": [
                    {"x": 18, "y": 285, "type": "mirrored", "handleOut": {"x": 73, "y": 94}},
                    {"x": 364, "y": 49, "type": "mirrored", "handleIn": {"x": 238, "y": -17}, "handleOut": {"x": 469, "y": 104}},
                    {"x": 377, "y": 354, "type": "mirrored", "handleIn": {"x": 468, "y": 261}}
                ],
                "closePath": False
            }
        ]
    },
    {
        "nome": "Arco Orgânico Inferior (Hamburgueria)",
        "categoria": "paths",
        "tags": ["arc", "organic", "wave", "panel"],
        "descricao": "Path com arco orgânico na parte inferior, fillColor #B33A1B, stroke dourado. Cria painel de destaque com forma irregular.",
        "dica": "Use como container visual para texto/CTA. O arco na parte superior da shape guia o olhar.",
        "elementos": [
            {
                "type": "path",
                "fillColor": "#B33A1B",
                "strokeColor": "#E1B85B",
                "strokeWidth": 2,
                "closePath": True,
                "vertices": [
                    {"x": 0, "y": 668, "type": "corner"},
                    {"x": 0, "y": 205, "type": "mirrored", "handleOut": {"x": 0, "y": 72}},
                    {"x": 295, "y": 0, "type": "mirrored", "handleIn": {"x": 110, "y": 0}, "handleOut": {"x": 480, "y": 0}},
                    {"x": 590, "y": 205, "type": "mirrored", "handleIn": {"x": 590, "y": 72}},
                    {"x": 590, "y": 668, "type": "corner"}
                ]
            }
        ]
    },
    {
        "nome": "Cruz Farmácia + (Farmácia)",
        "categoria": "paths",
        "tags": ["cross", "medical", "iconic"],
        "descricao": "Forma de cruz farmácia construída com 4 vértices. Símbolo médico reconhecível instantaneamente.",
        "dica": "Use fillColor vermelho #C8102E com opacity 0.12 como watermark. strokeWidth 2 para contorno.",
        "elementos": [
            {
                "type": "path",
                "fillColor": "#C8102E",
                "strokeColor": "#C8102E",
                "strokeWidth": 2,
                "closePath": True,
                "opacity": 0.12,
                "vertices": [
                    {"x": 40, "y": 0, "type": "corner"},
                    {"x": 80, "y": 0, "type": "corner"},
                    {"x": 80, "y": 40, "type": "corner"},
                    {"x": 120, "y": 40, "type": "corner"},
                    {"x": 120, "y": 80, "type": "corner"},
                    {"x": 80, "y": 80, "type": "corner"},
                    {"x": 80, "y": 120, "type": "corner"},
                    {"x": 40, "y": 120, "type": "corner"},
                    {"x": 40, "y": 80, "type": "corner"},
                    {"x": 0, "y": 80, "type": "corner"},
                    {"x": 0, "y": 40, "type": "corner"},
                    {"x": 40, "y": 40, "type": "corner"}
                ]
            }
        ]
    },

    # ── GROUPS ──
    {
        "nome": "Grupo Badge Composite (Hero Bet)",
        "categoria": "groups",
        "tags": ["badge", "composite", "pill+text"],
        "descricao": "Grupo agrupando shape pill + shape dot + texto. Componente de badge reutilizável.",
        "dica": "Use GROUP para agrupar badge + texto quando precisar mover/rotacionar como uma unidade.",
        "elementos": [
            {
                "type": "group",
                "children": [
                    {"type": "shape", "shapeType": "rect", "backgroundColor": "#E53935", "borderRadius": 20},
                    {"type": "shape", "shapeType": "circle", "backgroundColor": "#FFFFFF", "opacity": 0.9, "borderRadius": 999},
                    {"type": "text", "content": "AO VIVO", "fontFamily": "Inter", "fontSize": 14, "fontWeight": 800, "color": "#FFFFFF", "letterSpacing": 1.5, "textAlign": "center"}
                ]
            }
        ]
    },
    {
        "nome": "Grupo Logo Marca + Texto (Hero Bet)",
        "categoria": "groups",
        "tags": ["logo", "brand", "mark+text"],
        "descricao": "Grupo de shape ellipse (marca) + texto do nome. Componente de logo que pode ser reposicionado como unidade.",
        "dica": "Use GROUP para logos. O shape como marcador visual e o texto ao lado. Facilita reuso em diferentes canvas.",
        "elementos": [
            {
                "type": "group",
                "children": [
                    {"type": "shape", "shapeType": "ellipse", "backgroundColor": "#0A4AAD", "borderRadius": 100},
                    {"type": "text", "content": "LOGO", "fontFamily": "Inter", "fontSize": 22, "fontWeight": 900, "letterSpacing": -0.8}
                ]
            }
        ]
    },
    {
        "nome": "Grupo Métrica (Valor + Label)",
        "categoria": "groups",
        "tags": ["metric", "stat", "value+label"],
        "descricao": "Grupo container com value (text grande bold) + label (text pequeno upper). Componente de estatística.",
        "dica": "Centralize o grupo. Value em fontSize 32-48 800, label em 12-14 600 uppercase com letter-spacing.",
        "elementos": [
            {
                "type": "group",
                "children": [
                    {"type": "text", "content": "99%", "fontFamily": "Inter", "fontSize": 40, "fontWeight": 800, "color": "#FFFFFF", "textAlign": "center"},
                    {"type": "text", "content": "SATISFAÇÃO", "fontFamily": "Inter", "fontSize": 12, "fontWeight": 600, "color": "rgba(255,255,255,0.6)", "textAlign": "center", "letterSpacing": 2}
                ]
            }
        ]
    },
    {
        "nome": "Grupo Navegação (Links)",
        "categoria": "groups",
        "tags": ["nav", "links", "menu"],
        "descricao": "Container agrupando links de navegação em linha. Três textos com opacity 0.72 espaçados horizontalmente.",
        "dica": "Posicione no topo do canvas. Texto 12px 700, espaçamento 40-60px entre links. Letter-spacing 0.8.",
        "elementos": [
            {
                "type": "group",
                "children": [
                    {"type": "text", "content": "LINK 1", "fontFamily": "Inter", "fontSize": 12, "fontWeight": 700, "color": "#C6D5E6", "opacity": 0.72, "letterSpacing": 0.8},
                    {"type": "text", "content": "LINK 2", "fontFamily": "Inter", "fontSize": 12, "fontWeight": 700, "color": "#C6D5E6", "opacity": 0.72, "letterSpacing": 0.8},
                    {"type": "text", "content": "LINK 3", "fontFamily": "Inter", "fontSize": 12, "fontWeight": 700, "color": "#C6D5E6", "opacity": 0.72, "letterSpacing": 0.8}
                ]
            }
        ]
    },

    # ── COMPLEX LAYOUTS ──
    {
        "nome": "Hero Completo Tecnologia (Hero Tech)",
        "categoria": "layouts",
        "tags": ["hero", "tech", "complete", "nav+cta"],
        "descricao": "Layout completo de hero section tech: nav + eyebrown + título 2 linhas + descrição + CTA duplo + grid pattern overlay + glass metrics.",
        "dica": "58 elementos no total. Estrutura: clip container > bg, img, overlay, grid, nav, hero content, metrics, orbs, paths, scroll indicator.",
        "elementos": [
            {
                "nome_resumido": "Estrutura Hero Tech",
                "descricao": "clip container > bg escuro + imagem tech overlay gradiente + grid pattern + nav + eyebrow dot + eyebrow + título 2 linhas + descrição + CTA primário + CTA secundário + trusted text + glass metrics (3x) + orbs decorativos + paths + scroll indicator."
            }
        ]
    },
    {
        "nome": "Hero Completo Betting (Hero Bet)",
        "categoria": "layouts",
        "tags": ["hero", "sports", "complete", "match-card"],
        "descricao": "Layout completo de hero section betting: nav + kicker + título 2 linhas + descrição + CTA duplo + trust bar + match card ao vivo + stats card + bg gradiente azul + imagem estádio.",
        "dica": "~80 elementos. Match card posicionado no lado direito, stats card abaixo. Paleta azul escuro + branco.",
        "elementos": [
            {
                "nome_resumido": "Estrutura Hero Bet",
                "descricao": "clip container > bg branco + texture overlay + bg azul gradient + img estádio + overlay + top bar + nav + kicker + título + descrição + CTA + trust + live badge + match card + stats card + orbs + paths + bottom stats strip."
            }
        ]
    },
    {
        "nome": "Banner Glass Imobiliário (Imobiliária)",
        "categoria": "layouts",
        "tags": ["imobiliaria", "glass", "card", "urgent"],
        "descricao": "Layout feed vertical 1080x1350: imagem full-bleed + overlay gradiente + badge top + glass card central + stats + trust bar + CTA duplo + texto urgência.",
        "dica": "Paleta imobiliaria: primary #1A1A2E, accent #E94560. Destaque para o glass card centralizado com backdrop blur.",
        "elementos": [
            {
                "nome_resumido": "Estrutura Banner Imobiliário",
                "descricao": "clip container > img bg + shape overlay gradient + badge gradiente + txt badge + container glass (titulo, sub, CTA) + container stats + container trust + btn secondary + txt location + txt urgency."
            }
        ]
    },
    {
        "nome": "Story Marketing/Moda (Marketing)",
        "categoria": "layouts",
        "tags": ["story", "fashion", "pastel", "organic"],
        "descricao": "Layout Story 1080x1920: fundo pastel gradiente + glow rosa + imagem circular orgânica (clip-path bezier) + título + subtítulo + tag + CTA gradiente pill.",
        "dica": "Paleta marketing: primary #0D0D0D, accent #FF3366. Imagem com clip-path circular bezier no topo, texto centralizado abaixo.",
        "elementos": [
            {
                "nome_resumido": "Estrutura Story Marketing",
                "descricao": "clip container > shape fundo pastel + shape circulo rosa glow + img circular bezier + linha accent + titulo + subtitulo + tag + btn cta gradient pill."
            }
        ]
    },
    {
        "nome": "Layout Advocacia Premium (Friedland Law)",
        "categoria": "layouts",
        "tags": ["law", "premium", "split", "gold"],
        "descricao": "Layout 1080x1080 split: fundo gradiente escuro (esquerda) + imagem advocacia (direita) + blend gradient + badge dourado + título 2 linhas + pills + glass card + CTA gold.",
        "dica": "Paleta advocacia. Split 40/60: conteúdo na esquerda (40%), imagem na direita (60%). Badge dourado + glow + rings no background.",
        "elementos": [
            {
                "nome_resumido": "Estrutura Friedland Law",
                "descricao": "clip container > bg gradient + img direita + overlay escuro + bottom grad + caption + blend gradient + glow + ring1 + ring2 + accent bar + badge + badge_txt + title1 + title2 + sub + pills + divider + eyebrow + brand + glass_card + card_txt + cta."
            }
        ]
    },
    # ── ICONS ──
    {
        "nome": "Ícone Zap (raio) acento",
        "categoria": "icons",
        "tags": ["icon", "lucide", "zap", "raio", "energia"],
        "descricao": "Ícone Zap (raio) do Lucide. Use como elemento decorativo ou indicador de potência/velocidade. Nunca use emoji para ícones.",
        "dica": "Combine com títulos tech. strokeWidth=2 para fino, 3-4 para bold. Cor accent para destaque.",
        "elementos": [
            {"type": "icon", "iconName": "Zap", "color": "#36D9FF", "size": 48, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Heart (coração) social",
        "categoria": "icons",
        "tags": ["icon", "lucide", "heart", "coracao", "social", "like"],
        "descricao": "Ícone Heart (coração) do Lucide. Ideal para CTAs de curtir, favoritar, saúde, bem-estar.",
        "dica": "Use cor accent (#E94560) com strokeWidth 2-3. Funciona bem em badges e bullets.",
        "elementos": [
            {"type": "icon", "iconName": "Heart", "color": "#E94560", "size": 40, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Star (estrela) rating",
        "categoria": "icons",
        "tags": ["icon", "lucide", "star", "estrela", "rating", "avaliacao"],
        "descricao": "Ícone Star (estrela) do Lucide. Para ratings, depoimentos, selos de qualidade.",
        "dica": "Use doubled (2 ícones sobrepostos): fundo #FFD700 opaco + foreground #FFD700 stroke para glow.",
        "elementos": [
            {"type": "icon", "iconName": "Star", "color": "#FFD700", "size": 32, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Check (checkmark) verificação",
        "categoria": "icons",
        "tags": ["icon", "lucide", "check", "verificado", "checkmark", "sucesso"],
        "descricao": "Ícone Check (checkmark) do Lucide. Para bullets de benefícios, listas, verificação, sucesso.",
        "dica": "Use em lista vertical: para cada item, Check + texto à direita. Cor verde (#22C55E) para positivo.",
        "elementos": [
            {"type": "icon", "iconName": "Check", "color": "#22C55E", "size": 24, "strokeWidth": 2.5}
        ]
    },
    {
        "nome": "Ícone ArrowRight (seta) CTA",
        "categoria": "icons",
        "tags": ["icon", "lucide", "arrow", "seta", "cta", "navegacao"],
        "descricao": "Ícone ArrowRight (seta direita) do Lucide. Para CTAs, navegação, indicador de direção.",
        "dica": "Posicione dentro ou ao lado de botões CTA. Cor igual ao texto do botão. size 20-24 para inline.",
        "elementos": [
            {"type": "icon", "iconName": "ArrowRight", "color": "#FFFFFF", "size": 24, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone MapPin (localização) endereço",
        "categoria": "icons",
        "tags": ["icon", "lucide", "mappin", "localizacao", "endereco", "gps"],
        "descricao": "Ícone MapPin (alfinete mapa) do Lucide. Para endereços, localização, contato.",
        "dica": "Use com texto de endereço à direita. Cor accent para destaque. size 24-32.",
        "elementos": [
            {"type": "icon", "iconName": "MapPin", "color": "#E94560", "size": 28, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Shield (escudo) segurança",
        "categoria": "icons",
        "tags": ["icon", "lucide", "shield", "escudo", "seguranca", "protecao"],
        "descricao": "Ícone Shield (escudo) do Lucide. Para selos de segurança, garantia, proteção, confiança.",
        "dica": "Use com texto 'Garantia' ou 'Seguro'. Cor verde (#22C55E) para confiança. size 32-48.",
        "elementos": [
            {"type": "icon", "iconName": "Shield", "color": "#22C55E", "size": 36, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Award (troféu) conquista",
        "categoria": "icons",
        "tags": ["icon", "lucide", "award", "trofeu", "premio", "conquista", "selo"],
        "descricao": "Ícone Award (troféu/selo) do Lucide. Para premiações, certificações, selos de qualidade, resultados.",
        "dica": "Use dourado (#C9A84C) com strokeWidth 2. size 48-64 para destaque em hero.",
        "elementos": [
            {"type": "icon", "iconName": "Award", "color": "#C9A84C", "size": 48, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Globe (globo) internacional",
        "categoria": "icons",
        "tags": ["icon", "lucide", "globe", "globo", "internet", "mundo", "internacional"],
        "descricao": "Ícone Globe (globo) do Lucide. Para presença internacional, web, conectividade, tecnologia.",
        "dica": "Use em hero tech ou banner de serviço global. Cor accent (#3B82F6). size 40-56.",
        "elementos": [
            {"type": "icon", "iconName": "Globe", "color": "#3B82F6", "size": 48, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Phone (telefone) contato",
        "categoria": "icons",
        "tags": ["icon", "lucide", "phone", "telefone", "contato", "whatsapp"],
        "descricao": "Ícone Phone (telefone) do Lucide. Para CTAs de ligar, WhatsApp, contato, suporte.",
        "dica": "Cor verde (#25D366) para WhatsApp. size 24-32 para botão de contato.",
        "elementos": [
            {"type": "icon", "iconName": "Phone", "color": "#25D366", "size": 28, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Play (play) vídeo",
        "categoria": "icons",
        "tags": ["icon", "lucide", "play", "video", "midia", "player"],
        "descricao": "Ícone Play (triângulo play) do Lucide. Para CTAs de vídeo, player, mídia, depoimento em vídeo.",
        "dica": "Use sobreposto a uma imagem circular com overlay escuro. Cor branca, size 40-64.",
        "elementos": [
            {"type": "icon", "iconName": "Play", "color": "#FFFFFF", "size": 48, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone User (usuário) avatar",
        "categoria": "icons",
        "tags": ["icon", "lucide", "user", "usuario", "avatar", "pessoa", "perfil"],
        "descricao": "Ícone User (silhueta pessoa) do Lucide. Para depoimentos, perfil, login, equipe.",
        "dica": "Use em cards de depoimento: avatar circular à esquerda + nome + cargo. size 40-48.",
        "elementos": [
            {"type": "icon", "iconName": "User", "color": "#94A3B8", "size": 40, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Bell (sino) notificação",
        "categoria": "icons",
        "tags": ["icon", "lucide", "bell", "sino", "notificacao", "alerta"],
        "descricao": "Ícone Bell (sino) do Lucide. Para notificações, alertas, push, novidades, lembretes.",
        "dica": "Use com badge vermelha de notificação sobreposta. Cor accent para destaque.",
        "elementos": [
            {"type": "icon", "iconName": "Bell", "color": "#F59E0B", "size": 36, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Search (busca) lupa",
        "categoria": "icons",
        "tags": ["icon", "lucide", "search", "busca", "lupa", "pesquisa"],
        "descricao": "Ícone Search (lupa) do Lucide. Para busca, pesquisa, explorar, encontrar.",
        "dica": "Use em inputs de busca à esquerda. Cor muted (#94A3B8). size 20-24.",
        "elementos": [
            {"type": "icon", "iconName": "Search", "color": "#94A3B8", "size": 24, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Camera (câmera) foto",
        "categoria": "icons",
        "tags": ["icon", "lucide", "camera", "cam", "foto", "fotografia"],
        "descricao": "Ícone Camera (câmera) do Lucide. Para galeria, fotografia, upload de imagem, portfólio.",
        "dica": "Use em CTAs de galeria ou sobreposto a imagens. Cor branca com strokeWidth 2.",
        "elementos": [
            {"type": "icon", "iconName": "Camera", "color": "#FFFFFF", "size": 40, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone Target (alvo) precisão",
        "categoria": "icons",
        "tags": ["icon", "lucide", "target", "alvo", "precisao", "objetivo", "meta"],
        "descricao": "Ícone Target (alvo) do Lucide. Para metas, objetivos, precisão, marketing direcionado.",
        "dica": "Use em cards de serviço. Cor accent. size 32-40. Funciona bem com texto 'Foco em resultados'.",
        "elementos": [
            {"type": "icon", "iconName": "Target", "color": "#3B82F6", "size": 36, "strokeWidth": 2}
        ]
    },
    {
        "nome": "Ícone TrendingUp (crescimento) gráfico",
        "categoria": "icons",
        "tags": ["icon", "lucide", "trending", "crescimento", "grafico", "up", "resultado"],
        "descricao": "Ícone TrendingUp (linha crescendo) do Lucide. Para resultados, crescimento, métricas, analytics.",
        "dica": "Use em cards de métrica: número grande + label + ícone no canto. Cor verde para positivo.",
        "elementos": [
            {"type": "icon", "iconName": "TrendingUp", "color": "#22C55E", "size": 32, "strokeWidth": 2}
        ]
    },
    # ── BEZIERS / PATHS ──
    {
        "nome": "Curva bezier decorativa (3 vértices)",
        "categoria": "paths",
        "tags": ["path", "bezier", "curve", "curva", "decorative", "swoosh"],
        "descricao": "Path bezier com 3 vértices (2 mirror + extremidades straight). Aberto (closePath:false). Para linhas decorativas, dividers, arcos.",
        "dica": "Use strokeWidth 2-4 com cor accent. O path é aberto — não preenche. Posicione como divider entre seções.",
        "elementos": [
            {
                "type": "path", "fillColor": "transparent", "strokeColor": "#3B82F6", "strokeWidth": 3,
                "vertices": [{"x": 30, "y": 80, "type": "straight"}, {"x": 120, "y": 20, "type": "mirrored", "handleIn": {"x": 70, "y": 60}, "handleOut": {"x": 170, "y": -20}}, {"x": 210, "y": 80, "type": "mirrored", "handleIn": {"x": 180, "y": 40}, "handleOut": {"x": 240, "y": 120}}]
            }
        ]
    },
    {
        "nome": "Arco bezier fechado (ondulação)",
        "categoria": "paths",
        "tags": ["path", "bezier", "arc", "arco", "wave", "onda"],
        "descricao": "Path bezier fechado com 4 vértices formando uma ondulação/flexão. Útil como forma orgânica decorativa.",
        "dica": "Preencha com gradiente sutil. Use como background shape orgânico substituindo rect.",
        "elementos": [
            {
                "type": "path", "fillColor": "linear-gradient(180deg, rgba(59,130,246,0.15), transparent)", "strokeColor": "transparent", "strokeWidth": 0,
                "vertices": [{"x": 0, "y": 60, "type": "mirrored", "handleOut": {"x": 40, "y": 0}}, {"x": 120, "y": 20, "type": "mirrored", "handleIn": {"x": 80, "y": 40}, "handleOut": {"x": 160, "y": 0}}, {"x": 240, "y": 60, "type": "mirrored", "handleIn": {"x": 200, "y": 40}, "handleOut": {"x": 260, "y": 80}}, {"x": 0, "y": 120, "type": "straight"}]
            }
        ]
    },
    # ── BADGES (expandidas) ──
    {
        "nome": "Badge Outline Premium (borda dourada)",
        "categoria": "badges",
        "tags": ["badge", "outline", "borda", "gold", "dourado", "premium"],
        "descricao": "Badge com borda dourada e texto escuro. Ideal para selos 'Premium', 'VIP', 'Exclusivo'.",
        "dica": "Use borderRadius:50 (pill). backgroundColor transparente com border dourada. Texto centralizado com letterSpacing 2.",
        "elementos": [
            {"type": "shape", "shapeType": "rect", "x": 0, "y": 0, "backgroundColor": "transparent", "borderRadius": 50, "borderWidth": 1.5, "borderColor": "#C9A84C", "borderStyle": "solid"},
            {"type": "text", "content": "PREMIUM", "fontFamily": "Inter", "fontSize": 11, "fontWeight": 800, "color": "#C9A84C", "letterSpacing": 2, "textAlign": "center"}
        ]
    },
    {
        "nome": "Badge Gradient Status (AO VIVO)",
        "categoria": "badges",
        "tags": ["badge", "gradient", "status", "ao vivo", "live", "pill"],
        "descricao": "Badge pill gradiente vermelho com dot circular branco. Ideal para status 'AO VIVO', 'LIVE', 'AGORA'.",
        "dica": "Dois shapes: pill bg (verde ou vermelho) + dot branco + texto. letterSpacing alto para impacto.",
        "elementos": [
            {"type": "shape", "shapeType": "rect", "backgroundColor": "linear-gradient(135deg, #E53935, #C62828)", "borderRadius": 20},
            {"type": "shape", "shapeType": "circle", "x": 10, "y": 10, "width": 8, "height": 8, "backgroundColor": "#FFFFFF", "opacity": 0.9, "borderRadius": 999},
            {"type": "text", "content": "AO VIVO", "fontFamily": "Inter", "fontSize": 14, "fontWeight": 800, "color": "#FFFFFF", "letterSpacing": 1.5, "textAlign": "center"}
        ]
    },
    {
        "nome": "Badge Pill Sólida (Promoção)",
        "categoria": "badges",
        "tags": ["badge", "pill", "solid", "promocao", "tag", "venda"],
        "descricao": "Badge pill sólida com cor sólida vibrante (amarelo/laranja). Para tags de desconto, oferta, promoção.",
        "dica": "Cor amarelo (#F59E0B) ou vermelho (#E53935). borderRadius 50. Posicione no canto superior direito do card.",
        "elementos": [
            {"type": "shape", "shapeType": "rect", "backgroundColor": "#F59E0B", "borderRadius": 50, "borderWidth": 0},
            {"type": "text", "content": "-30%", "fontFamily": "Inter", "fontSize": 20, "fontWeight": 800, "color": "#FFFFFF", "textAlign": "center"}
        ]
    },
    {
        "nome": "Badge Número (contador)",
        "categoria": "badges",
        "tags": ["badge", "contador", "numero", "circle", "notificacao"],
        "descricao": "Badge circular com número. Ideal para contadores de notificação, steps numerados, indicadores.",
        "dica": "shapeType:circle com width===height (ex 36x36). fontSize 16, fontWeight 700. Cor accent com texto branco.",
        "elementos": [
            {"type": "shape", "shapeType": "circle", "backgroundColor": "#E94560", "borderRadius": 999, "borderWidth": 0},
            {"type": "text", "content": "1", "fontFamily": "Inter", "fontSize": 16, "fontWeight": 700, "color": "#FFFFFF", "textAlign": "center"}
        ]
    },
    {
        "nome": "Badge Icon + Texto (Híbrida)",
        "categoria": "badges",
        "tags": ["badge", "icon", "hibrido", "hybrid", "tag"],
        "descricao": "Badge que combina ícone Lucide + texto. Para tags de categoria com identificação visual.",
        "dica": "Ícone à esquerda (size 16-20), texto à direita. Fundo pill com bg semitransparente. letterSpacing 1.5.",
        "elementos": [
            {"type": "shape", "shapeType": "rect", "backgroundColor": "rgba(54,217,255,0.15)", "borderRadius": 20, "borderWidth": 1, "borderColor": "rgba(54,217,255,0.3)", "borderStyle": "solid"},
            {"type": "icon", "iconName": "Zap", "x": 14, "y": 10, "width": 20, "height": 20, "color": "#36D9FF", "size": 16, "strokeWidth": 2},
            {"type": "text", "content": "TECH", "fontFamily": "Inter", "fontSize": 11, "fontWeight": 800, "color": "#36D9FF", "letterSpacing": 1.5, "textAlign": "center"}
        ]
    },
    {
        "nome": "Badge Gradient Glass (Premium Translúcida)",
        "categoria": "badges",
        "tags": ["badge", "glass", "translucido", "premium", "pill", "gradient"],
        "descricao": "Badge pill com gradiente + backdropFilter glass. Efeito premium translúcido para criativos modernos.",
        "dica": "backdropFilter com blur 8. Fundo gradiente sutil. Borda 1px rgba branco. Texto centralizado com tracking alto.",
        "elementos": [
            {"type": "shape", "shapeType": "rect", "backgroundColor": "linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.06))", "backdropFilter": {"blur": 8}, "borderRadius": 50, "borderWidth": 1, "borderColor": "rgba(255,255,255,0.2)", "borderStyle": "solid"},
            {"type": "text", "content": "EXCLUSIVO", "fontFamily": "Inter", "fontSize": 12, "fontWeight": 800, "color": "#FFFFFF", "letterSpacing": 2.5, "textAlign": "center"}
        ]
    },
    {
        "nome": "Badge Icon Premium (Award)",
        "categoria": "badges",
        "tags": ["badge", "icon", "premium", "award", "pill"],
        "descricao": "Badge pill com ícone Award + texto 'PREMIUM'. Fundo gradiente dourado para selo de excelência.",
        "dica": "Icon size 16, strokeWidth 2.5. Cor do ícone igual ao texto (#1B1B2F). letterSpacing 2 para impacto.",
        "elementos": [
            {"type": "shape", "shapeType": "rect", "backgroundColor": "linear-gradient(90deg, #E8D4A0, #C5A55A)", "borderRadius": 50, "borderWidth": 0},
            {"type": "icon", "iconName": "Award", "color": "#1B1B2F", "size": 16, "strokeWidth": 2.5},
            {"type": "text", "content": "PREMIUM", "fontFamily": "Inter", "fontSize": 12, "fontWeight": 800, "color": "#1B1B2F", "letterSpacing": 2, "textAlign": "center"}
        ]
    },
    {
        "nome": "Badge Icon Check (Aprovado/Verificado)",
        "categoria": "badges",
        "tags": ["badge", "icon", "check", "verified", "pill", "green"],
        "descricao": "Badge pill verde com ícone Check + texto 'APROVADO'. Para selos de verificação, aprovação, garantia.",
        "dica": "Fundo verde (#059669) com texto branco. Check size 16. Ideal para 'VERIFICADO', 'APROVADO', 'GARANTIA'.",
        "elementos": [
            {"type": "shape", "shapeType": "rect", "backgroundColor": "#059669", "borderRadius": 50, "borderWidth": 0},
            {"type": "icon", "iconName": "Check", "color": "#FFFFFF", "size": 16, "strokeWidth": 3},
            {"type": "text", "content": "APROVADO", "fontFamily": "Inter", "fontSize": 12, "fontWeight": 800, "color": "#FFFFFF", "letterSpacing": 1.5, "textAlign": "center"}
        ]
    },
    {
        "nome": "Badge Icon Zap (Tech/Rápido)",
        "categoria": "badges",
        "tags": ["badge", "icon", "zap", "tech", "pill", "cyan"],
        "descricao": "Badge pill cyan com ícone Zap + texto. Visual tech moderno para tags de velocidade, desempenho, digital.",
        "dica": "Fundo cyan (#36D9FF) com texto escuro (#031019). Zap size 16, strokeWidth 2.5. Ideal para 'DIGITAL', 'RÁPIDO', 'TECH'.",
        "elementos": [
            {"type": "shape", "shapeType": "rect", "backgroundColor": "#36D9FF", "borderRadius": 50, "borderWidth": 0},
            {"type": "icon", "iconName": "Zap", "color": "#031019", "size": 16, "strokeWidth": 2.5},
            {"type": "text", "content": "TECH", "fontFamily": "Inter", "fontSize": 12, "fontWeight": 800, "color": "#031019", "letterSpacing": 1.5, "textAlign": "center"}
        ]
    },
]

CATEGORIAS = {
    "backgrounds": "Fundos: gradientes, sólidos, texturas, overlays",
    "headlines": "Títulos principais: serifados, sans-serif, display, duas linhas",
    "subtitles": "Subtítulos e corpo de texto: descrições, eyebrows, kickers",
    "ctas": "Botões/CTAs: solid, outline, ghost, premium, pill",
    "cards": "Cards: glassmorphism, semi-transparentes, métricas",
    "glows": "Glows e Rings: blur, blend mode, círculos decorativos",
    "badges": "Badges e Pills: tags, selos, indicadores",
    "shadows": "Sombras: glow colorido, double, faint, neon",
    "glassmorphism": "Glassmorphism: backdropFilter, blur, transparência",
    "icons": "Ícones Lucide: Zap, Heart, Star, Check, Play, User, Globe, Bell, MapPin, setas, etc",
    "images": "Imagens: full-bleed, clip-path, overlay, filtros",
    "accents": "Accents e Dividers: linhas, barras, ornamentos",
    "paths": "Paths: bezier, arcos, formas customizadas",
    "groups": "Grupos: composite elements, logo, métricas, nav",
    "layouts": "Layouts completos: hero, banner, story, split",
}

CATEGORIAS_SINONIMOS = {
    "background": "backgrounds",
    "bg": "backgrounds",
    "heading": "headlines",
    "title": "headlines",
    "subtitle": "subtitles",
    "body": "subtitles",
    "button": "ctas",
    "cta": "ctas",
    "pill": "badges",
    "badge": "badges",
    "tag": "badges",
    "selo": "badges",
    "stamp": "badges",
    "glow": "glows",
    "ring": "glows",
    "shadow": "shadows",
    "glass": "glassmorphism",
    "blur": "glassmorphism",
    "image": "images",
    "img": "images",
    "icon": "icons",
    "icons": "icons",
    "lucide": "icons",
    "divider": "accents",
    "accent": "accents",
    "ornament": "accents",
    "path": "paths",
    "swoosh": "paths",
    "bezier": "paths",
    "group": "groups",
    "layout": "layouts",
    "complex": "layouts",
    "hero": "layouts",
    "banner": "layouts",
    "story": "layouts",
}


def get_components(categoria: str = "", limite: int = 5) -> dict:
    if not categoria:
        return {"components": COMPONENT_LIBRARY[:limite], "total": len(COMPONENT_LIBRARY)}

    cat_key = CATEGORIAS_SINONIMOS.get(categoria.lower().strip(), categoria.lower().strip())

    filtrados = [c for c in COMPONENT_LIBRARY if c["categoria"] == cat_key]

    return {
        "components": filtrados[:limite],
        "total": len(filtrados),
        "categoria": cat_key,
        "descricao": CATEGORIAS.get(cat_key, ""),
        "categorias_disponiveis": list(CATEGORIAS.keys()),
    }
