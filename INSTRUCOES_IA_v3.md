# HTML Creative Builder — Guia Completo de Propriedades para Agentes de IA (v3)

## Propósito

Este documento ensina um agente de IA a entender **TODAS as propriedades disponíveis** no HTML Creative Builder para gerar criativos de alta qualidade via MCP. Cada propriedade é documentada com: efeito visual, valores permitidos, interações com outras props, dicas de design e erros comuns.

---

## 1. Quick Reference (Definições TypeScript)

### ElementBase (compartilhado por todos os elementos)
```
{
  id: string,              // UUID. Preferir prefixos: txt_, img_, shape_, container_, btn_, grup_, path_
  name?: string,           // Nome visível no LayersPanel. Auto-gerado se omitido (ex: "Texto 1")
  type: ElementType,       // text | image | shape | container | button | group | path
  x: number,               // Posição horizontal absoluta ao canvas (px). Pode ser negativo
  y: number,               // Posição vertical absoluta ao canvas (px). Pode ser negativo
  width: number,           // Largura (px)
  height: number,          // Altura (px)
  rotation: number,        // Rotação em graus (0-360)
  zIndex: number,          // Ordem de empilhamento (maior = mais à frente). Default: 1
  opacity: number,         // Opacidade (0.0 a 1.0)
  visible: boolean,        // Visibilidade. Default: true
  locked: boolean,         // Bloqueia edição/movimento. Default: false
  shadows?: ShadowDef[],   // Array de sombras (múltiplas suportadas)
  filter?: FilterProps,    // Filtro CSS (blur, brightness, contrast, grayscale)
  backdropFilter?: FilterProps, // Backdrop filter para efeito glassmorphism
  scale?: number,          // Escala proporcional (ex: 1.5 = 150%)
  skewX?: number,          // Distorção horizontal (graus)
  skewY?: number,          // Distorção vertical (graus)
  blendMode?: BlendMode,   // Modo de mesclagem CSS
  customCSS?: string,      // CSS arbitrário para sobrescrever estilos
  description?: string,    // Anotação livre (não afeta render)
}
```

### TextElement
```
{
  type: 'text',
  content: string,         // Texto plano (sem HTML). Default: "Digite seu texto"
  fontFamily: string,      // Google Fonts ou custom. Default: "Inter"
  fontSize: number,        // px. Default: 48
  fontWeight: number,      // 100-900. Default: 700
  fontStyle: 'normal'|'italic', // Default: "normal"
  color: string,           // hex, rgba, transparent. Default: "#000000"
  textAlign: 'left'|'center'|'right', // Default: "center"
  lineHeight: number,      // Unitless. Default: 1.2
  letterSpacing: number,   // px. Default: 0
  wrap?: 'word'|'none',    // Quebra de linha
}
```

### ImageElement
```
{
  type: 'image',
  src: string,             // URL, path relativo, base64, Google Drive. Default: ""
  borderRadius: number,    // px. Default: 0
  vertices: Vertex[],      // ≥3 ativa clip path. Default: []
  pathData: string,        // SVG auto-gerado de vertices. Default: ""
}
```

### ShapeElement
```
{
  type: 'shape',
  shapeType: 'rect'|'circle'|'triangle', // Default: "rect"
  backgroundColor: string, // hex, rgba, transparent, ou gradiente CSS. Default: "#3b82f6"
  borderRadius: number,    // px. 999 para círculo perfeito. Default: 0
  borderWidth: number,     // px. Default: 0
  borderColor: string,     // hex, rgba, transparent. Default: "#000000"
  borderStyle: 'solid'|'dashed'|'dotted', // Default: "solid"
}
```

### ContainerElement
```
{
  type: 'container',
  children: string[],      // IDs dos filhos. Default: []
  overflowHidden: boolean, // true corta conteúdo que extrapola. Default: false
  backgroundColor: string, // hex, rgba, transparent, ou gradiente. Default: "#f8fafc"
  borderRadius: number,    // px. Default: 8
  borderWidth: number,     // px. Default: 1
  borderColor: string,     // Default: "#e2e8f0"
  borderStyle: 'solid'|'dashed'|'dotted', // Default: "solid"
  padding: number,         // px, uniforme (4 lados). Default: 20
}
```

### ButtonElement
```
{
  type: 'button',
  content: string,         // Texto plano. Default: "Clique aqui"
  fontFamily: string,      // Default: "Inter"
  fontSize: number,        // px. Default: 18
  fontWeight: number,      // 100-900. Default: 600
  color: string,           // hex, rgba, transparent. Default: "#ffffff"
  backgroundColor: string, // hex, rgba, transparent, ou gradiente. Default: "#3b82f6"
  borderRadius: number,     // px. 50 para pill. Default: 8
  borderWidth: number,     // px. Default: 0
  borderColor: string,     // Default: "#000000"
  borderStyle: 'solid'|'dashed'|'dotted', // Default: "solid"
  textAlign: 'center',     // SEMPRE "center"
}
```

### GroupElement
```
{
  type: 'group',
  children: string[],      // IDs dos elementos agrupados. Default: []
}
```

### PathElement
```
{
  type: 'path',
  pathData: string,        // String SVG <path d="...">. Default: ""
  vertices: Vertex[],      // Lista de vértices. Default: []
  fillColor: string,       // hex, rgba, transparent. Default: "transparent"
  strokeColor: string,     // hex, rgba. Default: "#000000"
  strokeWidth: number,     // px. Default: 2
}
```

### Apoio

#### Vertex
```
{
  x: number,               // Posição relativa ao elemento
  y: number,               // Posição relativa ao elemento
  type: 'straight'|'mirrored'|'asymmetric',
  handleIn?: { x: number; y: number },  // Alça bezier de entrada
  handleOut?: { x: number; y: number }, // Alça bezier de saída
}
```

#### ShadowDef
```
{
  color: string,           // #RRGGBB, #RRGGBBAA, rgba(), transparent
  blur: number,            // px. 0 = não renderizada
  offsetX: number,         // px. Positivo = direita. Default: 0
  offsetY: number,         // px. Positivo = baixo. Default: 0
  inset?: boolean,         // Sombra interna. Não funciona em drop-shadow (path/image clip)
  spread?: number,         // px. Espalhamento. Não funciona em drop-shadow
}
```

#### FilterProps
```
{
  blur?: number,           // Desfoque gaussiano (px). Ex: 10
  brightness?: number,     // Percentual (0-200+). 100=normal. CRÍTICO: 0 = invisível
  contrast?: number,       // Percentual (0-200+). 100=normal
  grayscale?: number,      // 0 a 1
}
```

#### BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten' | 'color-dodge' | 'color-burn'

#### Type Aliases
```
ElementType   = 'text' | 'image' | 'shape' | 'container' | 'button' | 'group' | 'path'
CanvasPreset  = '1080x1080' | '1080x1350' | '1080x1920' | '1200x628' | '1920x1080' | 'custom'
ShapeType     = 'rect' | 'circle' | 'triangle'
BorderStyle   = 'solid' | 'dashed' | 'dotted'
FontStyle     = 'normal' | 'italic'
TextAlign     = 'left' | 'center' | 'right'
VertexType    = 'straight' | 'mirrored' | 'asymmetric'
FontFormat    = 'ttf' | 'otf' | 'woff' | 'woff2'
```

---

## 2. Estrutura do Projeto (Project)

### Project Object

| Propriedade | Tipo | Obrigatório | Descrição |
|-------------|------|-------------|-----------|
| `id` | string | Sim | UUID do projeto |
| `name` | string | Sim | Nome visível do projeto |
| `canvas` | `{ width: number, height: number }` | Sim | Dimensões da tela em px |
| `elements` | `Element[]` | Sim | Array de elementos. **elements[0] DEVE ser container de clipping** |
| `palette` | `Palette` (opcional) | Não | Paleta de cores do projeto |

### Exemplo Mínimo
```json
{
  "id": "proj_abc123",
  "name": "Meu Banner",
  "canvas": { "width": 1080, "height": 1080 },
  "elements": [
    {
      "id": "container_clip",
      "type": "container",
      "x": 0, "y": 0, "width": 1080, "height": 1080,
      "rotation": 0, "zIndex": 0, "opacity": 1, "visible": true, "locked": true,
      "children": ["txt_1"],
      "overflowHidden": true,
      "backgroundColor": "transparent",
      "borderRadius": 0, "borderWidth": 0,
      "borderColor": "#000000", "borderStyle": "solid",
      "padding": 0
    },
    {
      "id": "txt_1", "type": "text",
      "content": "Hello World",
      "x": 200, "y": 300, "width": 680, "height": 100,
      "rotation": 0, "zIndex": 10, "opacity": 1, "visible": true, "locked": false,
      "fontFamily": "Inter", "fontSize": 64, "fontWeight": 700,
      "color": "#FFFFFF", "textAlign": "center",
      "lineHeight": 1.2, "letterSpacing": 0
    }
  ],
  "palette": { "id": "tecnologia" }
}
```

### Canvas Presets

| Nome | value | width | height | Uso típico |
|------|-------|-------|--------|------------|
| Instagram Post | `1080x1080` | 1080 | 1080 | Feed quadrado |
| Instagram Feed Vertical | `1080x1350` | 1080 | 1350 | Feed retrato |
| Instagram Story | `1080x1920` | 1080 | 1920 | Stories |
| Facebook Banner | `1200x628` | 1200 | 628 | Links patrocinados |
| Hero Desktop | `1920x1080` | 1920 | 1080 | Landing pages |
| Custom | `custom` | 800 | 600 | Tamanho livre |

### Regra de Clipping (OBRIGATÓRIA)

**`elements[0]` DEVE ser um `container` com:**

```json
{
  "id": "container_clip",
  "type": "container",
  "x": 0, "y": 0,
  "width": canvas.width,
  "height": canvas.height,
  "overflowHidden": true,
  "locked": true,
  "backgroundColor": "transparent",
  "padding": 0,
  "borderWidth": 0,
  "children": [ /* IDs de TODOS os outros elementos */ ]
}
```

Este container atua como **máscara de clipping**: tudo que ultrapassar as bordas do canvas será cortado. Todos os elementos do projeto DEVEM estar listados em seu `children`.

---

## 3. Catálogo Completo de Propriedades

Cada propriedade abaixo segue este formato:

> **Tipo:** `type` | **Default:** `valor` | **Onde usar:** elementos que suportam esta prop

Descrição do efeito visual.

**Valores aceitos:** faixa ou lista de valores.

**Interage com:** outras props que afetam ou são afetadas por esta.

**Dica de design:** quando usar, valores recomendados.

**Erro comum:** o que evitar.

**Exemplo:** `{ "prop": "valor" }`

---

### 3.1 Propriedades Base (ElementBase)

Todas as propriedades abaixo estão disponíveis em **TODO elemento**: text, image, shape, container, button, group, path.

---

#### `id`

> **Tipo:** `string` | **Default:** obrigatório | **Onde usar:** todos

Identificador único do elemento dentro do projeto.

**Valores aceitos:** qualquer string única em `elements[]`. Preferir prefixos legíveis: `txt_`, `img_`, `shape_`, `container_`, `btn_`, `grup_`, `path_`.

