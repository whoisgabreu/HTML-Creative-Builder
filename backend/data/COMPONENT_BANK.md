# COMPONENT BANK — HTML Creative Builder

Banco completo de componentes de design extraídos de templates reais de alta conversão.

Total: 60 componentes em 14 categorias.

Use query_rag("componentes [categoria]") para buscar.

---

## backgrounds

_Fundos: gradientes, sólidos, texturas, overlays_

### Gradiente 3-stop diagonal (Farmácia)

**Tags:** gradient, diagonal, 3-stop

**Descrição:** Gradiente linear 135 graus com 3 stops: azul escuro → azul médio → vermelho. Ideal para banners promocionais de saúde/farmácia.

**Dica:** Use com texto branco e glassmorphism card sobreposto. Paleta: azul + vermelho.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(135deg,#0A2C63 0%,#114C99 45%,#D7193F 100%)",
  "borderRadius": 0,
  "borderWidth": 0
}
```

### Gradiente overlay 4-stop (Hero Tech)

**Tags:** gradient, overlay, 4-stop, ltr

**Descrição:** Overlay gradiente left-to-right com 4 stops: sólido → semi-transparente → fade. Usado sobre imagem de fundo para garantir legibilidade.

**Dica:** Posicione sobre uma IMAGE full-bleed. A parte sólida (0%) fica sobre o texto, a transparente (100%) revela a imagem.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(90deg, #050A16 0%, rgba(5,10,22,0.98) 31%, rgba(5,10,22,0.72) 52%, rgba(5,10,22,0.18) 100%)",
  "borderRadius": 0,
  "borderWidth": 0
}
```

### Gradiente pastel suave (Marketing)

**Tags:** gradient, pastel, soft, 180deg

**Descrição:** Gradiente vertical 180 graus em tons pastel: off-white → rosa claro → lilás. Ideal para moda, beleza, marketing feminino.

**Dica:** Combine com fonte escura (#1A1A2E) e CTA rosa (#DB2777). Funciona bem para Stories Instagram.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(180deg, #FFF7ED 0%, #FFE4E6 50%, #FCE7F3 100%)",
  "borderRadius": 0,
  "borderWidth": 0
}
```

### Gradiente radial grain (Hamburgueria)

**Tags:** radial, grain, texture, dark

**Descrição:** Fundo escuro #17100C com overlay de radial-gradiente simulando granulação. Efeito artesanal premium.

**Dica:** Use em criativos de comida/bebida com tons dourados e iluminação quente.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "#17100C",
  "borderRadius": 0,
  "borderWidth": 0
}
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "radial-gradient(circle at 2px 2px, rgba(255,234,193,0.12) 1px, transparent 1.5px)",
  "opacity": 0.2,
  "blendMode": "screen",
  "borderRadius": 0,
  "borderWidth": 0
}
```

### Gradiente escuro 3-stop premium (Friedland Law)

**Tags:** gradient, dark, premium, 150deg

**Descrição:** Gradiente 150 graus em tons escuros: quase preto → vinho escuro → azul noturno. Base para criativos de advocacia, finanças, luxo.

**Dica:** Combine com acentos dourados (#C5A55A) e tipografia serifada ou Inter bold.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(150deg, #12121C 0%, #1B1B2F 55%, #23233D 100%)",
  "borderRadius": 0,
  "borderWidth": 0
}
```

## headlines

_Títulos principais: serifados, sans-serif, display, duas linhas_

### Título Serifado Dourado (Luxo)

**Tags:** serif, gold, elegant, large

**Descrição:** Fonte Playfair Display 80px, peso 700, cor dourada #C9A84C, letter-spacing 8px. Transmite luxo e exclusividade.

**Dica:** Centralizar em canvas com subtítulo Inter 300 abaixo. Paleta: fundo escuro + ouro.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "LUXO",
  "fontFamily": "Playfair Display",
  "fontSize": 80,
  "fontWeight": 700,
  "color": "#C9A84C",
  "textAlign": "center",
  "letterSpacing": 8,
  "lineHeight": 1.1
}
```

### Título Tech Negativo (Hero Tech)

**Tags:** sans-serif, negative-tracking, bold, large

**Descrição:** Fonte Inter 66px, peso 800, cor branca, letter-spacing -3.1px, line-height 1.04. Visual moderno e denso.

**Dica:** Duas linhas: primeira branca, segunda em cyan (#36D9FF) para contraste. Use em hero sections.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "Tecnologia que",
  "fontFamily": "Inter",
  "fontSize": 66,
  "fontWeight": 800,
  "color": "#F5FBFF",
  "textAlign": "left",
  "letterSpacing": -3.1,
  "lineHeight": 1.04
}
```

### Título Esportivo Duas Linhas (Hero Bet)

**Tags:** two-tone, sports, bold, large

**Descrição:** Duas linhas com cores contrastantes: 'Seu palpite' em azul escuro, 'vira dinheiro' em azul primary. Ambas Inter 76px 900.

**Dica:** A segunda linha em cor de destaque (CTA color). Ótimo para betting, finanças, promoções.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "Seu palpite",
  "fontFamily": "Inter",
  "fontSize": 76,
  "fontWeight": 900,
  "color": "#021A48",
  "textAlign": "left",
  "letterSpacing": -2.5,
  "lineHeight": 1.0
}
{
  "type": "text",
  "content": "vira dinheiro.",
  "fontFamily": "Inter",
  "fontSize": 76,
  "fontWeight": 900,
  "color": "#0A4AAD",
  "textAlign": "left",
  "letterSpacing": -2.5,
  "lineHeight": 1.0
}
```

### Título Stacked Anton (Hamburgueria)

**Tags:** display, stacked, bold, warm

**Descrição:** Fonte Anton 74px em linhas empilhadas. Tom quente e impacto visual. Ideal para comidas, bebidas, eventos.

