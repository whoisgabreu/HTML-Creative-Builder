# Arquitetura MCP Orientada a Componentes

## Objetivo

Reduzir o consumo de contexto da IA eliminando a necessidade de conhecer o schema completo do criativo.

A IA deve trabalhar apenas com operações de alto nível (componentes e ações), enquanto o backend mantém toda a lógica de geração do documento.

---

# Arquitetura

```
Usuário
    │
    ▼
LLM
    │
    ▼
MCP Server (compila operações em JSON)
    │
    ▼
JSON Interno (schema do renderizador)
    │
    ▼
Render HTML + CSS
    │
    ▼
PNG
```

A LLM nunca precisa conhecer:

- estrutura do JSON
- CSS
- HTML
- regras de layout
- sistema de renderização
- árvore de elementos

Ela conhece apenas as funções disponíveis e seus argumentos.

---

# Filosofia

Ao invés da IA montar um documento JSON, ela constrói um **plano de construção** chamando funções que o MCP Server compila.

O Backend é responsável por:

- gerenciar estado do criativo (sessão por `creativeId`)
- criar componentes
- organizar a árvore
- aplicar estilos
- resolver layout
- gerar JSON
- renderizar HTML/CSS/PNG

O estado do criativo é mantido no servidor entre chamadas de ferramentas.

---

# Fluxo

```
1. createCreative()           → inicia documento vazio
2. setBackground(...)         → define fundo
3. addHeadline(text, x, y...) → adiciona elemento
4. addImage(src, x, y...)     → adiciona imagem
5. addButton(text, x, y...)   → adiciona CTA
6. exportCreative()           → retorna JSON + HTML + PNG
```

Cada chamada retorna confirmação + contagem de elementos.

---

# API — Funções

## Canvas

### `createCreative(width, height, paletteId?)`

Cria um novo documento vazio. Todas as funções seguintes usam o mesmo `creativeId`.

| Arg | Tipo | Padrão |
|-----|------|--------|
| `width` | number | 1080 |
| `height` | number | 1080 |
| `paletteId` | string? | — |

Paletas disponíveis: `luxo`, `tecnologia`, `saude`, `advocacia`, `imobiliaria`, `marketing`.

**Retorno:** `{ creativeId, canvas, elementCount: 0 }`

---

### `setBackground(type, value, blendMode?)`

Define o fundo do canvas.

| Arg | Tipo | Descrição |
|-----|------|-----------|
| `type` | `"solid"` \| `"gradient"` \| `"image"` | Tipo de fundo |
| `value` | string | Hex, `rgba()`, `linear-gradient(...)` ou URL de imagem |
| `blendMode` | string? | Ex: `"overlay"`, `"screen"` |

---

### `setPalette(paletteId)`

Aplica uma paleta de cores predefinida. Afeta elementos criados **daqui em diante**.