**Interage com:** `children` de container/group (referencia por id).

**Dica de design:** Use IDs semânticos como `txt_titulo`, `btn_cta_principal`, `img_fundo`. Isso ajuda na leitura do JSON.

**Erro comum:** IDs duplicados ou IDs órfãos em `children` que não existem em `elements[]`.

**Exemplo:** `"id": "txt_headline_principal"`

---

#### `name`

> **Tipo:** `string` (opcional) | **Default:** auto-gerado (ex: `"Texto 1"`) | **Onde usar:** todos

Nome visível do elemento no painel de camadas (LayersPanel). Editável via duplo-clique na interface.

**Valores aceitos:** qualquer string.

**Interage com:** exibição no LayersPanel, não afeta render.

**Dica de design:** Útil para organizar projetos complexos com muitos elementos. Dê nomes descritivos como `"Headline Principal"`, `"Fundo Escuro"`.

**Erro comum:** Não necessário para projetos simples — o sistema auto-gera.

**Exemplo:** `"name": "Título da Promoção"`

---

#### `type`

> **Tipo:** `ElementType` | **Default:** obrigatório | **Onde usar:** todos

Define o tipo do elemento, que determina quais propriedades específicas estão disponíveis.

**Valores aceitos:** `"text"`, `"image"`, `"shape"`, `"container"`, `"button"`, `"group"`, `"path"`

**Interage com:** todas as outras props — o tipo determina o conjunto válido.

**Dica de design:** Escolha o tipo certo para cada função: `text` para texto, `button` para CTAs clicáveis, `shape` para formas decorativas, `container` para agrupar visualmente.

**Erro comum:** Usar `shape` para conter elementos filhos (shape não tem `children`). Usar `button` para texto que não é CTA.

---

#### `x`, `y`

> **Tipo:** `number` | **Default:** `0` | **Onde usar:** todos

Posição do canto superior esquerdo do elemento no canvas. **SEMPRE coordenadas absolutas ao canvas**, nunca relativas ao container pai.

**Valores aceitos:** qualquer número (pode ser negativo para posicionar parcialmente fora do canvas).

**Interage com:** `width`, `height` (definem a área total). `rotation` (rotação em torno do centro). O container de clipping (`overflowHidden: true`) corta o que ultrapassar as bordas.

**Dica de design:** Para calcular a posição de um filho dentro de um container:
```
child.x = container.x + margem_esquerda_desejada
child.y = container.y + margem_superior_desejada
```
Mantenha padding mínimo de 40px das bordas do canvas para a peça respirar.

**Erro comum:** ❌ Usar coordenadas relativas ao container pai (ex: `x: 20` achando que é relativo ao container). ✅ SEMPRE coordenadas absolutas ao canvas.

**Exemplo:** `"x": 120, "y": 280`

---

#### `width`, `height`

> **Tipo:** `number` | **Default:** `100` | **Onde usar:** todos

Largura e altura do elemento em pixels.

**Valores aceitos:** números positivos. Para `shape` com `shapeType: "circle"`, `width === height` é necessário para círculo perfeito.

**Interage com:** `x`, `y` (definem a área total). `borderRadius` (arredondamento aplicado sobre width/height). `scale` (multiplica o tamanho visual sem alterar width/height).

**Dica de design:** Para imagens de fundo que cobrem todo o canvas, use `width: canvas.width, height: canvas.height`. Para botões, defina largura adequada ao texto (mínimo 200px para mobile).

**Erro comum:** `shape` círculo com `width !== height` → não forma círculo perfeito.

---

#### `rotation`

> **Tipo:** `number` | **Default:** `0` | **Onde usar:** todos

Rotação do elemento em graus, realizada em torno do centro do elemento.

**Valores aceitos:** 0 a 360 (valores negativos ou >360 são normalizados).

**Interage com:** `scale`, `skewX`, `skewY` — todos fazem parte da mesma `transform` CSS. A ordem é: scale → rotate → skewX → skewY.

**Dica de design:** Use rotação sutil (2-5°) para elementos decorativos. Rotação em texto pode prejudicar legibilidade. Evite rotações em CTAs.

**Erro comum:** Rotacionar container de clipping (`elements[0]`).

**Exemplo:** `"rotation": 15`

---

#### `zIndex`

> **Tipo:** `number` | **Default:** `1` | **Onde usar:** todos

Ordem de empilhamento: quanto maior o valor, mais à frente o elemento aparece.

**Valores aceitos:** qualquer número inteiro. Elementos com mesmo zIndex são ordenados por posição no array `elements[]` (último = mais à frente).

**Interage com:** `opacity` (se < 1, cria novo stacking context), `blendMode` (mesclagem entre camadas).

**Dica de design:** Organize por camadas:
- Fundos/shapes decorativos: `zIndex: 0-10`
- Containers/grupos: `zIndex: 10-50`
- Imagens: `zIndex: 50-100`
- Textos: `zIndex: 100-200`
- Botões/CTAs: `zIndex: 200+`

**Erro comum:** Todos os elementos com `zIndex: 1` — sem hierarquia definida, a ordem fica imprevisível.

**Exemplo:** `"zIndex": 10`

---

#### `opacity`

> **Tipo:** `number` | **Default:** `1` | **Onde usar:** todos

Opacidade geral do elemento. Afeta o elemento, suas sombras e (se for container) seus filhos.

**Valores aceitos:** 0.0 (invisível) a 1.0 (totalmente opaco). Valores > 1 são ignorados.

**Interage com:** `filter.brightness` (multiplicativo — ambos escurecem/clareiam). `shadows` (sombra também fica transparente). `blendMode` (opacidade afeta a mesclagem).

**Dica de design:** Use para:
- Elementos decorativos: `0.1` a `0.3`
- Subtítulos/secundários: `0.7` a `0.85`
- Overlays: `0.5` a `0.8`
- Para transparência apenas no preenchimento (sem afetar bordas/sombras), use alpha na cor (`rgba()` ou `#RRGGBBAA`).

**Erro comum:** Usar `opacity` quando deveria usar alpha na cor. `opacity` afeta TUDO (incluindo filhos), alpha na cor afeta só o preenchimento.

**Exemplo:** `"opacity": 0.85`

---

#### `visible`

> **Tipo:** `boolean` | **Default:** `true` | **Onde usar:** todos

Visibilidade do elemento. Quando `false`, o elemento não é renderizado (display: none).

**Valores aceitos:** `true` ou `false`.

**Interage com:** N/A — elemento invisível não interage visualmente.

**Dica de design:** Use para toggle de elementos no editor, não para criar efeitos visuais. Para ocultar com transição, use `opacity: 0`.

**Erro comum:** Usar `visible: false` como substituto de `opacity: 0`.

---

#### `locked`

> **Tipo:** `boolean` | **Default:** `false` | **Onde usar:** todos

Bloqueia o elemento no canvas — não pode ser movido, redimensionado ou editado visualmente.

**Valores aceitos:** `true` ou `false`.

**Interage com:** Apenas interação do usuário no editor. Não afeta render.

**Dica de design:** Sempre usar `locked: true` no container de clipping (`elements[0]`). Trave imagens de fundo para evitar deslocamento acidental.

**Erro comum:** Esquecer de travar o container de clipping.

**Exemplo:** `"locked": true`

---

#### `shadows`

> **Tipo:** `ShadowDef[]` (opcional) | **Default:** — | **Onde usar:** todos

Array de sombras aplicadas ao elemento. Suporta múltiplas sombras simultâneas.

**Valores aceitos:** Array de `ShadowDef`. Array vazio `[]` = sem sombra.

**Renderização por tipo de elemento:**

| Tipo | Propriedade CSS |
|------|-----------------|
| `text` | `text-shadow` (inset ignorado) |
| `path` | `filter: drop-shadow(...)` (inset e spread ignorados) |
| `image` com `pathData` | `filter: drop-shadow(...)` (inset e spread ignorados) |
| Demais tipos | `box-shadow` |

**Interage com:** `opacity` (sombra também fica transparente). `filter.blur` (sombra + blur se acumulam em path/image com clip).

**Dica de design:**
- Sombra leve: `[{color:"rgba(0,0,0,0.15)", blur:8, offsetY:2}]`
- Sombra média: `[{color:"rgba(0,0,0,0.2)", blur:16, offsetY:4}]`
- Sombra forte: `[{color:"rgba(0,0,0,0.25)", blur:32, offsetY:8}]`
- Sombra dupla realista: `[{color:"rgba(0,0,0,0.2)", blur:16, offsetY:4}, {color:"rgba(0,0,0,0.1)", blur:4, offsetY:1}]`
- Sombra de glow (botão): `[{color:"rgba(233,69,96,0.4)", blur:24, offsetY:8}]`

**Erro comum:** `blur: 0` — sombra não é renderizada se blur = 0. Usar `spread` ou `inset` em `path` (não funcionam em drop-shadow).

**Exemplo:**
```json
"shadows": [
  { "color": "rgba(0,0,0,0.2)", "blur": 16, "offsetX": 0, "offsetY": 4 },
  { "color": "rgba(0,0,0,0.1)", "blur": 4, "offsetX": 0, "offsetY": 1 }
]
```

---

#### `filter`

> **Tipo:** `FilterProps` (opcional) | **Default:** — | **Onde usar:** todos

Filtros CSS aplicados ao elemento: desfoque, brilho, contraste, escala de cinza.

**Valores aceitos:** Objeto `FilterProps` com qualquer combinação das props.

**Interage com:** `backdropFilter` (podem coexistir). `blendMode` (filtro aplicado antes da mesclagem). `shadows` em path/image clip (sombra via drop-shadow é adicionada ao filter).

**Dica de design:**
- Escurecer imagem de fundo: `{ "brightness": 60, "contrast": 120 }`
- Preto e branco: `{ "grayscale": 1 }`
- Desfoque de fundo: `{ "blur": 10 }` + texto sobreposto
- Combinação: `{ "brightness": 80, "contrast": 110, "blur": 2 }`

**Erro comum CRÍTICO:** `"brightness": 0` → elemento fica PRETO/INVISÍVEL. A escala é percentual, 100 = normal, 0 = invisível. Se não quiser filtro, OMITA a propriedade inteira.

**Exemplo:** `"filter": { "brightness": 60, "contrast": 120 }`

---

#### `backdropFilter`

> **Tipo:** `FilterProps` (opcional) | **Default:** — | **Onde usar:** todos

Filtro aplicado ao conteúdo ATRÁS do elemento (não ao elemento em si). Usado para efeito glassmorphism (vidro fosco).

**Valores aceitos:** Mesmo formato de `FilterProps`. Normalmente apenas `{ "blur": 10 }` é usado.

**Interage com:** `backgroundColor` (precisa ser semitransparente para o efeito aparecer). Exemplo de glassmorphism:
```json
{
  "backgroundColor": "rgba(255,255,255,0.1)",
  "backdropFilter": { "blur": 12 },
  "borderColor": "rgba(255,255,255,0.2)",
  "borderWidth": 1
}
```

**Dica de design:** O glassmorphism precisa de conteúdo visual atrás do elemento para o efeito ser visível. Funciona melhor sobre imagens ou gradientes. Combine com `borderRadius` para mais realismo.