**Dica:** Use letter-spacing 2px e cor contrastante com o fundo. Combine com badge circular e path dourado.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "BURGER",
  "fontFamily": "Anton",
  "fontSize": 74,
  "fontWeight": 400,
  "color": "#FFECD2",
  "textAlign": "left",
  "letterSpacing": 2,
  "lineHeight": 1.0
}
{
  "type": "text",
  "content": "ARTESANAL",
  "fontFamily": "Anton",
  "fontSize": 74,
  "fontWeight": 400,
  "color": "#D6A54A",
  "textAlign": "left",
  "letterSpacing": 2,
  "lineHeight": 1.0
}
```

### Título Advocacia Serifado (Friedland Law)

**Tags:** serif, law, premium, gold

**Descrição:** Título em duas linhas: 'INJURED IN AN' (Inter 22px 800 tracking 4px, dourado) + 'ACCIDENT?' (Playfair Display 62px 700, branco). Hierarquia visual advocacia.

**Dica:** Eyebrow all-caps tracking alto + título serifado grande. Padrão para escritórios de advocacia premium.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "INJURED IN AN",
  "fontFamily": "Inter",
  "fontSize": 22,
  "fontWeight": 800,
  "color": "#E8D4A0",
  "textAlign": "left",
  "letterSpacing": 4,
  "lineHeight": 1.2
}
{
  "type": "text",
  "content": "ACCIDENT?",
  "fontFamily": "Playfair Display",
  "fontSize": 62,
  "fontWeight": 700,
  "color": "#FFFFFF",
  "textAlign": "left",
  "letterSpacing": 0,
  "lineHeight": 1.1
}
```

## subtitles

_Subtítulos e corpo de texto: descrições, eyebrows, kickers_

### Subtítulo Lightweight (Luxo)

**Tags:** light, letter-spacing, elegant

**Descrição:** Inter 24px 300, cor #F8FAFC, letter-spacing 4px. Transmite leveza e sofisticação.

**Dica:** Use abaixo de título serifado grande. Espaçamento generoso entre letras.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "Coleção Exclusiva",
  "fontFamily": "Inter",
  "fontSize": 24,
  "fontWeight": 300,
  "color": "#F8FAFC",
  "textAlign": "center",
  "letterSpacing": 4,
  "lineHeight": 1.4
}
```

### Body Text Muted (Hero Tech)

**Tags:** body, muted, description

**Descrição:** Inter 18px 400, cor #C6D5E6, line-height 1.55. Texto de descrição legível sobre fundo escuro.

**Dica:** Mantenha largura máxima de ~520px para legibilidade. Opacity 0.82 para hierarquia visual.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "Descrição do produto ou serviço em até três linhas para manter a legibilidade e o impacto visual.",
  "fontFamily": "Inter",
  "fontSize": 18,
  "fontWeight": 400,
  "color": "#C6D5E6",
  "textAlign": "left",
  "lineHeight": 1.55,
  "letterSpacing": 0
}
```

### Eyebrow/Kicker All-Caps (Hero Tech)

**Tags:** eyebrow, kicker, all-caps, tech

**Descrição:** Inter 12px 800, cor cyan #70E7FF, letter-spacing 1.5px. Eyebrow/kicker acima do título principal.

**Dica:** Acompanhe com um dot indicator (shape ellipse 10x10) antes do texto para um visual mais refinado.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "EYEBROW KICKER TEXT",
  "fontFamily": "Inter",
  "fontSize": 12,
  "fontWeight": 800,
  "color": "#70E7FF",
  "textAlign": "left",
  "letterSpacing": 1.5,
  "lineHeight": 1.2
}
```

### Subtítulo Esportivo (Hero Bet)

**Tags:** description, sports, muted

**Descrição:** Inter 16px 400, cor slate escuro #475569, line-height 1.6. Subtítulo descritivo para hero sections.

**Dica:** Posicione entre o título e os CTAs. Use opacity 0.85 se quiser tom ainda mais suave.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "Descrição secundária que explica o valor da oferta em poucas linhas.",
  "fontFamily": "Inter",
  "fontSize": 16,
  "fontWeight": 400,
  "color": "#475569",
  "textAlign": "left",
  "lineHeight": 1.6,
  "letterSpacing": 0
}
```

## ctas

_Botões/CTAs: solid, outline, ghost, premium, pill_

### CTA Gradient Pill + Glow (Marketing)

**Tags:** gradient, pill, glow, premium