Paletas: `luxo` (#0A0A0A/#C9A84C), `tecnologia` (#0A1128/#0066FF), `saude` (#FFFFFF/#00897B), `advocacia` (#1B1B2F/#C5A55A), `imobiliaria` (#1A1A2E/#E94560), `marketing` (#0D0D0D/#FF3366).

---

## Elementos Atômicos

Cada chamada abaixo adiciona **um elemento** ao criativo. O posicionamento é absoluto (coordenadas x,y).

Todas retornam `{ componentId, type, elementCount }`.

---

### `addRect(x, y, w, h, bgColor, borderRadius?, borderWidth?, borderColor?)`

Retângulo sólido.

| Arg | Tipo | Padrão |
|-----|------|--------|
| `bgColor` | string | obrigatório (use `"transparent"` se vazio) |
| `borderRadius` | number? | 0 |
| `borderWidth` | number? | 0 |
| `borderColor` | string? | `"#000000"` |

---

### `addCircle(x, y, size, bgColor?, borderWidth?, borderColor?)}

Círculo (width === height + borderRadius:999).

---

### `addEllipse(x, y, w, h, bgColor, blendMode?, filterBlur?)`

Elipse com blend mode e blur opcionais. Ideal para glows.

---

### `addTriangle(x, y, w, h, bgColor)`

Triângulo via shapeType.

---

### `addRing(x, y, size, borderWidth, borderColor, opacity?, rotation?)`

Círculo vazado com borda (transparent bg).

---

### `addLine(x, y, w, h, color, opacity?)`

Linha reta (rect com altura/espessura fina).

---

### `addGlow(color, x, y, w, h, blur, opacity, blendMode?)`

Glow circular com blur + screen blend mode.

---

### `addOverlay(bgColor, x, y, w, h, blendMode)`

Shape sobreposto com blend mode. Usado para duotone sobre imagens.

---

### `addFrame(x, y, w, h, borderWidth, borderColor)`

Moldura ao redor de imagem/container (rect transparente com borda).

---

### `addContainer(x, y, w, h, bgColor?, borderRadius?, borderWidth?, borderColor?, backdropBlur?)`

Container agrupador.

| Arg | Tipo | Padrão |
|-----|------|--------|
| `backdropBlur` | number? | 0 — aplica glassmorphism |

---

### `addHeadline(text, x, y, fontSize, fontWeight, color, fontFamily?, letterSpacing?, textAlign?, textShadow?, textStroke?)`

Título principal.

| Arg | Tipo | Padrão |
|-----|------|--------|
| `fontFamily` | string? | `"Inter"` |
| `fontWeight` | number | 800 |
| `letterSpacing` | number? | 0 |
| `textAlign` | string? | `"left"` |
| `textShadow` | `{color?, blur?, offsetX?, offsetY?}`? | — |
| `textStroke` | `{color?, width?}`? | — |

---

### `addParagraph(text, x, y, w, fontSize, color, fontFamily?, lineHeight?, textAlign?)`

Corpo de texto.

| Arg | Tipo | Padrão |
|-----|------|--------|
| `lineHeight` | number? | 1.5 |

---

### `addBadge(text, x, y, bgColor?, textColor?, borderColor?, fontSize?)`

Pill/badge estiloso com borda e glass opcional.

---

### `addButton(text, x, y, w, h, bgColor, textColor, fontSize?, fontWeight?, borderRadius?, btnType?, letterSpacing?)`

Botão CTA.

| Arg | Tipo | Padrão |
|-----|------|--------|
| `btnType` | `"solid"` \| `"outline"` \| `"ghost"` \| `"premium"`? | `"solid"` |
| `borderRadius` | number? | 8 |

---

### `addImage(src, x, y, w, h, objectFit?, brightness?, contrast?, pathData?, vertices?)`

Imagem.

| Arg | Tipo | Padrão |
|-----|------|--------|
| `objectFit` | string? | `"cover"` |
| `brightness` | number? | 100 |
| `contrast` | number? | 100 |
| `pathData` | string? | — clipping SVG path |
| `vertices` | array? | vértices do path clipping |

---

### `addPath(pathData, x, y, strokeColor, strokeWidth, fillColor?, closePath?, opacity?)`

Path SVG com vértices.

| Arg | Tipo | Padrão |
|-----|------|--------|
| `fillColor` | string? | `"transparent"` |
| `closePath` | bool? | false |

---

## Modificadores

Modificam elementos existentes pelo `componentId`.

---

### `setText(componentId, content)`

Altera o texto de um headline/paragraph/badge/button.

---

### `setFont(componentId, family, size, weight, color)`

Altera fonte de um elemento de texto.

---

### `setElementPosition(componentId, x, y)`

Reposiciona elemento.

---

### `setElementSize(componentId, w, h)`

Redimensiona elemento.

---

### `setElementColor(componentId, bgColor)`

Altera cor de fundo.

---

### `setElementBorder(componentId, width, color, radius?)`

Altera borda + borderRadius.

---

### `setElementShadow(componentId, color, blur, offsetY?)`

Aplica box-shadow.

---

### `setTextShadow(componentId, color, blur)`

Aplica text-shadow.

---

### `setTextStroke(componentId, color, width)`

Aplica text-stroke (contorno em texto).

---

### `setTextAlign(componentId, align)`

Altera alinhamento (`"left"`, `"center"`, `"right"`).

---

### `setTextTransform(componentId, transform)`

Altera text-transform (`"uppercase"`, `"none"`).

---

### `setElementRotation(componentId, degrees)`

Rotaciona elemento.

---

### `setElementZIndex(componentId, zIndex)`

Altera camada.

---

### `setElementOpacity(componentId, opacity)`

Altera opacidade (0-1).

---

### `setImageFilter(componentId, brightness?, contrast?)`

Ajusta brightness/contrast de imagem.

---

### `setImagePathClip(componentId, pathData, vertices)`

Aplica path clipping em imagem.

---

### `setBackdropFilter(componentId, blur)`

Aplica glassmorphism (backdrop-filter: blur).

---

### `setBlendMode(componentId, mode)`

Altera mix-blend-mode (`"screen"`, `"overlay"`, etc).

---

### `setBorderStyle(componentId, style)`

Define estilo da borda (`"solid"`, `"dashed"`, `"dotted"`).

---

### `setButtonType(componentId, type)`

Muda tipo de botão (`"solid"`, `"outline"`, `"ghost"`, `"premium"`).

---

### `setOverflowHidden(componentId, bool)`

Controla overflow em containers.

---

### `setElementVisible(componentId, visible)`

Mostra/esconde elemento.

---

---

### `updateElement(componentId, element)`

Substitui todas as propriedades de um elemento existente pelo novo objeto `element`.

**Funcionamento:**
- Busca o elemento pelo `componentId`
- Faz **merge total** — todas as props do elemento original são substituídas pelas do `element` passado
- O `id` original é SEMPRE preservado (mesmo que enviado no `element`, é ignorado)
- Se o `componentId` não existir, retorna erro

| Arg | Tipo | Descrição |
|-----|------|-----------|
| `componentId` | string | ID do elemento a ser alterado |
| `element` | object | Objeto completo do elemento com as novas props |

**Exemplo:**

```
updateElement("headline1", {
  content: "NOVO TEXTO",
  x: 100, y: 200,
  width: 400, height: 60,
  fontSize: 48, fontWeight: 800,
  color: "#E8D4A0",
  fontFamily: "Inter",
  letterSpacing: -1.5,
  lineHeight: 1,
  textShadow: { color: "rgba(197,165,90,0.3)", blur: 20 }
})
```

**Uso típico:** substitui dezenas de chamadas `setText` + `setFont` + `setElementPosition` + ... por uma única chamada, economizando tokens e contexto.

---

## Operações

---

### `removeElement(componentId)`

Remove elemento do criativo.

---

### `duplicateElement(componentId)`

Duplica elemento e retorna novo componentId.

---

### `bringToFront(componentId)`

Move para o topo da pilha (zIndex máximo).

---

### `sendToBack(componentId)`

Move para o fundo da pilha (zIndex mínimo).

---

## Bundles (macros server-side)

Cada bundle é uma única tool que o server expande em **múltiplos elementos** internamente.

---

### `createHero(headline, sub?, cta?, style?)`

Cria seção hero completa:

- BG gradiente ou escuro
- Glow decorativo (screen blend)
- Grid lines sutis
- Headline (2 linhas: branca + accent)
- Subtítulo opcional
- CTA com shadow glow
- Badge opcional no topo

---

### `createSplitLayout(headline, desc, imageSrc, side?)`

Cria layout dividido 50/50:

- Imagem full-height em um lado
- Overlay duotone + frame
- Blend gradient na divisa
- Headline + descrição + CTA no lado oposto
- Barra accent decorativa

`side`: `"left"` | `"right"` (padrão: `"right"`)

---

### `createGlassCard(x, y, width, height, children?)`

Container com efeito glassmorphism:

- bg `rgba(255,255,255,0.05)`
- backdrop-filter blur
- Borda sutil `rgba`
- Box-shadow suave
- Elementos filhos posicionados dentro

---

### `createStatsCard(stat, label, x, y, width?)`

Card de estatística:

- Glass card container
- Texto grande com o stat (ex: "+500 CLIENTES")
- Label menor abaixo

---

### `createPostFooter(text, x, y)`

Texto de rodapé estilizado:

- Fonte pequena, cor muted
- Letter-spacing amplo
- Posicionado na parte inferior

---

### `createBackgroundFull(overrides?)`

Cria um cenário completo de fundo:

- BG gradiente ou sólido
- Glow dourado/branco (screen)
- Grid lines sutis
- Rings decorativos opcionais

---

## Export

### `exportCreative(creativeId)`

Finaliza e exporta o criativo.

**Retorno:**

```json
{
  "json": { ... },
  "html": "<!DOCTYPE html>...",
  "png": "data:image/png;base64,...",
  "elementCount": 33
}
```

---

# Exemplo de conversa

**Usuário:** Faça um post de advocacia 1080x1080 com tema dark gold.

**IA executa:**

```
createCreative(1080, 1080, "advocacia")
setBackground("gradient", "linear-gradient(150deg, #12121C, #1B1B2F, #23233D)")
addGlow("#C5A55A", -200, -200, 600, 600, 50, 0.12, "screen")
addGlow("#FFFFFF", 750, 700, 350, 350, 40, 0.04, "screen")
addRing(750, 80, 280, 2, "rgba(197,165,90,0.25)", 0.12, 8)
addLine(0, 540, 1080, 1, "rgba(197,165,90,0.03)")
addLine(540, 0, 1, 1080, "rgba(197,165,90,0.03)")
addHeadline("DIREITO QUE", 70, 190, 54, 800, "#FFFFFF", "Inter", -1.5, "left")
addHeadline("PROTEGE", 70, 250, 54, 800, "#E8D4A0", "Inter", -1.5, "left",
  {color: "rgba(197,165,90,0.3)", blur: 20})
addParagraph("Soluções jurídicas sólidas para...", 70, 365, 380, 16, "rgba(255,255,255,0.6)")
addButton("AGENDAR CONSULTA →", 70, 730, 310, 56, "linear-gradient(135deg, #E8D4A0, #C5A55A)", "#1B1B2F", 13, 700, 28, "premium")
exportCreative()
```

O backend compila tudo em JSON, aplica zIndex automático, organiza a árvore e renderiza.

---

# Considerações de Implementação (MVP)

### 1. Sessão em memória

```python
sessions: dict[str, CreativeState] = {}

class CreativeState:
    canvas: Dimensions
    palette: Palette
    elements: list[Element]
    next_id: int
```

### 2. Execução de bundles

Bundles chamam as funções atômicas internamente no servidor, reutilizando a mesma lógica de criação de elementos.

### 3. Export

O server mantém o JSON final e renderiza HTML → PNG sob demanda.

### 4. Validação

Cada tool valida argumentos antes de criar o elemento. Argumentos inválidos retornam erro claro.

---

# Responsabilidades

## IA

- entender intenção do usuário
- escolher componentes
- definir textos, cores, posições
- montar sequência de chamadas
- solicitar alterações via modificadores

Nunca precisa conhecer: JSON, CSS, HTML, árvore de renderização.

## Backend (MCP Server)

- gerenciar estado do criativo
- criar componentes
- validar propriedades
- aplicar tema
- gerar JSON
- renderizar HTML/CSS/PNG