**Erro comum:** `backdropFilter` sem `backgroundColor` transparente — o efeito não aparece. `brightness: 0` no backdropFilter — destrói o efeito vidro.

**Exemplo:** `"backdropFilter": { "blur": 12 }`

---

#### `scale`

> **Tipo:** `number` (opcional) | **Default:** — | **Onde usar:** todos

Escala proporcional do elemento. Multiplica o tamanho visual sem alterar `width`/`height`.

**Valores aceitos:** qualquer número positivo. `1` = 100% (escala normal). `1.5` = 150%. `2` = 200%.

**Interage com:** `rotation`, `skewX`, `skewY` — fazem parte da mesma transform CSS (ordem: scale → rotate → skewX → skewY). `width`, `height` (não são alterados, apenas a renderização é escalada).

**Dica de design:** Use para efeitos de hover, animação ou destaque sutil (1.05-1.1). Prefira ajustar `width`/`height` diretamente para dimensionamento definitivo.

**Erro comum:** `scale: 1` é o default — omita se não for usar.

**Exemplo:** `"scale": 1.1`

---

#### `skewX`, `skewY`

> **Tipo:** `number` (opcional) | **Default:** — | **Onde usar:** todos

Distorção horizontal (`skewX`) e vertical (`skewY`) do elemento em graus.

**Valores aceitos:** qualquer número (graus). Positivo inclina para um lado, negativo para o outro.

**Interage com:** `rotation`, `scale` — fazem parte da mesma transform CSS. `width`, `height` (a distorção pode fazer o elemento extrapolar sua caixa).

**Dica de design:** Use com moderação. Skew sutil (2-5°) em shapes decorativos pode criar dinamismo. Skew em texto prejudica legibilidade.

**Erro comum:** `skewX: 30` em texto — fica ilegível.

**Exemplo:** `"skewX": 5, "skewY": -3`

---

#### `blendMode`

> **Tipo:** `BlendMode` (opcional) | **Default:** — | **Onde usar:** todos

Modo de mesclagem CSS (`mix-blend-mode`). Define como as cores deste elemento se misturam com o conteúdo atrás dele.

**Valores aceitos:**

| Valor | Efeito |
|-------|--------|
| `"normal"` | Padrão (sem mesclagem) |
| `"multiply"` | Escurece (bom para sombras, texturas) |
| `"screen"` | Clareia (bom para realces, iluminação) |
| `"overlay"` | Combina multiply + screen (aumenta contraste) |
| `"darken"` | Mantém o pixel mais escuro |
| `"lighten"` | Mantém o pixel mais claro |
| `"color-dodge"` | Clareia o fundo baseado na cor do elemento |
| `"color-burn"` | Escurece o fundo baseado na cor do elemento |

**Interage com:** `opacity` (afeta intensidade da mesclagem). `backgroundColor`/`color` (cores determinam o resultado da mesclagem). `zIndex` (mesclagem ocorre com o que está atrás).

**Dica de design:**
- `multiply` + shape escuro sobre imagem = overlay que escurece
- `screen` + shape claro sobre imagem = brilho/realce
- `overlay` + shape com cor vibrante = aumento de contraste criativo

**Erro comum:** Resultado depende muito das cores — teste sempre. `blendMode` sem conteúdo atrás = sem efeito visível.

**Exemplo:** `"blendMode": "multiply"`

---

#### `customCSS`

> **Tipo:** `string` (opcional) | **Default:** — | **Onde usar:** todos

CSS arbitrário que é injetado diretamente no `style` do elemento HTML, sobrescrevendo estilos gerados pelo sistema.

**Valores aceitos:** qualquer string CSS válida (ex: `"border: 3px solid red; background: url('x.jpg');"`).

**Interage com:** todas as outras props — customCSS tem a maior especificidade e sobrescreve os estilos gerados.

**Dica de design:** Use como escape para efeitos que não são suportados nativamente pelas propriedades do sistema. Prefira sempre as props nativas — customCSS quebra a consistência do JSON.

**Erro comum:** CSS inválido quebra a renderização. Usar customCSS para algo que já tem propriedade nativa.

**Exemplo:** `"customCSS": "background: url('https://exemplo.com/bg.jpg') center/cover no-repeat;"`

---

#### `description`

> **Tipo:** `string` (opcional) | **Default:** — | **Onde usar:** todos

Anotação livre sobre o elemento. Não afeta renderização ou comportamento. Apenas para documentação/organização.

**Valores aceitos:** qualquer texto.

**Interage com:** N/A — não afeta render.

**Dica de design:** Útil para documentar propósito do elemento em projetos complexos ou para comunicação entre agentes.

**Erro comum:** Nenhum — é puramente documental.

**Exemplo:** `"description": "Fundo gradiente escuro para seção hero"`

---

### 3.2 Propriedades do Elemento `text`

Todas as propriedades base + as abaixo.

---

#### `content`

> **Tipo:** `string` | **Default:** `"Digite seu texto"` | **Onde usar:** `text`, `button`

Conteúdo textual do elemento. **Texto plano apenas — sem HTML.**

**Valores aceitos:** qualquer string. Pode conter quebras de linha (funcionam com `wrap: "word"`).

**Interage com:** `fontSize`, `fontWeight`, `color`, `textAlign`, `lineHeight`, `letterSpacing`, `wrap` (determinam como o texto é exibido). `width`, `height` (caixa onde o texto é renderizado).

**Dica de design:**
- Headlines: curtas (3-7 palavras), impactantes, MAIÚSCULAS ou Title Case
- Subtítulos: 10-20 palavras, complementam a headline
- CTAs em botões: 2-4 palavras, verbo no imperativo ("Compre Agora", "Saiba Mais")
- Evite texto excessivo em peças de mídia social — sejam concisos

**Erro comum:** Usar HTML tags no content (`<strong>texto</strong>`). Não há suporte — o texto é renderizado literalmente.

**Exemplo:** `"content": "Oferta Especial"`

---

#### `fontFamily`

> **Tipo:** `string` | **Default:** `"Inter"` | **Onde usar:** `text`, `button`

Nome da fonte. Fontes do Google Fonts são carregadas automaticamente. Fontes custom podem ser registradas via `CustomFont`.

**Valores aceitos:** qualquer nome de fonte válido. Fontes recomendadas: `"Inter"`, `"Poppins"`, `"Montserrat"`, `"Playfair Display"`, `"Roboto"`.

**Interage com:** `fontWeight`, `fontStyle` (variações da família). Fontes como Playfair Display têm aparência mais elegante; Inter é moderna e versátil.

**Dica de design:**
- Máximo 2 fontes por projeto (uma para título, uma para corpo)
- Inter: padrão moderno, ótima para corpo e títulos
- Playfair Display: elegância, use em títulos de peças de luxo
- Poppins: amigável, boa para marcas jovens
- Montserrat: impacto, boa para headlines

**Erro comum:** Omitir `fontFamily` — o sistema usa a fonte padrão do navegador, que pode variar.

**Exemplo:** `"fontFamily": "Playfair Display"`

---

#### `fontSize`

> **Tipo:** `number` | **Default:** `48` | **Onde usar:** `text`, `button`

Tamanho da fonte em pixels.

**Valores aceitos:** qualquer número positivo. Recomendado: 12-200px.

**Interage com:** `lineHeight` (altura da linha = fontSize × lineHeight). `width` (texto maior pode quebrar linha ou ser truncado). `height` (se o texto extrapolar a altura, será cortado se o pai tiver `overflowHidden: true`).

**Dica de design:**
- Hierarquia típica: Título 64-48px, Subtítulo 32-24px, Corpo 18-16px, Detalhes 14-12px
- Headlines de stories: 72-96px
- Botões: 16-22px
- Texto < 14px é de difícil leitura em mobile

**Erro comum:** `fontSize` muito grande para a `height` disponível — texto cortado. Sempre dimensione a altura para acomodar o texto.

**Exemplo:** `"fontSize": 64`

---

#### `fontWeight`

> **Tipo:** `number` | **Default:** `700` | **Onde usar:** `text`, `button`

Peso (espessura) da fonte.

**Valores aceitos:** 100 (fino) a 900 (extragrosso), em múltiplos de 100. Nem todas as fontes têm todos os pesos.

**Interage com:** `fontFamily` (a família precisa suportar o peso). `fontStyle` (italic + bold combinam).

**Dica de design:**
- Títulos: 700-900 (bold/black) para impacto
- Subtítulos: 500-600 (medium/semibold)
- Corpo: 400 (regular)
- Detalhes/rodapé: 300-400 (light/regular)
- Contraste de peso entre headline e body cria hierarquia visual

**Erro comum:** `fontWeight: 700` em fonte que só tem 400 — o navegador faz faux-bold, que fica pior.

**Exemplo:** `"fontWeight": 800`

---

#### `fontStyle`

> **Tipo:** `"normal" | "italic"` | **Default:** `"normal"` | **Onde usar:** `text`, `button`

Estilo da fonte.

**Valores aceitos:** `"normal"` ou `"italic"`.

**Interage com:** `fontWeight`, `fontFamily`.

**Dica de design:** Use `italic` para subtítulos elegantes, citações, ou para destacar informações secundárias. Evite italic em headlines (reduz legibilidade e impacto).

**Erro comum:** Usar italic para texto longo — cansa a leitura.

**Exemplo:** `"fontStyle": "italic"`

---

#### `color`

> **Tipo:** `string` | **Default:** `"#000000"` | **Onde usar:** `text`, `button`

Cor do texto.

**Valores aceitos:** hex 6 dígitos (`#FF0000`), hex 8 dígitos com alpha (`#FF000080`), `rgba()`, `transparent`, nomes CSS básicos (`white`, `black`, `red`).

**Interage com:** `opacity` (opacity do elemento + alpha da cor se multiplicam). `shadows` (sombra renderizada com base na cor do texto). `palette` (use cores da paleta para consistência).

**Dica de design:**
- Contraste mínimo 4.5:1 entre texto e fundo (WCAG AA)
- Texto escuro sobre fundo claro: `#1A1A2E` (off-black, melhor que `#000`)
- Texto claro sobre fundo escuro: `#F8FAFC` (off-white, melhor que `#FFF`)
- Use cores da palette escolhida para consistência visual

**Erro comum:** `color: "#000000"` + fundo escuro → texto ilegível. Sempre verifique contraste.

**Exemplo:** `"color": "#F8FAFC"`

---

#### `textAlign`

> **Tipo:** `"left" | "center" | "right"` | **Default:** `"center"` | **Onde usar:** `text`, `button` (apenas `"center"` para button)

Alinhamento horizontal do texto dentro da caixa do elemento.

**Valores aceitos:** `"left"`, `"center"`, `"right"`. Em `button`, deve ser SEMPRE `"center"`.

**Interage com:** `width` (define a área onde o texto é alinhado). `textAlign: "center"` é ideal para CTAs e títulos centrais.

**Dica de design:**
- Banners horizontais (1920x1080): prefira `"left"` para headlines (escaneamos da esquerda)
- Posts quadrados (1080x1080): `"center"` funciona bem para mensagens curtas
- Stories (1080x1920): `"center"` é padrão
- Múltiplos textos no mesmo projeto devem ter alinhamento consistente