**Descrição:** Botão premium com bg gradiente (#C9A84C→#DAA520), border-radius 50px, shadow dourada 24px. Estilo 'Descubra Agora'.

**Dica:** Use em criativos de luxo com fundo escuro. Texto escuro (#0F0F1A) para contraste máximo.

**JSON do elemento:**

```json
{
  "type": "button",
  "btnType": "premium",
  "content": "DESCUBRA AGORA",
  "fontFamily": "Inter",
  "fontSize": 18,
  "fontWeight": 600,
  "color": "#0F0F1A",
  "backgroundColor": "linear-gradient(135deg, #C9A84C, #DAA520)",
  "borderRadius": 50,
  "borderWidth": 0,
  "textAlign": "center",
  "shadows": [
    {
      "color": "rgba(201,168,76,0.3)",
      "blur": 24,
      "offsetX": 0,
      "offsetY": 8
    }
  ]
}
```

### CTA Tech Squared + Arrow (Hero Tech)

**Tags:** tech, squared, arrow, glow

**Descrição:** Botão retangular com bg cyan #36D9FF, texto escuro, shadow glow ciano 26px e seta '→' no texto. Tracking moderno.

**Dica:** Acompanhe com outline button secundário ao lado. Ideal para hero sections de tecnologia.

**JSON do elemento:**

```json
{
  "type": "button",
  "btnType": "solid",
  "content": "COMEÇAR AGORA  →",
  "fontFamily": "Inter",
  "fontSize": 13,
  "fontWeight": 800,
  "color": "#031019",
  "backgroundColor": "#36D9FF",
  "borderRadius": 8,
  "borderWidth": 0,
  "textAlign": "center",
  "shadows": [
    {
      "color": "rgba(54,217,255,0.42)",
      "blur": 26,
      "offsetX": 0,
      "offsetY": 9
    }
  ]
}
```

### CTA Ghost Outline (Hero Tech Secundário)

**Tags:** outline, ghost, transparent

**Descrição:** Botão outline com bg semi-transparente, borda 1px cyan 52% opacity, texto claro. Efeito ghost/premium.

**Dica:** Use como CTA secundário ao lado do primário. Fundo escuro necessário para contraste da borda.

**JSON do elemento:**

```json
{
  "type": "button",
  "btnType": "outline",
  "content": "VER A PLATAFORMA",
  "fontFamily": "Inter",
  "fontSize": 13,
  "fontWeight": 800,
  "color": "#E8F7FF",
  "backgroundColor": "rgba(8,22,38,0.54)",
  "borderRadius": 8,
  "borderWidth": 1,
  "borderColor": "rgba(112,231,255,0.52)",
  "borderStyle": "solid",
  "textAlign": "center"
}
```

### CTA Outline Ghost Branco (Imobiliária)

**Tags:** outline, white, ghost, clean

**Descrição:** Botão ghost com borda branca 2px, bg transparente, texto branco. Simples e elegante para sobreposição de imagens.

**Dica:** Use sobre imagens escuras ou com overlay gradiente. border-radius 12 para um visual mais suave.

**JSON do elemento:**

```json
{
  "type": "button",
  "btnType": "ghost",
  "content": "SAIBA MAIS",
  "fontFamily": "Inter",
  "fontSize": 16,
  "fontWeight": 700,
  "color": "#FFFFFF",
  "backgroundColor": "transparent",
  "borderRadius": 12,
  "borderWidth": 2,
  "borderColor": "rgba(255,255,255,0.85)",
  "borderStyle": "solid",
  "textAlign": "center"
}
```

### CTA Red Pill (Farmácia)

**Tags:** pill, red, health, urgent

**Descrição:** Botão gradiente vermelho pill com letter-spacing 2px. Tom de urgência para saúde/farmácia.

**Dica:** bg gradiente (primary→accent) e border-radius 50. Texto branco bold. Ideal para 'AGENDE AGORA'.

**JSON do elemento:**

```json
{
  "type": "button",
  "btnType": "premium",
  "content": "AGENDE AGORA",
  "fontFamily": "Inter",
  "fontSize": 16,
  "fontWeight": 800,
  "color": "#FFFFFF",
  "backgroundColor": "linear-gradient(135deg, #C8102E, #E63946)",
  "borderRadius": 50,
  "borderWidth": 0,
  "textAlign": "center",
  "letterSpacing": 2,
  "shadows": [
    {
      "color": "rgba(200,16,46,0.35)",
      "blur": 20,
      "offsetX": 0,
      "offsetY": 8
    }
  ]
}
```

## cards

_Cards: glassmorphism, semi-transparentes, métricas_

### Glassmorphism Card Completo (Farmácia)

**Tags:** glassmorphism, blur, backdrop

**Descrição:** Card glass completo com rgba(255,255,255,0.08), backdropFilter blur 16, borda rgba branca 18%, border-radius 30, shadow 40px. Referência de glassmorphism.

**Dica:** Use padding 40, children alinhados à esquerda. Funciona sobre qualquer fundo escuro ou gradiente.

**JSON do elemento:**

```json
{
  "type": "container",
  "backgroundColor": "rgba(255,255,255,0.08)",
  "borderRadius": 30,
  "borderWidth": 1,
  "borderColor": "rgba(255,255,255,0.18)",
  "borderStyle": "solid",
  "padding": 40,
  "backdropFilter": {
    "blur": 16
  },
  "overflowHidden": true,
  "shadows": [
    {
      "color": "rgba(0,0,0,0.22)",
      "blur": 40,
      "offsetX": 0,
      "offsetY": 18
    }
  ]
}
```

### Card Semi-Transparente Rotacionado (Hero Bet)

**Tags:** rotated, dark, semi-transparent

**Descrição:** Card escuro semi-transparente rgba(0,0,0,0.45) com rotação -2deg, borda sutil. Efeito dinâmico para estatísticas ou match cards.

**Dica:** Rotações pequenas (-3 a 3deg) dão dinamismo sem quebrar o layout. Combine com texto branco.

**JSON do elemento:**

```json
{
  "type": "container",
  "backgroundColor": "rgba(2,26,72,0.55)",
  "borderRadius": 16,
  "borderWidth": 1,
  "borderColor": "rgba(255,255,255,0.10)",
  "borderStyle": "solid",
  "rotation": -2,
  "overflowHidden": true,
  "padding": 24,
  "shadows": [
    {
      "color": "rgba(0,0,0,0.18)",
      "blur": 30,
      "offsetX": 0,
      "offsetY": 12
    }
  ]
}
```

### Card Glass Métricas (Hero Tech)

**Tags:** glass, metrics, stats, dark

**Descrição:** Container glass com bg rgba(8,22,38,0.54), backdrop blur 12, borda sutil. Ideal para métricas/estatísticas.

**Dica:** Use com 3 colunas de métricas dentro (cada uma com value + label). Funciona bem sobre fundo escuro com imagem.

**JSON do elemento:**

```json
{
  "type": "container",
  "backgroundColor": "rgba(8,22,38,0.54)",
  "borderRadius": 16,
  "borderWidth": 1,
  "borderColor": "rgba(112,231,255,0.12)",
  "borderStyle": "solid",
  "backdropFilter": {
    "blur": 12
  },
  "overflowHidden": true,
  "padding": 24
}
```

### Card Pseudo-Glass (Imobiliária)

**Tags:** glass, dark, overlay, stat

**Descrição:** Card escuro sem blur (fallback para navegadores que não suportam backdropFilter), com bg gradiente sutil e borda.

**Dica:** Use quando precisar de compatibilidade máxima. Simula glassmorphism com gradiente escuro + shadow.

**JSON do elemento:**

```json
{
  "type": "container",
  "backgroundColor": "linear-gradient(135deg, rgba(15,23,42,0.82), rgba(30,41,59,0.72))",
  "borderRadius": 20,
  "borderWidth": 1,
  "borderColor": "rgba(255,255,255,0.08)",
  "borderStyle": "solid",
  "overflowHidden": true,
  "padding": 32,
  "shadows": [
    {
      "color": "rgba(0,0,0,0.30)",
      "blur": 35,
      "offsetX": 0,
      "offsetY": 15
    }
  ]
}
```

## glows

_Glows e Rings: blur, blend mode, círculos decorativos_

### Glow Circular Blur (Farmácia)

**Tags:** glow, circle, blur, light

**Descrição:** Círculo branco com filter blur 40, opacity 22%, width/height 280px. Glow suave para destacar áreas.

**Dica:** Posicione atrás de elementos-chave (CTA, produto). Quanto maior o blur, mais suave o glow.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "#FFFFFF",
  "borderRadius": 999,
  "opacity": 0.22,
  "filter": {
    "blur": 40
  }
}
```

### Glow Elíptico Screen Mode (Hero Bet)

**Tags:** glow, ellipse, screen, blend

**Descrição:** Elipse azul com blendMode screen e blur 40. Cria aura luminosa atrás de elementos.

**Dica:** Use blendMode screen para glow realista. Posicione atrás de títulos ou CTAs.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "ellipse",
  "backgroundColor": "#0A4AAD",
  "opacity": 0.15,
  "blendMode": "screen",
  "filter": {
    "blur": 40
  }
}
```

### Rings Concêntricos (Friedland Law)

**Tags:** rings, concentric, border, gold

**Descrição:** Par de círculos concêntricos com borda dourada semi-transparente e rotação sutil. Efeito de auréola/prestígio.

**Dica:** Sobreponha dois círculos com borderWidth diferentes e opacity decrescente. Adicione rotation para dinamismo.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "transparent",
  "borderColor": "rgba(197,165,90,0.22)",
  "borderWidth": 2,
  "borderStyle": "solid",
  "borderRadius": 999,
  "rotation": 8
}
{
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "transparent",
  "borderColor": "rgba(197,165,90,0.14)",
  "borderWidth": 2,
  "borderStyle": "solid",
  "borderRadius": 999
}
```

### Círculo Decorativo Gigante (Luxo)

**Tags:** circle, decorative, large, gold

**Descrição:** Círculo dourado #C9A84C 600x600 com opacity 8%, borda dourada 20% opacity. Cria moldura ornamental.

**Dica:** Centralize (x=240, y=240 em canvas 1080x1080) para criar auréola ao redor do produto. Opacidade muito baixa (0.08).

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "#C9A84C",
  "opacity": 0.08,
  "borderRadius": 999,
  "borderColor": "rgba(201,168,76,0.2)",
  "borderWidth": 1,
  "borderStyle": "solid"
}
```