**Erro comum:** `button` com `textAlign` diferente de `"center"` — o sistema ignora e força center.

**Exemplo:** `"textAlign": "center"`

---

#### `lineHeight`

> **Tipo:** `number` | **Default:** `1.2` | **Onde usar:** `text`

Altura da linha (unitless — multiplicador do `fontSize`).

**Valores aceitos:** números positivos. `1.2` = 120% do fontSize. `1.5` = 150%.

**Interage com:** `fontSize` (lineHeight real = fontSize × lineHeight). `height` do elemento (altura total = lineHeight × número de linhas).

**Dica de design:**
- Títulos grandes (48-96px): `1.0` a `1.1` (compacto, moderno)
- Subtítulos: `1.2` a `1.3`
- Corpo/parágrafos: `1.5` a `1.6` (espaçado, legível)
- Botões: não se aplica (altura fixa)

**Erro comum:** `lineHeight: 1` em corpo de texto — linhas muito apertadas, ilegível.

**Exemplo:** `"lineHeight": 1.1`

---

#### `letterSpacing`

> **Tipo:** `number` | **Default:** `0` | **Onde usar:** `text`

Espaçamento entre letras (tracking) em pixels.

**Valores aceitos:** qualquer número. Negativo = letras mais próximas. Positivo = letras mais espaçadas.

**Interage com:** `fontSize` (letterSpacing é absoluto em px, não escala com fontSize). `fontWeight` (bold com tracking negativo é moderno).

**Dica de design:**
- Títulos grandes: `-1` a `-2` (aproximado, moderno)
- Subtítulos: `0` a `1`
- Texto em MAIÚSCULAS: `2` a `6` (melhora legibilidade)
- Detalhes/rodapé: `0` a `1`
- Tracking positivo em fontes display (Playfair Display, bodoni) realça elegância

**Erro comum:** `letterSpacing: -5` em texto pequeno — ilegível. Tracking negativo só funciona bem em fontes grandes (48px+).

**Exemplo:** `"letterSpacing": -1`

---

#### `wrap`

> **Tipo:** `"word" | "none"` (opcional) | **Default:** — | **Onde usar:** `text`

Comportamento de quebra de linha.

**Valores aceitos:** `"word"` (quebra automática na borda) ou `"none"` (sem quebra — texto ultrapassa a caixa).

**Interage com:** `width` (define onde a quebra ocorre). `TextAlign` (texto quebrado é alinhado conforme textAlign).

**Dica de design:** Sempre use `"word"` para textos que podem ser longos. Use `"none"` apenas quando tiver certeza que o texto cabe em uma linha e quer evitar quebra inesperada.

**Erro comum:** `wrap: "none"` + texto longo + `overflowHidden: true` no pai → texto cortado invisivelmente.

**Exemplo:** `"wrap": "word"`

---

### 3.3 Propriedades do Elemento `image`

Todas as propriedades base + as abaixo.

---

#### `src`

> **Tipo:** `string` | **Default:** `""` | **Onde usar:** `image`

Fonte da imagem. O sistema sanitiza automaticamente (remove markdown, converte Google Drive).

**Valores aceitos:**
- URL externa: `"https://exemplo.com/imagem.jpg"`
- Path relativo: `"/uploads/images/foto.png"`
- Base64: `"data:image/png;base64,..."`
- String vazia: `""` (renderiza placeholder)

**Interage com:** `borderRadius` (arredonda cantos). `vertices` + `pathData` (clip path personalizado). `filter` (aplica filtros na imagem).

**Dica de design:** Use imagens de alta qualidade (Unsplash, Pexels). Imagens de fundo devem ter resolução >= canvas. Prefira URLs públicas a base64 (base64 aumenta muito o tamanho do JSON).

**Erro comum:** URL quebrada ou inacessível → imagem não aparece. Sempre verifique se a URL está ativa.

**Exemplo:** `"src": "https://images.unsplash.com/photo-1451187580459-43490279c0fa"`

---

#### `borderRadius`

> **Tipo:** `number` | **Default:** `0` | **Onde usar:** `image`, `shape`, `container`, `button`

Arredondamento dos cantos em pixels.

**Valores aceitos:** 0 a 999 (999 = círculo/cápsula).

**Interage com:** `shapeType: "circle"` (precisa de borderRadius: 999 + width === height). `overflowHidden: true` no container pai (arredondamento combinado). `vertices` em image (clip path substitui o borderRadius visual).

**Dica de design:**
- Imagens de produto: `8-12px` (sutil)
- Avatar/perfil: `999` + `width === height` (circular)
- Cards: `12-16px`
- Botões: `8-12px` (pill: `50px`)
- Sempre usar borderRadius consistente no mesmo tipo de elemento (todos os cards com 12px)

**Erro comum:** `borderRadius: 999` sem `width === height` → elipse, não círculo.

**Exemplo:** `"borderRadius": 12`

---

#### `vertices`

> **Tipo:** `Vertex[]` | **Default:** `[]` | **Onde usar:** `image`, `path`

Lista de vértices que define um recorte personalizado (clip-path) na imagem, ou a forma do path.

**Valores aceitos:** Array de `Vertex`. Mínimo 3 vértices para formar polígono. Se vazio, a imagem é retangular.

**Interage com:** `pathData` (auto-gerado de vertices — vertices é a fonte da verdade). `src` (a imagem é recortada seguindo os vértices). `borderRadius` (não se aplica quando vertices está ativo).

**Dica de design:** Use para criar imagens com formato circular, hexagonal, ou formas orgânicas. 4 vértices "mirrored" com alças formam um círculo perfeito. 6 vértices "straight" formam um hexágono.

**Erro comum:** Editar `pathData` diretamente em vez de `vertices` — pathData é auto-gerado e será sobrescrito.

**Exemplo:** (vértices de círculo, ver exemplo completo na seção 8)

---

#### `pathData`

> **Tipo:** `string` | **Default:** `""` | **Onde usar:** `image`, `path`

String SVG `<path d="...">` gerada automaticamente a partir de `vertices`. Em `image`, usada para clip-path. Em `path`, define a forma vetorial.

**Valores aceitos:** string SVG path válida (ex: `"M 0 0 L 100 0 L 100 100 Z"`).

**Interage com:** `vertices` (pathData é derivado de vertices — vertices é a fonte da verdade).

**Dica de design:** Não edite pathData diretamente — edite `vertices` e pathData será recalculado.

**Erro comum:** pathData inconsistente com vertices — vertices tem precedência.

---

### 3.4 Propriedades do Elemento `shape`

Todas as propriedades base + as abaixo.

**Importante:** Shape é **apenas visual** — não tem `children` nem `overflowHidden`.

---

#### `shapeType`

> **Tipo:** `"rect" | "circle" | "triangle"` | **Default:** `"rect"` | **Onde usar:** `shape`

Forma geométrica do shape.

**Valores aceitos:** `"rect"` (retângulo), `"circle"` (círculo/elipse), `"triangle"` (triângulo via CSS clip-path).

**Interage com:** `borderRadius` (circle precisa de 999 + width === height). `width`, `height` (circle precisa de width === height para círculo perfeito. Triangle usa width como base).

**Dica de design:**
- `rect`: fundos, cards, barras, linhas decorativas
- `circle`: destaques, halos, glows, selos, bolhas decorativas
- `triangle`: setas, acentos, badges, tags
- Use `opacity` reduzida (0.05-0.2) para shapes decorativos de fundo

**Erro comum:** `shapeType: "circle"` sem `borderRadius: 999` ou `width !== height` → não renderiza como círculo.

**Exemplo:** `"shapeType": "circle"`

---

#### `backgroundColor`

> **Tipo:** `string` | **Default:** `"#3b82f6"` (shape), `"#f8fafc"` (container), `"#3b82f6"` (button) | **Onde usar:** `shape`, `container`, `button`

Cor de preenchimento ou gradiente. Aceita gradiente CSS `linear-gradient()`.

**Valores aceitos:** hex 6/8 dígitos, `rgba()`, `transparent`, nomes CSS, ou `"linear-gradient(angle, color1, color2, ...)"`.

**Interage com:** `opacity` (opacity do elemento + alpha da cor se multiplicam). `shadows` (sombra renderizada sobre o fundo). `blendMode` (mesclagem da cor com o que está atrás). `backdropFilter` (efeito vidro com bg transparente).

**Dica de design:**
- Fundos sólidos: use cor da palette (`backgroundColor: "#1A1A2E"`)
- Gradientes: `"linear-gradient(135deg, #667eea, #764ba2)"`
- Overlays: `"linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.7) 100%)"`
- Glassmorphism: `"rgba(255,255,255,0.1)"` + backdropFilter
- Botão ghost/outline: `"transparent"` + `borderWidth: 2`

**Erro comum:** Usar `backgroundColor` com gradiente em elemento que não suporta (text, image, path). O gradiente em button cria botão com visual rico.

**Exemplo:** `"backgroundColor": "linear-gradient(135deg, #0F0F1A 0%, #1A1A2E 100%)"`

---

#### `borderWidth`

> **Tipo:** `number` | **Default:** `0` (shape, button), `1` (container) | **Onde usar:** `shape`, `container`, `button`

Espessura da borda em pixels.

**Valores aceitos:** 0+ (0 = sem borda).

**Interage com:** `borderColor`, `borderStyle`, `borderRadius` (a borda segue o arredondamento).

**Dica de design:**
- Container sutil: `1px` com `borderColor: "#E2E8F0"`
- Botão outline: `2px` com `borderColor` igual à cor do texto
- Destaque: `2-3px` com cor de accent
- Shape decorativo: `0` (sem borda) na maioria dos casos

**Erro comum:** `borderWidth: 1` sem definir `borderStyle` (default é "solid", funciona) ou `borderColor` (default "#000000" — pode ser agressivo).

**Exemplo:** `"borderWidth": 2`

---

#### `borderColor`

> **Tipo:** `string` | **Default:** `"#000000"` | **Onde usar:** `shape`, `container`, `button`

Cor da borda.

**Valores aceitos:** hex, rgba, transparent, nomes CSS.

**Interage com:** `borderWidth` (só aparece se > 0). `borderStyle` (estilo da borda).

**Dica de design:** Em vez de `#000` (agressivo), use `#1A1A2E`, `#E2E8F0` (sutil) ou `rgba(255,255,255,0.2)` (borda clara sobre fundo escuro).

**Erro comum:** `borderColor: "#000000"` em elemento claro — borda muito agressiva.

**Exemplo:** `"borderColor": "#E2E8F0"`

---

#### `borderStyle`

> **Tipo:** `"solid" | "dashed" | "dotted"` | **Default:** `"solid"` | **Onde usar:** `shape`, `container`, `button`

Estilo visual da borda.

**Valores aceitos:** `"solid"` (contínua), `"dashed"` (tracejada), `"dotted"` (pontilhada).

**Interage com:** `borderWidth`, `borderColor`.

**Dica de design:** `dashed` para elementos de destaque ou promoções. `dotted` para fins decorativos. `solid` para 95% dos casos.

**Erro comum:** `borderStyle: "dashed"` com `borderWidth: 1` — traços muito pequenos, quase invisíveis. Use `2px+` para dashed/dotted.