### Glow Gradiente Interno (Marketing)

**Tags:** glow, pink, gradient, large

**Descrição:** Círculo rosa #DB2777 900x900 com opacity 6%. Glow sutil e elegante para fundos claros.

**Dica:** Posicione descentralizado para criar assimetria interessante. Ideal para moda e beleza com fundo pastel.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "#DB2777",
  "opacity": 0.06,
  "borderRadius": 999,
  "borderWidth": 0
}
```

## badges

_Badges e Pills: tags, selos, indicadores_

### Badge Pill + Dot + Texto (Hero Bet)

**Tags:** pill, live, dot, composite

**Descrição:** Pill redonda #E53935 com dot branco + texto 'AO VIVO'. Composite de shape + text.

**Dica:** Use para indicar 'AO VIVO', 'LIMITADA', 'LANÇAMENTO'. Efeito de urgência/novidade.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "#E53935",
  "borderRadius": 20
}
{
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "#FFFFFF",
  "opacity": 0.9,
  "borderRadius": 999
}
{
  "type": "text",
  "content": "AO VIVO",
  "fontFamily": "Inter",
  "fontSize": 14,
  "fontWeight": 800,
  "color": "#FFFFFF",
  "letterSpacing": 1.5,
  "textAlign": "center"
}
```

### Badge Dourado Premium (Friedland Law)

**Tags:** pill, gold, premium, shadow

**Descrição:** Pill gradiente dourado #E8D4A0→#C5A55A com shadow glow dourada. Ideal para 'FREE CONSULTATION', 'LIMITADA'.

**Dica:** Combine com texto no mesmo tom escuro (#1B1B2F). shadowColor dourada reforça o brilho.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(90deg, #E8D4A0, #C5A55A)",
  "borderRadius": 23,
  "shadows": [
    {
      "color": "rgba(197,165,90,0.55)",
      "blur": 26,
      "offsetX": 0,
      "offsetY": 8
    }
  ]
}
{
  "type": "text",
  "content": "FREE CONSULTATION",
  "fontFamily": "Inter",
  "fontSize": 14,
  "fontWeight": 700,
  "color": "#1B1B2F",
  "textAlign": "center",
  "letterSpacing": 2
}
```

### Badge Tag All-Caps (Marketing)

**Tags:** tag, all-caps, minimal

**Descrição:** Badge minimalista com delimitadores • antes e depois. Apenas texto com opacidade e letter-spacing.

**Dica:** Use como tag de categoria sem shape de fundo. Economiza elementos e fica elegante.

**JSON do elemento:**

```json
{
  "type": "text",
  "content": "• NOVA COLEÇÃO •",
  "fontFamily": "Inter",
  "fontSize": 14,
  "fontWeight": 600,
  "color": "#DB2777",
  "textAlign": "center",
  "letterSpacing": 3,
  "opacity": 0.8
}
```

### Badge Gradiente Tech (Imobiliária)

**Tags:** pill, gradient, dual, tech

**Descrição:** Pill com gradiente diagonal cyan→roxo #38BDF8→#A78BFA. Visual tech moderno para tags de destaque.

**Dica:** Largura ~320px, altura 40px para texto all-caps 12px. Use em cima de imagens com overlay escuro.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(135deg, #38BDF8, #A78BFA)",
  "borderRadius": 20
}
{
  "type": "text",
  "content": "IMÓVEIS SELECIONADOS",
  "fontFamily": "Inter",
  "fontSize": 12,
  "fontWeight": 700,
  "color": "#0B1220",
  "textAlign": "center",
  "letterSpacing": 2
}
```