**Exemplo:** `"borderStyle": "dashed"`

---

### 3.5 Propriedades do Elemento `container`

Todas as propriedades base + as abaixo.

---

#### `children`

> **Tipo:** `string[]` | **Default:** `[]` | **Onde usar:** `container`, `group`

Lista de IDs dos elementos filhos. O container agrupa visualmente seus filhos (fundo, borda, padding compartilhados).

**Valores aceitos:** Array de strings que correspondem a `id` de outros elementos em `elements[]`.

**Interage com:** `overflowHidden` (corta filhos que ultrapassam). `padding` (espaço interno). `backgroundColor` (fundo compartilhado).

**Dica de design:** Container de clipping (`elements[0]`) deve listar TODOS os elementos em children. Containers visuais (cards) listam apenas os elementos que pertencem àquele card.

**Erro comum:** IDs órfãos em `children` (que não existem em `elements[]`) — causam erro no carregamento.

**Exemplo:** `"children": ["txt_titulo", "txt_subtitulo", "btn_cta"]`

---

#### `overflowHidden`

> **Tipo:** `boolean` | **Default:** `false` | **Onde usar:** `container`

Se `true`, conteúdo que extrapola as dimensões do container é cortado (CSS `overflow: hidden`).

**Valores aceitos:** `true` ou `false`.

**Interage com:** `borderRadius` (corte acompanha o arredondamento). `children` (apenas elementos listados em children são afetados).

**Dica de design:** OBRIGATÓRIO no container de clipping (`elements[0]`). Útil para criar máscaras de arredondamento em imagens. Containers visuais simples (cards) geralmente não precisam.

**Erro comum:** Esquecer `overflowHidden: true` no container de clipping — elementos vazam pelas bordas do canvas.

**Exemplo:** `"overflowHidden": true`

---

#### `padding`

> **Tipo:** `number` | **Default:** `20` | **Onde usar:** `container`

Espaçamento interno uniforme (mesmo valor para todos os 4 lados) em pixels.

**Valores aceitos:** qualquer número >= 0.

**Interage com:** `children` (os filhos respeitam o padding visualmente, mas coordenadas continuam absolutas). `backgroundColor` (padding tem a cor de fundo).

**Dica de design:**
- Cards: 24-32px
- Container de clipping: 0 (não deve ter padding)
- Container com texto: 20-40px
- Padding é a principal ferramenta de "respiração" visual

**Erro comum:** `padding: 20` no container de clipping — desnecessário (deve ser 0). Coordenadas absolutas dos filhos não consideram padding do pai.

**Exemplo:** `"padding": 24`

---

### 3.6 Propriedades do Elemento `button`

Todas as propriedades base + as abaixo.

**Nota:** `button` compartilha várias props com `text` e `shape`. O texto do botão é SEMPRE centralizado (`textAlign: "center"`).

---

#### `content`

(Mesmo que `text.content`, ver seção 3.2)

**Dica de design para botões:**
- CTAs eficazes: verbo no imperativo + benefício → "Compre Agora", "Solicite Demonstração", "Garanta o Seu"
- Botão secundário/outline: "Saiba Mais", "Ver Catálogo", "Fale Conosco"
- 2-4 palavras no máximo
- Use → ou seta para indicar ação: `"Compre Agora →"`

**Exemplo:** `"content": "Solicite uma Demonstração →"`

---

#### `fontFamily`, `fontSize`, `fontWeight`, `color`

(Mesmo que `text.*`, ver seção 3.2)

**Dica de design para botões:**
- `fontSize`: 16-22px (18px é o padrão ideal)
- `fontWeight`: 600-700 (semibold ou bold para destaque)
- `color`: branco (`#FFFFFF`) em botões com fundo escuro/vibrante. Cor primária em botões outline

---

#### `backgroundColor`

(Mesmo que `shape.backgroundColor`, ver seção 3.4)

**Dica de design para botões:**
- Primário: cor de accent ou primary da palette
- Outline: `"transparent"` + `borderWidth: 2` + `borderColor` igual à cor do texto
- Premium: gradiente `"linear-gradient(135deg, #F59E0B, #D97706)"`
- CTA: cor vibrante chamativa (rosa, laranja, vermelho)

**Exemplo:** `"backgroundColor": "linear-gradient(135deg, #3B82F6, #1D4ED8)"`

---

#### `textAlign`

> **Tipo:** `"center"` | **Default:** `"center"` | **Onde usar:** `button`

**SEMPRE `"center"`.** O texto do botão é centralizado vertical e horizontalmente por padrão.

**Erro comum:** Tentar definir `textAlign: "left"` em botão — o sistema força "center".

**Exemplo:** `"textAlign": "center"`

---

### 3.7 Propriedades do Elemento `group`

Todas as propriedades base + as abaixo.

**Importante:** `group` é **apenas agrupamento lógico** — não tem representação visual própria. Não renderiza fundo, borda ou padding.

---

#### `children`

(Mesmo que `container.children`, ver seção 3.5)

**Dica de design:** Use `group` para mover/rotacionar múltiplos elementos como um bloco. Para agrupamento VISUAL (com fundo, borda), use `container`.

**Erro comum:** Usar `group` pensando que vai criar um card visual — use `container` para isso.

---

### 3.8 Propriedades do Elemento `path`

Todas as propriedades base + as abaixo.

**Importante:** `path` é puramente visual (fill + stroke). **Não** possui `children`, `overflowHidden`. **Não** serve para recortar outros elementos.

---

#### `pathData`

(Mesmo que `image.pathData`, ver seção 3.3)

**Valores aceitos:** String SVG path válida. Ex: `"M 0 0 L 100 0 L 100 100 Z"` (triângulo reto).

**Interage com:** `vertices` (pathData é derivado de vertices). `fillColor`, `strokeColor`, `strokeWidth` (estilo visual do path).

**Dica de design:** pathData é auto-gerado de vertices. Edite vertices para modificar a forma.

---

#### `fillColor`

> **Tipo:** `string` | **Default:** `"transparent"` | **Onde usar:** `path`

Cor de preenchimento interno do path.

**Valores aceitos:** hex, rgba, transparent, nomes CSS.

**Interage com:** `strokeColor`, `strokeWidth` (borda + preenchimento). `shadows` (renderizado como drop-shadow).

**Dica de design:** Use `"transparent"` para criar paths com apenas contorno (stroke). Use cor sólida para formas preenchidas.

**Erro comum:** `fillColor: "transparent"` sem `strokeColor` definido → path invisível.

**Exemplo:** `"fillColor": "#3b82f6"`

---

#### `strokeColor`

> **Tipo:** `string` | **Default:** `"#000000"` | **Onde usar:** `path`

Cor do contorno do path.

**Valores aceitos:** hex, rgba, nomes CSS.

**Interage com:** `strokeWidth` (espessura). `fillColor` (preenchimento interno).

**Dica de design:** Prefira `#1A1A2E` a `#000000` para contornos menos agressivos. Combine com `fillColor: "transparent"` para outlines.

---

#### `strokeWidth`

> **Tipo:** `number` | **Default:** `2` | **Onde usar:** `path`

Espessura do contorno em pixels.

**Valores aceitos:** números positivos.

**Interage com:** `strokeColor`, `fillColor`.

**Dica de design:** 1-2px para linhas sutis, 3-5px para destaques.

**Exemplo:** `"strokeWidth": 3`

---

### 3.9 Vertex — Propriedades de Vértice

Cada vértice define um ponto na forma do path ou clip-path da imagem.

---

#### `x`, `y`

> **Tipo:** `number` | **Onde usar:** vértice de `path` ou `image.vertices`

Posição do vértice **relativa ao elemento** (não ao canvas). O ponto (0,0) é o canto superior esquerdo do elemento.

**Valores aceitos:** qualquer número, normalmente dentro de `[0, width]` e `[0, height]` do elemento.

**Interage com:** `type`, `handleIn`, `handleOut` (definem a curva no ponto).

**Dica de design:** Para círculo, use 4 vértices nos pontos cardeais (topo, direita, baixo, esquerda) com handles mirrorados.

---

#### `type`

> **Tipo:** `"straight" | "mirrored" | "asymmetric"` | **Onde usar:** vértice

Tipo de conexão do vértice com os adjacentes.

**Valores aceitos:**
- `"straight"`: linha reta (ignora handles)
- `"mirrored"`: curva bezier simétrica (handles espelhados)
- `"asymmetric"`: curva bezier com handles independentes

**Interage com:** `handleIn`, `handleOut` (obrigatórios se type não for "straight").

**Dica de design:** Use `"straight"` para polígonos (triângulo, hexágono). Use `"mirrored"` para círculos e curvas suaves.

---

#### `handleIn`, `handleOut`

> **Tipo:** `{ x: number, y: number }` (opcional) | **Onde usar:** vértice com type `"mirrored"` ou `"asymmetric"`

Alças de controle bezier. `handleIn` controla a curva que CHEGA no vértice. `handleOut` controla a curva que SAI.

**Valores aceitos:** objetos com `x` e `y` (coordenadas relativas à posição do vértice).

**Interage com:** `type` (mirrored exige distâncias iguais de handleIn e handleOut ao vértice).

**Dica de design:** Para curvas suaves, prefira `"mirrored"`. Para formas orgânicas irregulares, use `"asymmetric"`.

---

### 3.10 ShadowDef — Propriedades de Sombra

Cada item do array `shadows[]` no elemento.

---

#### `color`

> **Tipo:** `string` | **Default:** obrigatório

Cor da sombra. Aceita hex, rgba, transparent.

**Dica de design:** Sombras realistas usam preto com alpha baixo: `rgba(0,0,0,0.15)` a `rgba(0,0,0,0.3)`. Para glow, use a mesma cor do elemento com alpha: `rgba(233,69,96,0.4)`.

**Exemplo:** `"color": "rgba(0,0,0,0.2)"`

---

#### `blur`

> **Tipo:** `number` | **Onde usar:** toda sombra

Raio do desfoque da sombra em pixels. **Se 0, a sombra não é renderizada.**

**Valores aceitos:** qualquer número >= 0.

**Dica de design:** 4-8px = sutil, 16px = médio, 24-32px = forte/glow. Blur > 32px tende a poluir visualmente.

**Erro comum:** `blur: 0` → sombra simplesmente não aparece.

**Exemplo:** `"blur": 16`

---

#### `offsetX`, `offsetY`

> **Tipo:** `number` | **Default:** `0`

Deslocamento da sombra. Positivo = direita/baixo. Negativo = esquerda/cima.

**Dica de design:** Sombras naturais têm offsetY positivo (luz vem de cima). Glow usa offsetX:0, offsetY:0.

**Exemplo:** `"offsetX": 0, "offsetY": 4`

---

#### `inset`

> **Tipo:** `boolean` (opcional) | **Default:** `false`

Se `true`, sombra interna (inset). **Não funciona** em `drop-shadow()` (path e image com clip path).

**Dica de design:** Use inset para efeito de relevo/entalhe em cards.

---

#### `spread`

> **Tipo:** `number` (opcional) | **Default:** `0`

Espalhamento da sombra. Positivo = expande. Negativo = encolhe. **Não funciona** em `drop-shadow()` (path e image com clip path).