### Seal Circular (Hamburgueria)

**Tags:** circle, seal, stamp, gold

**Descrição:** Selo circular composto: círculo dourado maior + círculo interno vazado com borda. Efeito de stamp/selo de qualidade.

**Dica:** Posicione no canto superior direito. Dois circles concêntricos: um sólido e um com border apenas.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "#D6A54A",
  "borderRadius": 999,
  "opacity": 0.9
}
{
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "transparent",
  "borderColor": "#FFECD2",
  "borderWidth": 2,
  "borderStyle": "solid",
  "borderRadius": 999,
  "opacity": 0.7
}
```

## shadows

_Sombras: glow colorido, double, faint, neon_

### Shadow Glow Colorida (Marketing)

**Tags:** glow, colored, premium

**Descrição:** Sombra colorida com 45% opacity, 24px blur. Ideal para botões premium e badges.

**Dica:** Use shadowColor = mesma cor do bg do elemento. blur alto (20-30) para glow suave.

**JSON do elemento:**

```json
{
  "shadows": [
    {
      "color": "rgba(201,168,76,0.45)",
      "blur": 24,
      "offsetX": 0,
      "offsetY": 8
    }
  ]
}
```

### Double Shadow Glass Card (Friedland Law)

**Tags:** double, glass, elevated

**Descrição:** Sombra dupla para efeito de elevação: uma shadow suave e outra mais intensa. Ideal para cards.

**Dica:** Use duas shadows: uma com blur baixo (10-15) e outra com blur alto (30-40). OffsetY = blur/2.

**JSON do elemento:**

```json
{
  "shadows": [
    {
      "color": "rgba(0,0,0,0.12)",
      "blur": 10,
      "offsetX": 0,
      "offsetY": 4
    },
    {
      "color": "rgba(0,0,0,0.18)",
      "blur": 30,
      "offsetX": 0,
      "offsetY": 14
    }
  ]
}
```

### Shadow Faint 10% (Hero Bet)

**Tags:** faint, subtle, light

**Descrição:** Sombra sutil 10% opacity, 14px blur. Para elementos que precisam de leve profundidade sem destaque.

**Dica:** Use em botões outline ou ghost. Opacidade baixa (0.08-0.12) e blur médio (12-18).

**JSON do elemento:**

```json
{
  "shadows": [
    {
      "color": "rgba(10,74,173,0.10)",
      "blur": 14,
      "offsetX": 0,
      "offsetY": 5
    }
  ]
}
```

### Shadow Tech Glow Ciano (Hero Tech)

**Tags:** glow, cyan, tech, neon

**Descrição:** Sombra glow ciano 38-42% opacity, 22-26px blur. Efeito neon tech para CTAs e elementos interativos.

**Dica:** A cor da shadow deve match com a cor do elemento. Quanto maior o blur, mais 'neon' o efeito.

**JSON do elemento:**

```json
{
  "shadows": [
    {
      "color": "rgba(54,217,255,0.38)",
      "blur": 22,
      "offsetX": 0,
      "offsetY": 7
    }
  ]
}
```

## glassmorphism

_Glassmorphism: backdropFilter, blur, transparência_

### Container Glass Completo (Farmácia)

**Tags:** blur, backdrop, glass, complete

**Descrição:** Container com backdropFilter blur 16, bg rgba branco 8%, borda rgba branco 18%, border-radius 30, shadow dupla. Referência máxima de glassmorphism.

**Dica:** bg SEMPRE rgba com alpha baixo (0.06-0.12). backdropFilter blur 12-20. borderColor rgba branco 12-20%. Funciona sobre fundos escuros ou gradientes.

**JSON do elemento:**

```json
{
  "type": "container",
  "backgroundColor": "rgba(255,255,255,0.08)",
  "backdropFilter": {
    "blur": 16
  },
  "borderRadius": 30,
  "borderWidth": 1,
  "borderColor": "rgba(255,255,255,0.18)",
  "borderStyle": "solid",
  "overflowHidden": true,
  "padding": 40,
  "shadows": [
    {
      "color": "rgba(0,0,0,0.12)",
      "blur": 10,
      "offsetX": 0,
      "offsetY": 4
    },
    {
      "color": "rgba(0,0,0,0.22)",
      "blur": 40,
      "offsetX": 0,
      "offsetY": 18
    }
  ]
}
```

### Glass Semi-Transparente (Hero Tech)

**Tags:** glass, semi-transparent, dark

**Descrição:** Container semi-transparente escuro com backdropFilter blur 12. Alternativa mais escura ao glass clássico.

**Dica:** Use rgba(8,22,38,0.54) para glass escuro. blur 12-16. Ideal para tech com fundo claro ou gradiente.

**JSON do elemento:**

```json
{
  "type": "container",
  "backgroundColor": "rgba(8,22,38,0.54)",
  "backdropFilter": {
    "blur": 12
  },
  "borderRadius": 16,
  "borderWidth": 1,
  "borderColor": "rgba(112,231,255,0.12)",
  "borderStyle": "solid",
  "overflowHidden": true,
  "padding": 24
}
```

### Glass Overlay Gradiente (Hero Bet)

**Tags:** glass, gradient, overlay, sports

**Descrição:** Overlay gradiente left-to-right sobre imagem de estádio. Combina glass + gradiente para transição suave.

**Dica:** Use linear-gradient com alpha nas pontas: 0% sólido, 100% transparente. Cria transição de texto→imagem.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(90deg, #0A4AAD 0%, rgba(7,55,127,0.78) 38%, rgba(2,26,72,0.52) 100%)"
}
```