**Dica de design:** Spread negativo pode criar bordas mais nítidas na sombra.

---

### 3.11 FilterProps — Propriedades de Filtro

Usado em `filter` e `backdropFilter`. Cada propriedade é opcional.

---

#### `blur`

> **Tipo:** `number` (opcional) | **Efeito:** desfoque gaussiano em px

**Valores:** qualquer número >= 0. Ex: `10` = desfoque de 10px.

**Dica de design:** `blur: 10` em imagem de fundo + texto sobreposto = profundidade. `blur: 2-5` em backdropFilter = glassmorphism sutil.

---

#### `brightness`

> **Tipo:** `number` (opcional) | **Efeito:** brilho (percentual). **Default:** `100` (normal)

**Valores:** 0-200+. CRÍTICO: `0` = invisível/preto. `100` = normal. `50` = metade do brilho (escurece). `150` = 50% mais brilhante.

**Dica de design:** Escurecer imagem de fundo para legibilidade: `brightness: 60` (60% do brilho original). Combinar com `contrast: 120` para manter vivacidade.

**Erro comum CRÍTICO:** `brightness: 0` → elemento fica completamente preto/invisível.

---

#### `contrast`

> **Tipo:** `number` (opcional) | **Efeito:** contraste (percentual). **Default:** `100` (normal)

**Valores:** 0-200+. `100` = normal. `150` = 50% mais contraste.

**Dica de design:** Contraste levemente elevado (`110-120`) em imagens de fundo pode melhorar a aparência. Combinado com brightness reduzido, mantém a imagem legível sob texto.

---

#### `grayscale`

> **Tipo:** `number` (opcional) | **Efeito:** escala de cinza (0 a 1)

**Valores:** `0` (colorido) a `1` (preto e branco total).

**Dica de design:** Use `1` para fotos em P&B elegantes. Use `0.5` para efeito dessaturado sutil.

---

## 4. Guia de Interação entre Propriedades

### 4.1 Renderização de Sombras por Tipo

| Tipo de elemento | CSS usado | inset | spread | Funciona? |
|---|---|---|---|---|
| `text` | `text-shadow` | Ignorado | ✅ | Ambos funcionam |
| `path` | `filter: drop-shadow()` | ❌ Não | ❌ Não | Inset e spread ignorados |
| `image` com `pathData` | `filter: drop-shadow()` | ❌ Não | ❌ Não | Inset e spread ignorados |
| `shape`, `container`, `button`, `image` (sem pathData) | `box-shadow` | ✅ | ✅ | Tudo funciona |

### 4.2 Glassmorphism (Fórmula Completa)

```json
{
  "backgroundColor": "rgba(255,255,255,0.1)",  // Semitransparente — necessário
  "backdropFilter": { "blur": 12 },             // Desfoque do conteúdo atrás
  "borderWidth": 1,
  "borderColor": "rgba(255,255,255,0.2)",      // Borda translúcida
  "borderRadius": 16                            // Arredondamento essencial
}
```

**Pré-requisitos:** Precisa de conteúdo visual atrás (imagem, gradiente) para o efeito aparecer. Não funciona se não houver nada atrás do elemento.

### 4.3 Transform Order (CSS)

A ordem de aplicação das transformações é SEMPRE:
1. `scale` → 2. `rotate` (`rotation`) → 3. `skewX` → 4. `skewY`

```css
transform: scale(N) rotate(Ndeg) skewX(Ndeg) skewY(Ndeg);
```

### 4.4 Gradientes

Funcionam APENAS em `backgroundColor` de: `shape`, `container`, `button`.

Sintaxe suportada:
```
linear-gradient(angle, color1, color2, ...)
```

Exemplos:
```json
// Gradiente diagonal (mais comum)
"backgroundColor": "linear-gradient(135deg, #667eea, #764ba2)"

// Overlay gradiente (transparente → escuro)
"backgroundColor": "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.7) 100%)"

// Gradiente com 3+ cores
"backgroundColor": "linear-gradient(90deg, #FF0000, #00FF00, #0000FF)"
```

### 4.5 Círculo Perfeito

```json
{
  "shapeType": "circle",
  "borderRadius": 999,
  "width": 300,
  "height": 300                // width === height é OBRIGATÓRIO
}
```

### 4.6 Vertex Clip-Path em Imagem

Quando `image.vertices` tem 3+ pontos, a imagem é recortada. O pathData (SVG) é auto-gerado.

### 4.7 Container de Clipping vs. Container Visual

| Característica | Container de Clipping (elements[0]) | Container Visual (card) |
|---|---|---|
| `overflowHidden` | `true` (OBRIGATÓRIO) | Opcional |
| `backgroundColor` | `"transparent"` | Cor ou gradiente |
| `padding` | `0` | 20-40px |
| `borderWidth` | `0` | 0-1px |
| `locked` | `true` | `false` |
| Propósito | Máscara de corte do canvas | Card visual com fundo |

---

## 5. Propriedades do Sistema de Design

### 5.1 Palette

```json
{
  "id": "tecnologia",          // Identificador único
  "name": "Tecnologia",        // Nome visível
  "primary": "#0F172A",        // Cor primária (elementos principais, fundos)
  "secondary": "#1E293B",      // Cor secundária (variação)
  "accent": "#3B82F6",         // Cor de destaque (CTAs, highlights)
  "text": "#F8FAFC",           // Cor do texto (sobre fundo escuro)
  "background": "#020617"      // Cor de fundo (canvas bg)
}
```

#### Paletas Embutidas

| id | primary | secondary | accent | text | background | Estilo |
|---|---|---|---|---|---|---|
| `luxo` | `#1A1A2E` | `#16213E` | `#E94560` | `#FFFFFF` | `#0F0F1A` | Escuro + dourado/vermelho |
| `tecnologia` | `#0F172A` | `#1E293B` | `#3B82F6` | `#F8FAFC` | `#020617` | Dark blue + azul vibrante |
| `saude` | `#059669` | `#34D399` | `#F59E0B` | `#FFFFFF` | `#ECFDF5` | Verde + dourado |
| `advocacia` | `#1E3A5F` | `#2D5F8A` | `#C9A84C` | `#F8FAFC` | `#F8FAFC` | Azul escuro + dourado |
| `imobiliaria` | `#2D1B00` | `#5C3D00` | `#C9A84C` | `#F8FAFC` | `#FFFBEB` | Marrom + dourado |
| `marketing` | `#DB2777` | `#EC4899` | `#F97316` | `#FFFFFF` | `#FFF7ED` | Rosa + laranja |

**Como usar:** Adicione `"palette": { "id": "tecnologia" }` ao project JSON. As cores são injetadas como variáveis CSS (`--color-primary`, etc.).

### 5.2 Text Presets

| id | fontSize | fontWeight | fontFamily | lineHeight | letterSpacing | Uso |
|---|---|---|---|---|---|---|
| `titulo` | 64 | 700 | Inter | 1.2 | -1 | Headline principal |
| `subtitulo` | 32 | 600 | Inter | 1.3 | 0 | Subtítulo/seções |
| `paragrafo` | 18 | 400 | Inter | 1.6 | 0 | Corpo do texto |
| `chamada` | 24 | 500 | Inter | 1.4 | 0.5 | Chamada/destaque |
| `rodape` | 14 | 400 | Inter | 1.4 | 0 | Rodapé/notas |

```json
// Como usar os valores do preset:
{ "fontSize": 64, "fontWeight": 700, "fontFamily": "Inter", "lineHeight": 1.2, "letterSpacing": -1 }
```

### 5.3 Button Presets

| id | fontSize | fontWeight | color | backgroundColor | borderRadius | Estilo |
|---|---|---|---|---|---|---|
| `btn-primary` | 16 | 600 | `#FFFFFF` | `#3B82F6` | 8 | Azul sólido |
| `btn-secondary` | 16 | 600 | `#3B82F6` | `transparent` | 8 | Outline azul |
| `btn-premium` | 16 | 700 | `#FFFFFF` | `linear-gradient(135deg, #F59E0B, #D97706)` | 12 | Gradiente dourado |
| `btn-cta` | 18 | 700 | `#FFFFFF` | `#E94560` | 50 | Rosa pill |

```json
// Exemplo: btn-cta
{ "fontSize": 18, "fontWeight": 700, "color": "#FFFFFF", "backgroundColor": "#E94560", "borderRadius": 50 }
```

### 5.4 Shadow Presets

| id | shadows | Efeito |
|---|---|---|
| `shadow-none` | `[]` | Sem sombra |
| `shadow-light` | `[{color:"rgba(0,0,0,0.15)", blur:8, offsetY:2}]` | Leve |
| `shadow-medium` | `[{color:"rgba(0,0,0,0.2)", blur:16, offsetY:4}]` | Médio |
| `shadow-strong` | `[{color:"rgba(0,0,0,0.25)", blur:32, offsetY:8}]` | Forte |

### 5.5 Border Presets

| id | borderRadius | borderWidth | borderStyle |
|---|---|---|---|
| `border-straight` | 0 | 1 | solid |
| `border-rounded` | 12 | 1 | solid |
| `border-circular` | 999 | 1 | solid |

### 5.6 CustomFont

| Propriedade | Tipo | Descrição |
|---|---|---|
| `id` | string | Identificador único |
| `name` | string | Nome da fonte (usado em `fontFamily`) |
| `url` | string | URL do arquivo da fonte |
| `format` | `"ttf"` \| `"otf"` \| `"woff"` \| `"woff2"` | Formato do arquivo |

```json
{ "id": "font_minha_fonte", "name": "MinhaFonte", "url": "/uploads/fonts/minha-fonte.ttf", "format": "ttf" }
```

### 5.7 Formatos de Cor Suportados

| Formato | Exemplo | Descrição |
|---|---|---|
| Hex 6 dígitos | `#FF0000` | RGB sem alpha |
| Hex 8 dígitos | `#FF000080` | RGB com alpha (80 = 50%) |
| RGBA | `rgba(255,0,0,0.5)` | RGB com alpha explícito |
| Transparente | `transparent` | Equivalente a `rgba(0,0,0,0)` |
| Nome CSS básico | `white`, `black`, `red` | Apenas cores básicas |

**Regra de thumb:** Use `opacity` para transparência geral (elemento + sombras + filhos). Use alpha na cor (rgba/hex8) para transparência apenas no preenchimento.

### 5.8 Blend Modes

| Valor | Efeito | Uso típico |
|---|---|---|
| `"normal"` | Padrão | Elementos normais |
| `"multiply"` | Escurece | Overlays de sombra, texturas |
| `"screen"` | Clareia | Glows, realces, iluminação |
| `"overlay"` | Aumenta contraste | Efeitos criativos em imagens |
| `"darken"` | Pixel mais escuro | Composições |
| `"lighten"` | Pixel mais claro | Composições |
| `"color-dodge"` | Clareia fundo | Efeitos de luz |
| `"color-burn"` | Escurece fundo | Efeitos de sombra |

---

## 6. Guia por Plataforma

### 6.1 Instagram Post (1080×1080)

**Canvas:** `{ "width": 1080, "height": 1080 }`