## images

_Imagens: full-bleed, clip-path, overlay, filtros_

### Full-bleed BG com Filtro (Hero Tech)

**Tags:** full-bleed, filter, dark

**Descrição:** Imagem full-bleed que cobre todo o canvas, com filter brightness/contrast para escurecer e garantir legibilidade do texto.

**Dica:** Sempre adicione overlay gradiente sobre a imagem para legibilidade. filter: brightness(0.6) contrast(1.1) para escurecer.

**JSON do elemento:**

```json
{
  "type": "image",
  "objectFit": "cover",
  "objectPosition": "center",
  "filter": {
    "brightness": 60,
    "contrast": 110
  }
}
```

### Imagem com Clip-Path Circular (Luxo)

**Tags:** clip-path, circle, bezier, organic

**Descrição:** Imagem com path circular bezier (4 vertices com handles). Cria moldura orgânica para foto de produto.

**Dica:** Use vertices com handles mirror para curvas suaves. x/y centralizado no canvas. Ideal para joias, produtos premium.

**JSON do elemento:**

```json
{
  "type": "image",
  "objectFit": "cover",
  "borderRadius": 0,
  "vertices": [
    {
      "x": 200,
      "y": 0,
      "type": "mirrored",
      "handleOut": {
        "x": 310,
        "y": 0
      },
      "handleIn": {
        "x": 90,
        "y": 0
      }
    },
    {
      "x": 400,
      "y": 200,
      "type": "mirrored",
      "handleIn": {
        "x": 400,
        "y": 90
      },
      "handleOut": {
        "x": 400,
        "y": 310
      }
    },
    {
      "x": 200,
      "y": 400,
      "type": "mirrored",
      "handleIn": {
        "x": 310,
        "y": 400
      },
      "handleOut": {
        "x": 90,
        "y": 400
      }
    },
    {
      "x": 0,
      "y": 200,
      "type": "mirrored",
      "handleIn": {
        "x": 0,
        "y": 310
      },
      "handleOut": {
        "x": 0,
        "y": 90
      }
    }
  ]
}
```

### Imagem com Overlay Gradiente (Friedland Law)

**Tags:** overlay, gradient, split, law

**Descrição:** Imagem posicionada na metade direita do canvas com overlay gradiente na borda esquerda para blend suave com o fundo.

**Dica:** Use shape com 'blend_gradient' na borda entre fundo e imagem. x da imagem > 50% do canvas.

**JSON do elemento:**

```json
{
  "type": "image",
  "objectFit": "cover",
  "objectPosition": "center"
}
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(90deg, #12121C 0%, #17172480 45%, rgba(18,18,28,0) 100%)"
}
```

## accents

_Accents e Dividers: linhas, barras, ornamentos_

### Linha Vertical Fina (Hero Tech)

**Tags:** vertical, line, thin, separator

**Descrição:** Linha vertical fina 1px branca com opacidade 12%. Separador elegante entre seções.

**Dica:** Use em barras de navegação ou entre métricas. 1-2px width, opacity 0.10-0.15.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "rgba(255,255,255,0.12)",
  "borderRadius": 0,
  "borderWidth": 0
}
```

### Golden Divider Center (Gastronomia)

**Tags:** gold, horizontal, center

**Descrição:** Linha horizontal dourada #C9A84C 200x2px centralizada. Divisor elegante para seções.

**Dica:** Centralize entre título e subtítulo. opacity 0.6 para suavizar. width 100-200px.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "#C9A84C",
  "opacity": 0.6,
  "borderRadius": 0,
  "borderWidth": 0
}
```

### Gradiente Transparente Divider (Farmácia)

**Tags:** gradient, fade, horizontal

**Descrição:** Linha gradiente de transparente→branco→transparente. 400x1px. Efeito fade sutil.

**Dica:** Use entre seções de texto ou como separador de conteúdo no glass card.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)",
  "borderRadius": 0,
  "borderWidth": 0
}
```

### Barra Lateral Vertical (Friedland Law)

**Tags:** vertical, bar, gold, gradient

**Descrição:** Barra vertical 10px de largura, altura total do canvas, gradiente dourado vertical. Acostamento elegante.

**Dica:** Posicione x=0, y=0. Cria moldura lateral. Gradiente com 3 stops dourados de intensidade variada.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "linear-gradient(180deg, #E8D4A0, #C5A55A, #8A7239)",
  "borderRadius": 0,
  "borderWidth": 0
}
```

### Ornament Quadrado Rotacionado (Advocacia)

**Tags:** ornament, square, rotated, decorative

**Descrição:** Quadrado pequeno rotacionado 45deg com borda dourada. Ornamento decorativo para cantos.

**Dica:** Use como elemento decorativo em cantos do canvas. borderWidth 1-2, size 20-40px.

**JSON do elemento:**

```json
{
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "transparent",
  "borderColor": "rgba(197,165,90,0.5)",
  "borderWidth": 1.5,
  "borderStyle": "solid",
  "rotation": 45
}
```

## paths

_Paths: bezier, arcos, formas customizadas_

### Bezier Swoosh Duplo (Hamburgueria)

**Tags:** bezier, swoosh, gold, curved

**Descrição:** Duas curvas bezier aninhadas: uma com stroke 3px gold 70% opacity, outra com 1px 48% opacity. Efeito de assinatura ornamental.

**Dica:** Use vertices com handleOut/handleIn mirror para curvas suaves. Duas camadas com opacidade e espessura diferentes.

**JSON do elemento:**

```json
{
  "type": "path",
  "fillColor": "transparent",
  "strokeColor": "#D6A54A",
  "strokeWidth": 3,
  "opacity": 0.7,
  "vertices": [
    {
      "x": 24,
      "y": 368,
      "type": "mirrored",
      "handleOut": {
        "x": 90,
        "y": 125
      }
    },
    {
      "x": 494,
      "y": 43,
      "type": "mirrored",
      "handleIn": {
        "x": 294,
        "y": -38
      },
      "handleOut": {
        "x": 650,
        "y": 106
      }
    },
    {
      "x": 554,
      "y": 448,
      "type": "mirrored",
      "handleIn": {
        "x": 680,
        "y": 314
      }
    }
  ],
  "closePath": false
}
{
  "type": "path",
  "fillColor": "transparent",
  "strokeColor": "#D6A54A",
  "strokeWidth": 1,
  "opacity": 0.48,
  "vertices": [
    {
      "x": 18,
      "y": 285,
      "type": "mirrored",
      "handleOut": {
        "x": 73,
        "y": 94
      }
    },
    {
      "x": 364,
      "y": 49,
      "type": "mirrored",
      "handleIn": {
        "x": 238,
        "y": -17
      },
      "handleOut": {
        "x": 469,
        "y": 104
      }
    },
    {
      "x": 377,
      "y": 354,
      "type": "mirrored",
      "handleIn": {
        "x": 468,
        "y": 261
      }
    }
  ],
  "closePath": false
}
```

### Arco Orgânico Inferior (Hamburgueria)

**Tags:** arc, organic, wave, panel

**Descrição:** Path com arco orgânico na parte inferior, fillColor #B33A1B, stroke dourado. Cria painel de destaque com forma irregular.

**Dica:** Use como container visual para texto/CTA. O arco na parte superior da shape guia o olhar.

**JSON do elemento:**

```json
{
  "type": "path",
  "fillColor": "#B33A1B",
  "strokeColor": "#E1B85B",
  "strokeWidth": 2,
  "closePath": true,
  "vertices": [
    {
      "x": 0,
      "y": 668,
      "type": "corner"
    },
    {
      "x": 0,
      "y": 205,
      "type": "mirrored",
      "handleOut": {
        "x": 0,
        "y": 72
      }
    },
    {
      "x": 295,
      "y": 0,
      "type": "mirrored",
      "handleIn": {
        "x": 110,
        "y": 0
      },
      "handleOut": {
        "x": 480,
        "y": 0
      }
    },
    {
      "x": 590,
      "y": 205,
      "type": "mirrored",
      "handleIn": {
        "x": 590,
        "y": 72
      }
    },
    {
      "x": 590,
      "y": 668,
      "type": "corner"
    }
  ]
}
```

### Cruz Farmácia + (Farmácia)

**Tags:** cross, medical, iconic

**Descrição:** Forma de cruz farmácia construída com 4 vértices. Símbolo médico reconhecível instantaneamente.

**Dica:** Use fillColor vermelho #C8102E com opacity 0.12 como watermark. strokeWidth 2 para contorno.

**JSON do elemento:**

```json
{
  "type": "path",
  "fillColor": "#C8102E",
  "strokeColor": "#C8102E",
  "strokeWidth": 2,
  "closePath": true,
  "opacity": 0.12,
  "vertices": [
    {
      "x": 40,
      "y": 0,
      "type": "corner"
    },
    {
      "x": 80,
      "y": 0,
      "type": "corner"
    },
    {
      "x": 80,
      "y": 40,
      "type": "corner"
    },
    {
      "x": 120,
      "y": 40,
      "type": "corner"
    },
    {
      "x": 120,
      "y": 80,
      "type": "corner"
    },
    {
      "x": 80,
      "y": 80,
      "type": "corner"
    },
    {
      "x": 80,
      "y": 120,
      "type": "corner"
    },
    {
      "x": 40,
      "y": 120,
      "type": "corner"
    },
    {
      "x": 40,
      "y": 80,
      "type": "corner"
    },
    {
      "x": 0,
      "y": 80,
      "type": "corner"
    },
    {
      "x": 0,
      "y": 40,
      "type": "corner"
    },
    {
      "x": 40,
      "y": 40,
      "type": "corner"
    }
  ]
}
```

## groups

_Grupos: composite elements, logo, métricas, nav_

### Grupo Badge Composite (Hero Bet)

**Tags:** badge, composite, pill+text

**Descrição:** Grupo agrupando shape pill + shape dot + texto. Componente de badge reutilizável.

**Dica:** Use GROUP para agrupar badge + texto quando precisar mover/rotacionar como uma unidade.

**JSON do elemento:**

```json
{
  "type": "group",
  "children": [
    {
      "type": "shape",
      "shapeType": "rect",
      "backgroundColor": "#E53935",
      "borderRadius": 20
    },
    {
      "type": "shape",
      "shapeType": "circle",
      "backgroundColor": "#FFFFFF",
      "opacity": 0.9,
      "borderRadius": 999
    },
    {
      "type": "text",
      "content": "AO VIVO",
      "fontFamily": "Inter",
      "fontSize": 14,
      "fontWeight": 800,
      "color": "#FFFFFF",
      "letterSpacing": 1.5,
      "textAlign": "center"
    }
  ]
}
```

### Grupo Logo Marca + Texto (Hero Bet)

**Tags:** logo, brand, mark+text

**Descrição:** Grupo de shape ellipse (marca) + texto do nome. Componente de logo que pode ser reposicionado como unidade.

**Dica:** Use GROUP para logos. O shape como marcador visual e o texto ao lado. Facilita reuso em diferentes canvas.

**JSON do elemento:**

```json
{
  "type": "group",
  "children": [
    {
      "type": "shape",
      "shapeType": "ellipse",
      "backgroundColor": "#0A4AAD",
      "borderRadius": 100
    },
    {
      "type": "text",
      "content": "LOGO",
      "fontFamily": "Inter",
      "fontSize": 22,
      "fontWeight": 900,
      "letterSpacing": -0.8
    }
  ]
}
```

### Grupo Métrica (Valor + Label)