**Estratégia:**
- Visual forte e limpo — a peça precisa parar o scroll em 0.5s
- Headline curta (3-5 palavras), 56-64px bold
- Imagem ocupando 50-60% do espaço se for produto
- CTA no terço inferior
- Espaço negativo essencial

**Padrão de propriedades:**
```json
// Headline
{ "fontSize": 64, "fontWeight": 700, "textAlign": "center", "letterSpacing": -1, "lineHeight": 1.1 }

// Subtítulo
{ "fontSize": 24, "fontWeight": 400, "opacity": 0.8, "textAlign": "center", "letterSpacing": 0.5 }

// CTA
{ "fontSize": 18, "fontWeight": 700, "borderRadius": 50, "textAlign": "center" }
```

### 6.2 Instagram Feed Vertical (1080×1350)

**Canvas:** `{ "width": 1080, "height": 1350 }`

**Estratégia:** Mais espaço vertical. Layout pode ser split: 40% imagem + 60% texto, ou imagem full + texto sobreposto na parte inferior.

### 6.3 Instagram Story (1080×1920)

**Canvas:** `{ "width": 1080, "height": 1920 }`

**Estratégia:**
- Vertical, texto grande centralizado, UMA mensagem
- Headline 72-96px bold centralizada
- Fundo gradiente ou imagem escurecida (brightness 50-60%)
- CTA no terço inferior acessível ao polegar

**Padrão de propriedades:**
```json
// Headline grande vertical
{ "fontSize": 80, "fontWeight": 800, "textAlign": "center", "lineHeight": 1.0, "letterSpacing": -2 }

// Subtítulo
{ "fontSize": 28, "fontWeight": 300, "opacity": 0.85, "textAlign": "center", "letterSpacing": 2 }

// CTA (no terço inferior)
{ "fontSize": 20, "fontWeight": 700, "borderRadius": 50, "width": 500, "height": 72, "x": 290, "y": 1400 }
```

### 6.4 Facebook Banner (1200×628)

**Canvas:** `{ "width": 1200, "height": 628 }`

**Estratégia:**
- Proporção horizontal 1.91:1
- Headline + CTA são protagonistas
- Split layout 50/50 ou imagem de fundo + texto sobreposto
- Padding mínimo 40px nas bordas

**Padrão de propriedades:**
```json
// Headline esquerda
{ "fontSize": 44, "fontWeight": 700, "textAlign": "left", "letterSpacing": -1 }

// Corpo
{ "fontSize": 18, "fontWeight": 400, "opacity": 0.8, "textAlign": "left", "lineHeight": 1.5 }
```

### 6.5 Hero Desktop (1920×1080)

**Canvas:** `{ "width": 1920, "height": 1080 }`

**Estratégia:**
- Grande, imponente, hierarquia horizontal (esquerda → direita)
- Imagem de fundo com overlay escuro
- Headline 64-72px bold à esquerda
- CTA com glow/shadow

**Padrão de propriedades:**
```json
// Imagem de fundo
{ "width": 1920, "height": 1080, "filter": { "brightness": 60, "contrast": 120 } }

// Headline esquerda
{ "fontSize": 72, "fontWeight": 800, "textAlign": "left", "letterSpacing": -2, "lineHeight": 1.1, "x": 100, "y": 260, "width": 900 }

// Subtítulo
{ "fontSize": 22, "fontWeight": 400, "opacity": 0.75, "textAlign": "left", "x": 100, "y": 400, "width": 780 }

// CTA
{ "fontSize": 18, "fontWeight": 600, "borderRadius": 12, "x": 100, "y": 540, "width": 380, "height": 64, "shadows": [{ "color": "rgba(59,130,246,0.4)", "blur": 24, "offsetY": 8 }] }
```

---

## 7. Anti-Patterns por Propriedade

| Propriedade | ❌ Erro comum | ✅ Correto |
|---|---|---|
| `filter.brightness` | `0` (invisível) | Omita ou use `100` |
| `filter.contrast` | `0` | Omita ou use `100` |
| `button.textAlign` | `"left"` | `"center"` (sempre) |
| `fontFamily` | Omitir | Sempre definir |
| `x`, `y` | Coordenadas relativas ao container pai | SEMPRE absolutas ao canvas |
| `children` (container/group) | ID que não existe em `elements[]` | IDs válidos |
| `shape` com `children` | Tentar adicionar filhos | Shape não tem children |
| `path` com `children` | Tentar adicionar filhos | Path não tem children |
| `overflowHidden` no container clip | `false` ou omitido | `true` (OBRIGATÓRIO) |
| `elements[0]` | Não ser container de clipping | `container` com `overflowHidden: true` |
| `shadows` | Formato plano legado (`shadowColor`, etc.) | Formato array `shadows: ShadowDef[]` |
| `image.vertices` | Editar `pathData` em vez de `vertices` | Editar `vertices` (fonte da verdade) |
| `borderColor` | `"#000000"` em elemento claro | `"#1A1A2E"` ou `"#E2E8F0"` ou `rgba()` |
| `opacity` | Usar para transparência parcial de cor | Usar alpha na cor (`rgba`/`#RRGGBBAA`) |
| `backgroundColor` em botão | Omitir | Sempre definir (mesmo que `"transparent"`) |
| `letterSpacing` em texto pequeno | `-5` em fontSize 14px | Apenas valores negativos em fontes 48px+ |
| `shapeType: "circle"` | `borderRadius` diferente de 999 | `borderRadius: 999` + `width === height` |
| `wrap` | `"none"` em texto longo | `"word"` para texto com quebra |
| `rotation` no container clip | Rotacionar | Não rotacionar (deve ficar 0) |
| `locked` no container clip | `false` | `true` |
| `padding` no container clip | > 0 | `0` |
| `backgroundColor` no container clip | Cor sólida | `"transparent"` |
| `blendMode` | Usar sem conteúdo atrás | Só funciona se houver elemento atrás |
| `backdropFilter` | Usar sem bg transparente | Requer `backgroundColor` com alpha |
| `shadow.spread` | Usar em path | Não funciona (path usa drop-shadow) |
| `shadow.inset` | Usar em text ou path | Text ignora, path não suporta |
| `customCSS` | Usar para props nativas | Usar apenas como escape |
| `content` | HTML tags | Texto plano apenas |
| Imagem `src` | URL quebrada | URL pública acessível |

---

## 8. Exemplos Completos Anotados

### Exemplo 1: Banner Promocional — Dark Premium (1080×1080)

Paleta: `marketing` (fundo claro com rosa vibrante). Este exemplo inverte para fundo escuro + dourado.

```json
{
  "id": "proj_banner_premium",
  "name": "Banner Premium Escuro",
  "canvas": { "width": 1080, "height": 1080 },
  "elements": [
    {
      "id": "container_clip",
      "type": "container",
      "x": 0, "y": 0, "width": 1080, "height": 1080,
      "rotation": 0, "zIndex": 0, "opacity": 1, "visible": true, "locked": true,
      "children": ["shape_fundo", "shape_glow", "img_produto", "shape_linha", "txt_headline", "txt_descricao", "btn_cta"],
      "overflowHidden": true,
      "backgroundColor": "transparent", "borderRadius": 0, "borderWidth": 0,
      "borderColor": "#000000", "borderStyle": "solid", "padding": 0
    },
    {
      "id": "shape_fundo",
      "type": "shape", "shapeType": "rect",
      "backgroundColor": "linear-gradient(135deg, #0F0F1A 0%, #1A1A2E 50%, #16213E 100%)",
      "x": 0, "y": 0, "width": 1080, "height": 1080,
      "rotation": 0, "zIndex": 1, "opacity": 1, "visible": true, "locked": false,
      "borderRadius": 0, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid"
    },
    {
      "id": "shape_glow",
      "type": "shape", "shapeType": "circle",
      "backgroundColor": "#C9A84C",
      "x": -200, "y": -200, "width": 600, "height": 600,
      "rotation": 0, "zIndex": 2, "opacity": 0.08, "visible": true, "locked": false,
      "borderRadius": 999, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid",
      "blendMode": "screen"
    },
    {
      "id": "img_produto",
      "type": "image",
      "src": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
      "x": 340, "y": 120, "width": 400, "height": 400,
      "rotation": 0, "zIndex": 5, "opacity": 1, "visible": true, "locked": false,
      "borderRadius": 0,
      "pathData": "M 200 0 C 310 0, 400 90, 400 200 C 400 310, 310 400, 200 400 C 90 400, 0 310, 0 200 C 0 90, 90 0, 200 0 Z",
      "vertices": [
        { "x": 200, "y": 0, "type": "mirrored", "handleOut": { "x": 310, "y": 0 }, "handleIn": { "x": 90, "y": 0 } },
        { "x": 400, "y": 200, "type": "mirrored", "handleIn": { "x": 400, "y": 90 }, "handleOut": { "x": 400, "y": 310 } },
        { "x": 200, "y": 400, "type": "mirrored", "handleIn": { "x": 310, "y": 400 }, "handleOut": { "x": 90, "y": 400 } },
        { "x": 0, "y": 200, "type": "mirrored", "handleIn": { "x": 0, "y": 310 }, "handleOut": { "x": 0, "y": 90 } }
      ]
    },
    {
      "id": "shape_linha",
      "type": "shape", "shapeType": "rect",
      "backgroundColor": "#C9A84C",
      "x": 440, "y": 550, "width": 200, "height": 2,
      "rotation": 0, "zIndex": 6, "opacity": 0.5, "visible": true, "locked": false,
      "borderRadius": 0, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid"
    },
    {
      "id": "txt_headline",
      "type": "text",
      "content": "PREMIUM",
      "x": 140, "y": 580, "width": 800, "height": 100,
      "rotation": 0, "zIndex": 10, "opacity": 1, "visible": true, "locked": false,
      "fontFamily": "Playfair Display",
      "fontSize": 80, "fontWeight": 700, "fontStyle": "normal",
      "color": "#C9A84C",
      "textAlign": "center", "lineHeight": 1.1, "letterSpacing": 8, "wrap": "word"
    },
    {
      "id": "txt_descricao",
      "type": "text",
      "content": "Coleção exclusiva com design premium",
      "x": 190, "y": 690, "width": 700, "height": 40,
      "rotation": 0, "zIndex": 10, "opacity": 0.6, "visible": true, "locked": false,
      "fontFamily": "Inter",
      "fontSize": 18, "fontWeight": 300, "fontStyle": "italic",
      "color": "#CBD5E1",
      "textAlign": "center", "lineHeight": 1.5, "letterSpacing": 1, "wrap": "word"
    },
    {
      "id": "btn_cta",
      "type": "button",
      "content": "Descubra Agora",
      "x": 340, "y": 780, "width": 400, "height": 64,
      "rotation": 0, "zIndex": 10, "opacity": 1, "visible": true, "locked": false,
      "fontFamily": "Inter",
      "fontSize": 18, "fontWeight": 600,
      "color": "#0F0F1A",
      "backgroundColor": "linear-gradient(135deg, #C9A84C, #DAA520)",
      "borderRadius": 50, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid",
      "textAlign": "center",
      "shadows": [{ "color": "rgba(201,168,76,0.3)", "blur": 24, "offsetX": 0, "offsetY": 8 }]
    }
  ],
  "palette": { "id": "luxo" }
}
```