**Tags:** metric, stat, value+label

**Descrição:** Grupo container com value (text grande bold) + label (text pequeno upper). Componente de estatística.

**Dica:** Centralize o grupo. Value em fontSize 32-48 800, label em 12-14 600 uppercase com letter-spacing.

**JSON do elemento:**

```json
{
  "type": "group",
  "children": [
    {
      "type": "text",
      "content": "99%",
      "fontFamily": "Inter",
      "fontSize": 40,
      "fontWeight": 800,
      "color": "#FFFFFF",
      "textAlign": "center"
    },
    {
      "type": "text",
      "content": "SATISFAÇÃO",
      "fontFamily": "Inter",
      "fontSize": 12,
      "fontWeight": 600,
      "color": "rgba(255,255,255,0.6)",
      "textAlign": "center",
      "letterSpacing": 2
    }
  ]
}
```

### Grupo Navegação (Links)

**Tags:** nav, links, menu

**Descrição:** Container agrupando links de navegação em linha. Três textos com opacity 0.72 espaçados horizontalmente.

**Dica:** Posicione no topo do canvas. Texto 12px 700, espaçamento 40-60px entre links. Letter-spacing 0.8.

**JSON do elemento:**

```json
{
  "type": "group",
  "children": [
    {
      "type": "text",
      "content": "LINK 1",
      "fontFamily": "Inter",
      "fontSize": 12,
      "fontWeight": 700,
      "color": "#C6D5E6",
      "opacity": 0.72,
      "letterSpacing": 0.8
    },
    {
      "type": "text",
      "content": "LINK 2",
      "fontFamily": "Inter",
      "fontSize": 12,
      "fontWeight": 700,
      "color": "#C6D5E6",
      "opacity": 0.72,
      "letterSpacing": 0.8
    },
    {
      "type": "text",
      "content": "LINK 3",
      "fontFamily": "Inter",
      "fontSize": 12,
      "fontWeight": 700,
      "color": "#C6D5E6",
      "opacity": 0.72,
      "letterSpacing": 0.8
    }
  ]
}
```

## layouts

_Layouts completos: hero, banner, story, split_

### Hero Completo Tecnologia (Hero Tech)

**Tags:** hero, tech, complete, nav+cta

**Descrição:** Layout completo de hero section tech: nav + eyebrown + título 2 linhas + descrição + CTA duplo + grid pattern overlay + glass metrics.

**Dica:** 58 elementos no total. Estrutura: clip container > bg, img, overlay, grid, nav, hero content, metrics, orbs, paths, scroll indicator.

**JSON do elemento:**

```json
{
  "nome_resumido": "Estrutura Hero Tech",
  "descricao": "clip container > bg escuro + imagem tech overlay gradiente + grid pattern + nav + eyebrow dot + eyebrow + título 2 linhas + descrição + CTA primário + CTA secundário + trusted text + glass metrics (3x) + orbs decorativos + paths + scroll indicator."
}
```

### Hero Completo Betting (Hero Bet)

**Tags:** hero, sports, complete, match-card

**Descrição:** Layout completo de hero section betting: nav + kicker + título 2 linhas + descrição + CTA duplo + trust bar + match card ao vivo + stats card + bg gradiente azul + imagem estádio.

**Dica:** ~80 elementos. Match card posicionado no lado direito, stats card abaixo. Paleta azul escuro + branco.

**JSON do elemento:**

```json
{
  "nome_resumido": "Estrutura Hero Bet",
  "descricao": "clip container > bg branco + texture overlay + bg azul gradient + img estádio + overlay + top bar + nav + kicker + título + descrição + CTA + trust + live badge + match card + stats card + orbs + paths + bottom stats strip."
}
```

### Banner Glass Imobiliário (Imobiliária)

**Tags:** imobiliaria, glass, card, urgent

**Descrição:** Layout feed vertical 1080x1350: imagem full-bleed + overlay gradiente + badge top + glass card central + stats + trust bar + CTA duplo + texto urgência.

**Dica:** Paleta imobiliaria: primary #1A1A2E, accent #E94560. Destaque para o glass card centralizado com backdrop blur.

**JSON do elemento:**

```json
{
  "nome_resumido": "Estrutura Banner Imobiliário",
  "descricao": "clip container > img bg + shape overlay gradient + badge gradiente + txt badge + container glass (titulo, sub, CTA) + container stats + container trust + btn secondary + txt location + txt urgency."
}
```

### Story Marketing/Moda (Marketing)

**Tags:** story, fashion, pastel, organic

**Descrição:** Layout Story 1080x1920: fundo pastel gradiente + glow rosa + imagem circular orgânica (clip-path bezier) + título + subtítulo + tag + CTA gradiente pill.

**Dica:** Paleta marketing: primary #0D0D0D, accent #FF3366. Imagem com clip-path circular bezier no topo, texto centralizado abaixo.

**JSON do elemento:**

```json
{
  "nome_resumido": "Estrutura Story Marketing",
  "descricao": "clip container > shape fundo pastel + shape circulo rosa glow + img circular bezier + linha accent + titulo + subtitulo + tag + btn cta gradient pill."
}
```

### Layout Advocacia Premium (Friedland Law)

**Tags:** law, premium, split, gold

**Descrição:** Layout 1080x1080 split: fundo gradiente escuro (esquerda) + imagem advocacia (direita) + blend gradient + badge dourado + título 2 linhas + pills + glass card + CTA gold.

**Dica:** Paleta advocacia. Split 40/60: conteúdo na esquerda (40%), imagem na direita (60%). Badge dourado + glow + rings no background.

**JSON do elemento:**

```json
{
  "nome_resumido": "Estrutura Friedland Law",
  "descricao": "clip container > bg gradient + img direita + overlay escuro + bottom grad + caption + blend gradient + glow + ring1 + ring2 + accent bar + badge + badge_txt + title1 + title2 + sub + pills + divider + eyebrow + brand + glass_card + card_txt + cta."
}
```