**Por que cada escolha:**
- `shape_fundo` com gradiente 135deg em 3 stops → profundidade visual sem imagem
- `shape_glow` círculo com `blendMode: "screen"` e `opacity: 0.08` → halo sutil no canto
- `img_produto` com 4 vértices mirrorados → moldura circular sem precisar de container
- `shape_linha` → separador visual dourado entre imagem e texto
- `txt_headline` com Playfair Display + tracking 8 → elegância de marca de luxo
- `txt_descricao` com italic + opacity 0.6 → secundário sem competir
- `btn_cta` com gradiente dourado + shadow glow → CTA que se destaca

---

### Exemplo 2: Story Instagram — Marketing/Moda (1080×1920)

```json
{
  "id": "proj_story_marketing",
  "name": "Nova Coleção Story",
  "canvas": { "width": 1080, "height": 1920 },
  "elements": [
    {
      "id": "container_clip",
      "type": "container",
      "x": 0, "y": 0, "width": 1080, "height": 1920,
      "rotation": 0, "zIndex": 0, "opacity": 1, "visible": true, "locked": true,
      "children": ["shape_fundo", "shape_circulo", "img_fashion", "shape_linha", "txt_titulo", "txt_subtitulo", "txt_tag", "btn_cta"],
      "overflowHidden": true,
      "backgroundColor": "transparent", "borderRadius": 0, "borderWidth": 0,
      "borderColor": "#000000", "borderStyle": "solid", "padding": 0
    },
    {
      "id": "shape_fundo",
      "type": "shape", "shapeType": "rect",
      "backgroundColor": "linear-gradient(180deg, #FFF7ED 0%, #FFE4E6 50%, #FCE7F3 100%)",
      "x": 0, "y": 0, "width": 1080, "height": 1920,
      "rotation": 0, "zIndex": 1, "opacity": 1, "visible": true, "locked": false,
      "borderRadius": 0, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid"
    },
    {
      "id": "shape_circulo",
      "type": "shape", "shapeType": "circle",
      "backgroundColor": "#DB2777",
      "x": 540, "y": 380, "width": 900, "height": 900,
      "rotation": 0, "zIndex": 2, "opacity": 0.06, "visible": true, "locked": false,
      "borderRadius": 999, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid"
    },
    {
      "id": "img_fashion",
      "type": "image",
      "src": "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80",
      "x": 140, "y": 120, "width": 800, "height": 800,
      "rotation": 0, "zIndex": 5, "opacity": 1, "visible": true, "locked": false,
      "borderRadius": 0,
      "pathData": "M 400 0 C 620 0, 800 180, 800 400 C 800 620, 620 800, 400 800 C 180 800, 0 620, 0 400 C 0 180, 180 0, 400 0 Z",
      "vertices": [
        { "x": 400, "y": 0, "type": "mirrored", "handleOut": { "x": 620, "y": 0 }, "handleIn": { "x": 180, "y": 0 } },
        { "x": 800, "y": 400, "type": "mirrored", "handleIn": { "x": 800, "y": 180 }, "handleOut": { "x": 800, "y": 620 } },
        { "x": 400, "y": 800, "type": "mirrored", "handleIn": { "x": 620, "y": 800 }, "handleOut": { "x": 180, "y": 800 } },
        { "x": 0, "y": 400, "type": "mirrored", "handleIn": { "x": 0, "y": 620 }, "handleOut": { "x": 0, "y": 180 } }
      ]
    },
    {
      "id": "shape_linha",
      "type": "shape", "shapeType": "rect",
      "backgroundColor": "#DB2777",
      "x": 440, "y": 1000, "width": 200, "height": 2,
      "rotation": 0, "zIndex": 6, "opacity": 0.4, "visible": true, "locked": false,
      "borderRadius": 0, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid"
    },
    {
      "id": "txt_titulo",
      "type": "text",
      "content": "NOVA COLEÇÃO",
      "x": 80, "y": 1040, "width": 920, "height": 120,
      "rotation": 0, "zIndex": 10, "opacity": 1, "visible": true, "locked": false,
      "fontFamily": "Playfair Display",
      "fontSize": 80, "fontWeight": 700, "fontStyle": "normal",
      "color": "#9D174D",
      "textAlign": "center", "lineHeight": 1.1, "letterSpacing": 6, "wrap": "word"
    },
    {
      "id": "txt_subtitulo",
      "type": "text",
      "content": "Estilo que transforma",
      "x": 80, "y": 1160, "width": 920, "height": 50,
      "rotation": 0, "zIndex": 10, "opacity": 0.8, "visible": true, "locked": false,
      "fontFamily": "Inter",
      "fontSize": 24, "fontWeight": 300, "fontStyle": "italic",
      "color": "#BE185D",
      "textAlign": "center", "lineHeight": 1.4, "letterSpacing": 2, "wrap": "word"
    },
    {
      "id": "txt_tag",
      "type": "text",
      "content": "• Verão 2026 •",
      "x": 80, "y": 1230, "width": 920, "height": 36,
      "rotation": 0, "zIndex": 10, "opacity": 0.5, "visible": true, "locked": false,
      "fontFamily": "Inter",
      "fontSize": 16, "fontWeight": 500,
      "color": "#831843",
      "textAlign": "center", "lineHeight": 1.4, "letterSpacing": 4, "wrap": "word"
    },
    {
      "id": "btn_cta",
      "type": "button",
      "content": "Compre Agora",
      "x": 290, "y": 1350, "width": 500, "height": 72,
      "rotation": 0, "zIndex": 10, "opacity": 1, "visible": true, "locked": false,
      "fontFamily": "Inter",
      "fontSize": 22, "fontWeight": 700,
      "color": "#FFFFFF",
      "backgroundColor": "linear-gradient(135deg, #DB2777, #BE185D)",
      "borderRadius": 50, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid",
      "textAlign": "center",
      "shadows": [{ "color": "rgba(219,39,119,0.4)", "blur": 32, "offsetX": 0, "offsetY": 8 }]
    }
  ],
  "palette": { "id": "marketing" }
}
```

---

### Exemplo 3: Hero Desktop — Tecnologia/SaaS (1920×1080)

```json
{
  "id": "proj_hero_tech",
  "name": "SaaS Hero",
  "canvas": { "width": 1920, "height": 1080 },
  "elements": [
    {
      "id": "container_clip",
      "type": "container",
      "x": 0, "y": 0, "width": 1920, "height": 1080,
      "rotation": 0, "zIndex": 0, "opacity": 1, "visible": true, "locked": true,
      "children": ["shape_fundo", "img_bg", "shape_overlay", "shape_glow", "txt_titulo", "txt_subtitulo", "btn_cta"],
      "overflowHidden": true,
      "backgroundColor": "transparent", "borderRadius": 0, "borderWidth": 0,
      "borderColor": "#000000", "borderStyle": "solid", "padding": 0
    },
    {
      "id": "shape_fundo",
      "type": "shape", "shapeType": "rect",
      "backgroundColor": "#020617",
      "x": 0, "y": 0, "width": 1920, "height": 1080,
      "rotation": 0, "zIndex": 1, "opacity": 1, "visible": true, "locked": false,
      "borderRadius": 0, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid"
    },
    {
      "id": "img_bg",
      "type": "image",
      "src": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80",
      "x": 0, "y": 0, "width": 1920, "height": 1080,
      "rotation": 0, "zIndex": 2, "opacity": 0.25, "visible": true, "locked": true,
      "borderRadius": 0,
      "filter": { "brightness": 60, "contrast": 120 },
      "vertices": [], "pathData": ""
    },
    {
      "id": "shape_overlay",
      "type": "shape", "shapeType": "rect",
      "backgroundColor": "linear-gradient(90deg, rgba(2,6,23,0.9) 0%, rgba(2,6,23,0.3) 50%, rgba(2,6,23,0.9) 100%)",
      "x": 0, "y": 0, "width": 1920, "height": 1080,
      "rotation": 0, "zIndex": 3, "opacity": 1, "visible": true, "locked": false,
      "borderRadius": 0, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid",
      "blendMode": "multiply"
    },
    {
      "id": "shape_glow",
      "type": "shape", "shapeType": "circle",
      "backgroundColor": "#3B82F6",
      "x": 1550, "y": 650, "width": 500, "height": 500,
      "rotation": 0, "zIndex": 4, "opacity": 0.12, "visible": true, "locked": false,
      "borderRadius": 999, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid",
      "blendMode": "screen"
    },
    {
      "id": "txt_titulo",
      "type": "text",
      "content": "Tecnologia que Transforma",
      "x": 100, "y": 260, "width": 900, "height": 120,
      "rotation": 0, "zIndex": 10, "opacity": 1, "visible": true, "locked": false,
      "fontFamily": "Inter",
      "fontSize": 72, "fontWeight": 800, "fontStyle": "normal",
      "color": "#F8FAFC",
      "textAlign": "left", "lineHeight": 1.1, "letterSpacing": -2, "wrap": "word"
    },
    {
      "id": "txt_subtitulo",
      "type": "text",
      "content": "Soluções inovadoras em cloud computing para impulsionar o seu negócio ao próximo nível",
      "x": 100, "y": 400, "width": 780, "height": 80,
      "rotation": 0, "zIndex": 10, "opacity": 0.75, "visible": true, "locked": false,
      "fontFamily": "Inter",
      "fontSize": 22, "fontWeight": 400, "fontStyle": "normal",
      "color": "#94A3B8",
      "textAlign": "left", "lineHeight": 1.5, "letterSpacing": 0.5, "wrap": "word"
    },
    {
      "id": "btn_cta",
      "type": "button",
      "content": "Solicite uma Demonstração →",
      "x": 100, "y": 540, "width": 380, "height": 64,
      "rotation": 0, "zIndex": 10, "opacity": 1, "visible": true, "locked": false,
      "fontFamily": "Inter",
      "fontSize": 18, "fontWeight": 600,
      "color": "#FFFFFF",
      "backgroundColor": "linear-gradient(135deg, #3B82F6, #1D4ED8)",
      "borderRadius": 12, "borderWidth": 0, "borderColor": "#000000", "borderStyle": "solid",
      "textAlign": "center",
      "shadows": [{ "color": "rgba(59,130,246,0.4)", "blur": 24, "offsetX": 0, "offsetY": 8 }]
    }
  ],
  "palette": { "id": "tecnologia" }
}
```

**Por que cada escolha:**
- `shape_fundo` preto sólido → base escura que absorve luz
- `img_bg` com `filter.brightness: 60` e `opacity: 0.25` → imagem de fundo escurecida sem perder textura
- `shape_overlay` com gradiente horizontal + `blendMode: multiply` → vinheta escura nas bordas, centro mais claro
- `shape_glow` círculo azul com `screen` + 12% opacidade → glow sutil no canto inferior direito
- `txt_titulo` com fontWeight 800 e letterSpacing -2 → headline impactante e compacta
- `txt_subtitulo` com `color: #94A3B8` (slate) → secundário sem competir
- `btn_cta` com gradiente azul + shadow glow → CTA que convida ao clique

---

*Documento v3 — Foco em propriedades para geração de criativos de alta qualidade via MCP.*
*Projeto: HTML Creative Builder — Editor visual de criativos estáticos.*
