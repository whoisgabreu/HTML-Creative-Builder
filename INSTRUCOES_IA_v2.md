# HTML Creative Builder — Instruções para Agentes de IA (v2)

## 1. Filosofia

O **HTML Creative Builder** é um editor visual de criativos estáticos (banners, posts, anúncios). O sistema **NÃO armazena HTML**. Ele armazena **JSON**. O HTML é gerado apenas no momento da exportação.

**Regra fundamental:** Todo elemento do canvas é representado exclusivamente por JSON. Qualquer operação — criar, ler, atualizar, deletar — deve ser feita manipulando o JSON do projeto.

**Renderização:** O canvas usa React + DOM nativo (não Konva/canvas). As propriedades CSS são geradas a partir do JSON para corresponder exatamente à exportação HTML (WYSIWYG).

**Regra de clipping obrigatório:** O primeiro elemento do array `elements[]` DEVE ser um Container com `overflowHidden: true` e dimensões idênticas ao canvas (`x: 0, y: 0, width: canvas.width, height: canvas.height`). Este container atua como máscara de clipping para impedir que elementos filhos vazem pelas bordas do canvas. Todos os demais elementos devem ser listados no `children` deste container.

---

## 2. Estrutura do Projeto (Project)

```json
{
  "id": "proj_abc123",
  "name": "Banner Promoção Verão",
  "canvas": {
    "width": 1080,
    "height": 1080
  },
  "elements": [],
  "palette": {}
}
```

### Canvas

| Propriedade | Tipo   | Default  | Descrição                  |
|-------------|--------|----------|----------------------------|
| `width`     | number | `1080`   | Largura da tela em pixels  |
| `height`    | number | `1080`   | Altura da tela em pixels   |

### Canvas Presets

| Nome                    | value        | width | height |
|-------------------------|--------------|-------|--------|
| Instagram Post          | `1080x1080`  | 1080  | 1080   |
| Instagram Feed Vertical | `1080x1350`  | 1080  | 1350   |
| Instagram Story         | `1080x1920`  | 1080  | 1920   |
| Facebook Banner         | `1200x628`   | 1200  | 628    |
| Hero Desktop            | `1920x1080`  | 1920  | 1080   |
| Custom                  | `custom`     | 800   | 600    |

---

## 3. Propriedades Base (ElementBase)

**Todo elemento** herda estas propriedades. O campo `type` determina qual interface específica se aplica.

| Propriedade      | Tipo                     | Default  | Descrição                                      |
|------------------|--------------------------|----------|------------------------------------------------|
| `id`             | string                   | —        | Identificador único (UUID)                     |
| `name`           | string (opcional)        | —        | Nome visível na barra lateral (LayersPanel). Se omitido, é gerado automaticamente (ex: `"Texto 1"`, `"Imagem 3"`) |
| `type`           | `ElementType`            | —        | `text`, `image`, `shape`, `container`, `button`, `group`, `path` |
| `x`              | number                   | `0`      | Posição horizontal (px, absoluta ao canvas)    |
| `y`              | number                   | `0`      | Posição vertical (px, absoluta ao canvas)      |
| `width`          | number                   | `100`    | Largura do elemento (px)                       |
| `height`         | number                   | `100`    | Altura do elemento (px)                        |
| `rotation`       | number                   | `0`      | Rotação em graus (0-360)                       |
| `zIndex`         | number                   | `1`      | Ordem de empilhamento (maior = mais à frente)  |
| `opacity`        | number                   | `1`      | Opacidade (0.0 a 1.0)                          |
| `visible`        | boolean                  | `true`   | Visibilidade do elemento                       |
| `locked`         | boolean                  | `false`  | Bloqueia edição/movimento no canvas            |
| `shadows`        | `ShadowDef[]` (opcional) | —        | Array de sombras (múltiplas sombras suportadas) |
| `filter`         | `FilterProps` (opcional) | —        | Filtro CSS (blur, brightness, contrast, grayscale) |
| `backdropFilter` | `FilterProps` (opcional) | —        | Backdrop filter para efeito glassmorphism      |
| `scale`          | number (opcional)        | —        | Escala proporcional (ex: `1.5` = 150%)         |
| `skewX`          | number (opcional)        | —        | Distorção horizontal em graus                  |
| `skewY`          | number (opcional)        | —        | Distorção vertical em graus                    |
| `blendMode`      | `BlendMode` (opcional)   | —        | Modo de mesclagem CSS                          |
| `customCSS`      | string (opcional)        | —        | CSS arbitrário para sobrescrever estilos       |
| `description`    | string (opcional)        | —        | Anotação livre (não afeta render)              |

**Geração automática de `name`:** Se o `name` não for fornecido ao criar um elemento, o sistema gera automaticamente baseado no tipo + contagem (ex: `"Texto 1"`, `"Imagem 2"`, `"Forma 3"`). O `name` é editável na barra lateral via duplo-clique.

### ShadowDef — Estrutura de cada sombra no array `shadows`

| Propriedade | Tipo               | Default | Descrição                                      |
|-------------|--------------------|---------|------------------------------------------------|
| `color`     | string             | —       | Cor da sombra. Aceita `#RRGGBB`, `#RRGGBBAA`, `rgba()`, `transparent` |
| `blur`      | number             | —       | Raio do desfoque da sombra (px). Se `0`, a sombra não é renderizada |
| `offsetX`   | number             | `0`     | Deslocamento horizontal (px). Positivo = direita |
| `offsetY`   | number             | `0`     | Deslocamento vertical (px). Positivo = baixo   |
| `inset`     | boolean (opcional) | `false` | Se `true`, sombra interna (inset). **Não suportado** em `drop-shadow()` (paths) |
| `spread`    | number (opcional)  | `0`     | Raio de espalhamento (px). Negativo = encolhe. **Não suportado** em `drop-shadow()` (paths) |

**Renderização por tipo de elemento:**

| Tipo de Elemento | Propriedade CSS usada         |
|------------------|-------------------------------|
| `text`           | `text-shadow` (inset ignorado)|
| `path`           | `filter: drop-shadow(...)` (inset e spread ignorados) |
| Demais tipos     | `box-shadow`                  |

**Múltiplas sombras:** O array `shadows` pode conter quantas sombras desejar. Elas são unidas por vírgula na propriedade CSS correspondente.

**Migração retroativa:** O sistema aceita JSON legado com props planas (`shadowColor`, `shadowBlur`, `shadowOffsetX`, `shadowOffsetY`, `shadowInset`). Ao carregar, estas são convertidas automaticamente para o formato array. O formato nativo/canônico é SEMPRE `shadows: ShadowDef[]`.

### ShadowPreset — Níveis predefinidos

| id              | name     | shadows                                                                 |
|-----------------|----------|-------------------------------------------------------------------------|
| `shadow-none`   | Nenhuma  | `[]`                                                                    |
| `shadow-light`  | Leve     | `[{ color: "rgba(0,0,0,0.15)", blur: 8, offsetX: 0, offsetY: 2 }]`     |
| `shadow-medium` | Média    | `[{ color: "rgba(0,0,0,0.2)", blur: 16, offsetX: 0, offsetY: 4 }]`     |
| `shadow-strong` | Forte    | `[{ color: "rgba(0,0,0,0.25)", blur: 32, offsetX: 0, offsetY: 8 }]`    |

### Exemplo de ElementBase com sombras no novo formato

```json
{
  "id": "elem_001",
  "type": "text",
  "name": "Título Principal",
  "x": 100,
  "y": 200,
  "width": 400,
  "height": 80,
  "rotation": 0,
  "zIndex": 5,
  "opacity": 0.9,
  "visible": true,
  "locked": false,
  "shadows": [
    { "color": "rgba(0,0,0,0.25)", "blur": 16, "offsetX": 0, "offsetY": 4 },
    { "color": "rgba(0,0,0,0.1)", "blur": 4, "offsetX": 0, "offsetY": 1, "inset": true }
  ],
  "filter": {
    "brightness": 110,
    "contrast": 105
  },
  "scale": 1,
  "skewX": 0,
  "skewY": 0,
  "blendMode": "normal",
  "customCSS": ""
}
```

---

### Formatos de Cor

Todas as propriedades de cor no sistema aceitam estes formatos:

| Formato            | Exemplo                          | Descrição                          |
|--------------------|----------------------------------|------------------------------------|
| Hex 6 dígitos      | `#FF0000`                        | RGB sem alpha                      |
| Hex 8 dígitos      | `#FF000080`                      | RGB com alpha (`80` = 50%)         |
| RGBA               | `rgba(255,0,0,0.5)`              | RGB com alpha explícito            |
| Transparente       | `transparent`                    | Equivalente a `rgba(0,0,0,0)`     |
| Nome CSS (básicos) | `white`, `black`, `red`          | Apenas cores básicas               |

**Regra de alpha vs. opacity:** Use `opacity` no elemento para transparência geral (afeta o elemento + sombras + filhos). Use alpha na cor (rgba / hex8) para transparência apenas no preenchimento, mantendo sombras e bordas opacas.

---

> **Nota:** Em todos os exemplos individuais abaixo, os elementos seriam inseridos como filhos do container de clipping (`container_clip`). Veja a [seção 7 - Container](#7-elemento-container) para detalhes sobre o container obrigatório.

## 4. Elemento `text`

| Propriedade    | Tipo                                    | Default              | Descrição                                     |
|----------------|-----------------------------------------|----------------------|-----------------------------------------------|
| `type`         | `"text"`                                | —                    | Identificador do tipo                         |
| `content`      | string                                  | `"Digite seu texto"` | Conteúdo textual (texto plano, sem HTML)      |
| `fontFamily`   | string                                  | `"Inter"`            | Nome da fonte (Google Fonts ou custom)        |
| `fontSize`     | number                                  | `48`                 | Tamanho da fonte em px                        |
| `fontWeight`   | number                                  | `700`                | Peso da fonte (100-900)                       |
| `fontStyle`    | `"normal"` \| `"italic"`                | `"normal"`           | Estilo da fonte                               |
| `color`        | string                                  | `"#000000"`          | Cor do texto. Aceita hex, rgba, `transparent` |
| `textAlign`    | `"left"` \| `"center"` \| `"right"`    | `"center"`           | Alinhamento do texto                          |
| `lineHeight`   | number                                  | `1.2`                | Altura da linha (unitless, ex: 1.5)           |
| `letterSpacing`| number                                  | `0`                  | Espaçamento entre letras em px                |
| `wrap`         | `"word"` \| `"none"` (opcional)         | —                    | Quebra de linha: `"word"` = automática, `"none"` = sem quebra |

### JSON Exemplo — Título Principal com sombra dupla

```json
{
  "id": "txt_titulo",
  "type": "text",
  "content": "Oferta Especial",
  "x": 100,
  "y": 80,
  "width": 880,
  "height": 100,
  "rotation": 0,
  "zIndex": 10,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "fontFamily": "Inter",
  "fontSize": 64,
  "fontWeight": 700,
  "fontStyle": "normal",
  "color": "#FFFFFF",
  "textAlign": "center",
  "lineHeight": 1.2,
  "letterSpacing": -1,
  "wrap": "word",
  "shadows": [
    { "color": "rgba(0,0,0,0.3)", "blur": 8, "offsetX": 0, "offsetY": 4 }
  ]
}
```

### JSON Exemplo — Subtítulo

```json
{
  "id": "txt_subtitulo",
  "type": "text",
  "content": "Aproveite 50% de desconto por tempo limitado",
  "x": 100,
  "y": 200,
  "width": 880,
  "height": 60,
  "rotation": 0,
  "zIndex": 10,
  "opacity": 0.85,
  "visible": true,
  "locked": false,
  "fontFamily": "Inter",
  "fontSize": 24,
  "fontWeight": 500,
  "fontStyle": "normal",
  "color": "#F8FAFC",
  "textAlign": "center",
  "lineHeight": 1.4,
  "letterSpacing": 0.5,
  "wrap": "word"
}
```

---

## 5. Elemento `image`

| Propriedade   | Tipo                    | Default | Descrição                     |
|---------------|-------------------------|---------|-------------------------------|
| `type`        | `"image"`               | —       | Identificador do tipo         |
| `src`         | string                  | `""`    | URL ou path da imagem. Aceita URL externa, path relativo, data URI base64 |
| `borderRadius`| number                  | `0`     | Arredondamento das bordas (px)|
| `vertices`    | `Vertex[]`              | `[]`    | Vértices para clip path personalizado (mín. 3 para ativar). Editável visualmente no canvas |
| `pathData`    | string                  | `""`    | String SVG gerada automaticamente a partir de `vertices` |

**Clip path com vértices:** Quando `vertices` tem 3 ou mais pontos, a imagem é recortada seguindo as curvas bezier definidas pelos vértices. Permite criar molduras com formato livre diretamente na imagem. O editor de vértices é o mesmo usado no elemento `path`.

**Sanitização de URL:** O sistema automaticamente sanitiza URLs de imagem removendo formato markdown (`[url](url)` → `url`) e convertendo links do Google Drive para o formato de thumbnail.

### JSON Exemplo — Logo

```json
{
  "id": "img_logo",
  "type": "image",
  "src": "/assets/logo.png",
  "x": 50,
  "y": 50,
  "width": 200,
  "height": 80,
  "rotation": 0,
  "zIndex": 5,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "borderRadius": 8,
  "vertices": [],
  "pathData": ""
}
```

### JSON Exemplo — Imagem de Fundo

```json
{
  "id": "img_fundo",
  "type": "image",
  "src": "/uploads/images/bg-verao.jpg",
  "x": 0,
  "y": 0,
  "width": 1080,
  "height": 1080,
  "rotation": 0,
  "zIndex": 1,
  "opacity": 0.7,
  "visible": true,
  "locked": true,
  "borderRadius": 0,
  "vertices": [],
  "pathData": ""
}
```

### JSON Exemplo — Imagem com moldura circular via vértices

```json
{
  "id": "img_perfil",
  "type": "image",
  "src": "/uploads/foto-perfil.jpg",
  "x": 390,
  "y": 390,
  "width": 300,
  "height": 300,
  "rotation": 0,
  "zIndex": 5,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "borderRadius": 0,
  "pathData": "M 150 0 C 232 0, 300 68, 300 150 C 300 232, 232 300, 150 300 C 68 300, 0 232, 0 150 C 0 68, 68 0, 150 0 Z",
  "vertices": [
    { "x": 150, "y": 0, "type": "mirrored", "handleOut": { "x": 232, "y": 0 }, "handleIn": { "x": 68, "y": 0 } },
    { "x": 300, "y": 150, "type": "mirrored", "handleIn": { "x": 300, "y": 68 }, "handleOut": { "x": 300, "y": 232 } },
    { "x": 150, "y": 300, "type": "mirrored", "handleIn": { "x": 232, "y": 300 }, "handleOut": { "x": 68, "y": 300 } },
    { "x": 0, "y": 150, "type": "mirrored", "handleIn": { "x": 0, "y": 232 }, "handleOut": { "x": 0, "y": 68 } }
  ]
}
```

> **Dica:** Use vértices na imagem para criar recortes personalizados sem precisar de elementos pai. O elemento path serve apenas para formas visuais (fill + stroke), não para clipping.

---

## 6. Elemento `shape`

| Propriedade      | Tipo                                        | Default       | Descrição                                   |
|------------------|---------------------------------------------|---------------|---------------------------------------------|
| `type`           | `"shape"`                                   | —             | Identificador do tipo                       |
| `shapeType`      | `"rect"` \| `"circle"` \| `"triangle"`      | `"rect"`      | Forma geométrica                            |
| `backgroundColor`| string                                      | `"#3b82f6"`   | Cor de preenchimento. Aceita hex (`#RRGGBB`, `#RRGGBBAA`), `rgba()`, `transparent`, ou gradiente CSS (`"linear-gradient(...)"`) |
| `borderRadius`   | number                                      | `0`           | Arredondamento (px). Em `"circle"`, usar `999` para círculo perfeito |
| `borderWidth`    | number                                      | `0`           | Espessura da borda (px)                     |
| `borderColor`    | string                                      | `"#000000"`   | Cor da borda. Aceita hex, rgba, transparent |
| `borderStyle`    | `"solid"` \| `"dashed"` \| `"dotted"`      | `"solid"`     | Estilo da borda                             |

> **Shape é apenas visual — não possui filhos.** Diferente de `container`, o elemento `shape` não tem `children` nem `overflowHidden`. Para recortar imagens com formato livre, use `vertices` diretamente no elemento `image`.

### JSON Exemplo — Retângulo com borda tracejada

```json
{
  "id": "shape_retangulo",
  "type": "shape",
  "shapeType": "rect",
  "backgroundColor": "#1A1A2E",
  "x": 50,
  "y": 50,
  "width": 980,
  "height": 980,
  "rotation": 0,
  "zIndex": 0,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "borderRadius": 16,
  "borderWidth": 2,
  "borderColor": "#E94560",
  "borderStyle": "dashed"
}
```

### JSON Exemplo — Círculo

```json
{
  "id": "shape_circulo",
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "#FFD700",
  "x": 400,
  "y": 300,
  "width": 280,
  "height": 280,
  "rotation": 0,
  "zIndex": 3,
  "opacity": 0.15,
  "visible": true,
  "locked": false,
  "borderRadius": 999,
  "borderWidth": 0,
  "borderColor": "#000000",
  "borderStyle": "solid"
}
```

### JSON Exemplo — Triângulo

```json
{
  "id": "shape_triangulo",
  "type": "shape",
  "shapeType": "triangle",
  "backgroundColor": "#E94560",
  "x": 800,
  "y": 50,
  "width": 200,
  "height": 200,
  "rotation": 0,
  "zIndex": 4,
  "opacity": 0.8,
  "visible": true,
  "locked": false,
  "borderRadius": 0,
  "borderWidth": 0,
  "borderColor": "#000000",
  "borderStyle": "solid"
}
```

---

## 7. Elemento `container`

Container agrupa elementos visualmente, servindo como contêiner com fundo, borda e padding. Os `children` são IDs de outros elementos que ficam **dentro** dele.

**Renderização:** Os elementos filhos são renderizados como irmãos (siblings) no DOM, não aninhados dentro do container. As coordenadas `x`/`y` de cada filho são SEMPRE absolutas ao canvas, nunca relativas ao container pai.

| Propriedade      | Tipo                                    | Default       | Descrição                                  |
|------------------|-----------------------------------------|---------------|--------------------------------------------|
| `type`           | `"container"`                           | —             | Identificador do tipo                      |
| `children`       | string[]                                | `[]`          | Lista de IDs dos elementos filhos          |
| `overflowHidden` | boolean                                 | `false`       | Se `true`, esconde conteúdo que extrapola  |
| `backgroundColor`| string                                  | `"#f8fafc"`   | Cor de fundo. Aceita hex, rgba, transparent, ou gradiente CSS (`"linear-gradient(...)"`) |
| `borderRadius`   | number                                  | `8`           | Arredondamento das bordas (px)             |
| `borderWidth`    | number                                  | `1`           | Espessura da borda (px)                    |
| `borderColor`    | string                                  | `"#e2e8f0"`   | Cor da borda                               |
| `borderStyle`    | `"solid"` \| `"dashed"` \| `"dotted"`  | `"solid"`     | Estilo da borda                            |
| `padding`        | number                                  | `20`          | Espaçamento interno (px), aplicado a todos os lados |

### Uso obrigatório como clipping

O **primeiro elemento** do projeto DEVE ser um Container com `overflowHidden: true` e dimensões idênticas ao canvas. Ele atua como clipping mask para todo o projeto:

```json
{
  "id": "container_clip",
  "type": "container",
  "x": 0,
  "y": 0,
  "width": 1080,
  "height": 1080,
  "rotation": 0,
  "zIndex": 0,
  "opacity": 1,
  "visible": true,
  "locked": true,
  "children": [
    "img_fundo",
    "txt_titulo",
    "btn_cta"
  ],
  "overflowHidden": true,
  "backgroundColor": "transparent",
  "borderRadius": 0,
  "borderWidth": 0,
  "borderColor": "#000000",
  "borderStyle": "solid",
  "padding": 0
}
```

Todos os elementos do projeto devem ser listados em `children` do container de clipping.

### JSON Exemplo — Card com conteúdo interno

```json
{
  "id": "container_card",
  "type": "container",
  "x": 140,
  "y": 120,
  "width": 800,
  "height": 500,
  "rotation": 0,
  "zIndex": 2,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "children": [
    "txt_titulo",
    "txt_subtitulo",
    "btn_cta"
  ],
  "overflowHidden": true,
  "backgroundColor": "rgba(255,255,255,0.05)",
  "borderRadius": 24,
  "borderWidth": 1,
  "borderColor": "rgba(255,255,255,0.15)",
  "borderStyle": "solid",
  "padding": 40
}
```

---

## 8. Elemento `button`

| Propriedade      | Tipo                                    | Default              | Descrição                                     |
|------------------|-----------------------------------------|----------------------|-----------------------------------------------|
| `type`           | `"button"`                              | —                    | Identificador do tipo                         |
| `content`        | string                                  | `"Clique aqui"`      | Texto do botão (texto plano)                  |
| `fontFamily`     | string                                  | `"Inter"`            | Nome da fonte                                 |
| `fontSize`       | number                                  | `18`                 | Tamanho da fonte (px)                         |
| `fontWeight`     | number                                  | `600`                | Peso da fonte                                 |
| `color`          | string                                  | `"#ffffff"`          | Cor do texto. Aceita hex, rgba, transparent   |
| `backgroundColor`| string                                  | `"#3b82f6"`          | Cor de fundo. Aceita hex, rgba, transparent, ou gradiente CSS |
| `borderRadius`   | number                                  | `8`                  | Arredondamento (px). Usar `50` para pill      |
| `borderWidth`    | number                                  | `0`                  | Espessura da borda (px)                       |
| `borderColor`    | string                                  | `"#000000"`          | Cor da borda                                  |
| `borderStyle`    | `"solid"` \| `"dashed"` \| `"dotted"`  | `"solid"`            | Estilo da borda                               |
| `textAlign`      | `"center"`                              | `"center"`           | Sempre `"center"` para botões                 |

### JSON Exemplo — Botão Primário

```json
{
  "id": "btn_cta",
  "type": "button",
  "content": "Compre Agora",
  "x": 340,
  "y": 420,
  "width": 400,
  "height": 60,
  "rotation": 0,
  "zIndex": 10,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "fontFamily": "Inter",
  "fontSize": 18,
  "fontWeight": 700,
  "color": "#FFFFFF",
  "backgroundColor": "#E94560",
  "borderRadius": 50,
  "borderWidth": 0,
  "borderColor": "#000000",
  "borderStyle": "solid",
  "textAlign": "center"
}
```

### JSON Exemplo — Botão Secundário (Outline)

```json
{
  "id": "btn_secundario",
  "type": "button",
  "content": "Saiba Mais",
  "x": 340,
  "y": 500,
  "width": 400,
  "height": 60,
  "rotation": 0,
  "zIndex": 10,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "fontFamily": "Inter",
  "fontSize": 16,
  "fontWeight": 600,
  "color": "#FFFFFF",
  "backgroundColor": "transparent",
  "borderRadius": 50,
  "borderWidth": 2,
  "borderColor": "#FFFFFF",
  "borderStyle": "solid",
  "textAlign": "center"
}
```

### JSON Exemplo — Botão com Gradiente

```json
{
  "id": "btn_premium",
  "type": "button",
  "content": "Garanta Já",
  "x": 340,
  "y": 580,
  "width": 400,
  "height": 60,
  "rotation": 0,
  "zIndex": 10,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "fontFamily": "Inter",
  "fontSize": 18,
  "fontWeight": 700,
  "color": "#FFFFFF",
  "backgroundColor": "linear-gradient(135deg, #F59E0B, #D97706)",
  "borderRadius": 12,
  "borderWidth": 0,
  "borderColor": "#000000",
  "borderStyle": "solid",
  "textAlign": "center"
}
```

---

## 9. Elemento `group`

Group é um agrupamento lógico de elementos para mover/transformar em conjunto. **Não tem representação visual própria.** Os `children` são IDs de outros elementos.

| Propriedade | Tipo       | Default | Descrição                     |
|-------------|------------|---------|-------------------------------|
| `type`      | `"group"`  | —       | Identificador do tipo         |
| `children`  | string[]   | `[]`    | Lista de IDs dos elementos agrupados |

### JSON Exemplo — Grupo de Elementos

```json
{
  "id": "grup_hero",
  "type": "group",
  "x": 0,
  "y": 0,
  "width": 1080,
  "height": 1080,
  "rotation": 0,
  "zIndex": 1,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "children": [
    "container_card",
    "txt_titulo",
    "txt_subtitulo",
    "btn_cta",
    "img_logo"
  ]
}
```

---

## 10. Elemento `path`

Path é um vetor de vértices que define uma forma livre. Diferente de `shape` (formas pré-definidas), `path` permite criar qualquer forma editando manualmente os vértices e suas curvas bezier.

Path **não é um container** — não possui `children`, não possui `overflowHidden`, e **não serve para recortar/clipar outros elementos**. Path é puramente visual: preenchimento (`fillColor`) e contorno (`strokeColor`/`strokeWidth`). Para clipping de imagens, adicione `vertices` diretamente na `image`.

| Propriedade    | Tipo                          | Default        | Descrição                                      |
|----------------|-------------------------------|----------------|------------------------------------------------|
| `type`         | `"path"`                      | —              | Identificador do tipo                          |
| `pathData`     | string                        | `""`           | String SVG `<path d="...">`                    |
| `vertices`     | `Vertex[]`                    | `[]`           | Lista de vértices que definem a forma do path  |
| `fillColor`    | string                        | `"transparent"`| Cor de preenchimento. Aceita hex, rgba, transparent |
| `strokeColor`  | string                        | `"#000000"`    | Cor do contorno                                |
| `strokeWidth`  | number                        | `2`            | Espessura do contorno em px                    |

### Vertex — estrutura de cada vértice

```json
{
  "x": number,
  "y": number,
  "type": "straight" | "mirrored" | "asymmetric",
  "handleIn": { "x": number, "y": number },
  "handleOut": { "x": number, "y": number }
}
```

- `x`, `y`: posição do vértice **relativa ao elemento** (não ao canvas).
- `type`: define como o vértice se conecta aos adjacentes.
- `handleIn`/`handleOut`: opcionais. Controlam a curvatura bezier. Presentes apenas quando `type` não é `straight`.

### VertexType

| Valor          | Efeito no path                                  |
|----------------|--------------------------------------------------|
| `straight`     | Conecta aos vértices adjacentes por linha reta   |
| `mirrored`     | Curva bezier com alças espelhadas (simétricas)   |
| `asymmetric`   | Curva bezier com alças independentes             |

- Se `type` for `mirrored` ou `asymmetric`, o vértice DEVE ter ao menos um `handleOut` ou `handleIn` para gerar curva. Se ambos existirem e `type = 'mirrored'`, as distâncias das alças ao vértice devem ser iguais (espelhadas).
- Se `type` for `straight`, `handleIn` e `handleOut` são ignorados.
- O path é sempre fechado (conecta o último ao primeiro vértice).
- `pathData` é gerado automaticamente a partir de `vertices` pela função `verticesToPathData()`. Em caso de conflito, `vertices` é a fonte da verdade.

### Quantidade de vértices

O número de vértices é **indeterminado** — pode ser qualquer valor a partir de 3 (mínimo para formar um polígono fechado), sem limite máximo.

### JSON Exemplo — Retângulo (4 vértices retos)

```json
{
  "id": "path_retangulo",
  "type": "path",
  "x": 50,
  "y": 50,
  "width": 200,
  "height": 200,
  "rotation": 0,
  "zIndex": 5,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "fillColor": "#3b82f6",
  "strokeColor": "#1d4ed8",
  "strokeWidth": 2,
  "pathData": "M 0 0 L 200 0 L 200 200 L 0 200 Z",
  "vertices": [
    { "x": 0, "y": 0, "type": "straight" },
    { "x": 200, "y": 0, "type": "straight" },
    { "x": 200, "y": 200, "type": "straight" },
    { "x": 0, "y": 200, "type": "straight" }
  ]
}
```

### JSON Exemplo — Curva bezier (3 vértices com alças)

```json
{
  "id": "path_curvo",
  "type": "path",
  "x": 100,
  "y": 100,
  "width": 300,
  "height": 200,
  "rotation": 0,
  "zIndex": 5,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "fillColor": "transparent",
  "strokeColor": "#e94560",
  "strokeWidth": 3,
  "pathData": "M 0 100 C 75 0, 150 0, 150 100 C 150 200, 225 200, 300 100 Z",
  "vertices": [
    { "x": 0, "y": 100, "type": "mirrored", "handleOut": { "x": 75, "y": 0 } },
    { "x": 150, "y": 100, "type": "mirrored", "handleIn": { "x": 75, "y": 0 }, "handleOut": { "x": 225, "y": 200 } },
    { "x": 300, "y": 100, "type": "mirrored", "handleIn": { "x": 225, "y": 200 } }
  ]
}
```

> **Path é apenas visual.** Diferente de `container`, o elemento `path` **não possui** `children` nem `overflowHidden`. Ele não pode conter nem recortar outros elementos. Seu único propósito é renderizar uma forma com `fillColor` + `strokeColor`/`strokeWidth`. Para recortar imagens, adicione `vertices` diretamente na `image`.

---

## 11. FilterProps

Usado em `filter` e `backdropFilter` (para efeito glassmorphism).

| Propriedade  | Tipo              | Descrição                                     |
|--------------|-------------------|-----------------------------------------------|
| `blur`       | number (opcional) | Desfoque gaussiano (px). Ex: `10`             |
| `brightness` | number (opcional) | Brilho em percentual (`0`–`200+`, `100` = normal). Ex: `120`. **CRÍTICO:** se for `0`, o elemento fica preto/invisível. Sempre use `100` ou omita a propriedade. |
| `contrast`   | number (opcional) | Contraste em percentual (`0`–`200+`, `100` = normal). Ex: `110` |
| `grayscale`  | number (opcional) | Escala de cinza (0 a 1). Ex: `0.5`           |

### JSON Exemplo — Glassmorphism (backdropFilter)

```json
{
  "id": "container_glass",
  "type": "container",
  "x": 200,
  "y": 200,
  "width": 680,
  "height": 400,
  "rotation": 0,
  "zIndex": 10,
  "opacity": 1,
  "visible": true,
  "locked": false,
  "children": ["txt_glass"],
  "overflowHidden": true,
  "backgroundColor": "rgba(255, 255, 255, 0.1)",
  "borderRadius": 24,
  "borderWidth": 1,
  "borderColor": "rgba(255, 255, 255, 0.2)",
  "borderStyle": "solid",
  "padding": 30,
  "backdropFilter": {
    "blur": 12
  }
}
```

> **Glassmorphism:** Para o efeito vidro funcionar, `brightness` no `backdropFilter` deve ser `100` (ou simplesmente omitido). `brightness: 0` zera o brilho do conteúdo atrás e quebra o efeito, mesmo com `blur` definido.

### JSON Exemplo — Imagem em preto e branco

```json
{
  "id": "img_bw",
  "type": "image",
  "src": "/uploads/images/foto.jpg",
  "x": 0,
  "y": 0,
  "width": 1080,
  "height": 1080,
  "rotation": 0,
  "zIndex": 1,
  "opacity": 1,
  "visible": true,
  "locked": true,
  "borderRadius": 0,
  "filter": {
    "grayscale": 1
  }
}
```

---

## 12. BlendMode

| value          | Descrição                                        |
|----------------|--------------------------------------------------|
| `"normal"`     | Modo padrão (sem mesclagem)                      |
| `"multiply"`   | Multiplica as cores (escurece)                   |
| `"screen"`     | Inverso do multiply (clareia)                    |
| `"overlay"`    | Combina multiply e screen                        |
| `"darken"`     | Mantém o pixel mais escuro                       |
| `"lighten"`    | Mantém o pixel mais claro                        |
| `"color-dodge"`| Clareia o fundo com base na cor do elemento      |
| `"color-burn"` | Escurece o fundo com base na cor do elemento     |

### JSON Exemplo — Shape com blend mode

```json
{
  "id": "shape_overlay",
  "type": "shape",
  "shapeType": "circle",
  "backgroundColor": "#3B82F6",
  "x": 400,
  "y": 300,
  "width": 400,
  "height": 400,
  "rotation": 0,
  "zIndex": 5,
  "opacity": 0.5,
  "visible": true,
  "locked": false,
  "borderRadius": 999,
  "borderWidth": 0,
  "borderColor": "#000000",
  "borderStyle": "solid",
  "blendMode": "overlay"
}
```

---

## 13. Palette

| Propriedade | Tipo   | Descrição                           |
|-------------|--------|-------------------------------------|
| `id`        | string | Identificador único                 |
| `name`      | string | Nome da paleta                      |
| `primary`   | string | Cor primária                        |
| `secondary` | string | Cor secundária                      |
| `accent`    | string | Cor de destaque                     |
| `text`      | string | Cor do texto                        |
| `background`| string | Cor de fundo                        |

### Paletas Embutidas

| id             | name         | primary     | secondary   | accent     | text        | background  |
|----------------|--------------|-------------|-------------|------------|-------------|-------------|
| `luxo`         | Luxo         | `#1A1A2E`   | `#16213E`   | `#E94560`  | `#FFFFFF`   | `#0F0F1A`   |
| `tecnologia`   | Tecnologia   | `#0F172A`   | `#1E293B`   | `#3B82F6`  | `#F8FAFC`   | `#020617`   |
| `saude`        | Saúde        | `#059669`   | `#34D399`   | `#F59E0B`  | `#FFFFFF`   | `#ECFDF5`   |
| `advocacia`    | Advocacia    | `#1E3A5F`   | `#2D5F8A`   | `#C9A84C`  | `#F8FAFC`   | `#F8FAFC`   |
| `imobiliaria`  | Imobiliária  | `#2D1B00`   | `#5C3D00`   | `#C9A84C`  | `#F8FAFC`   | `#FFFBEB`   |
| `marketing`    | Marketing    | `#DB2777`   | `#EC4899`   | `#F97316`  | `#FFFFFF`   | `#FFF7ED`   |

### JSON Exemplo

```json
{
  "id": "luxo",
  "name": "Luxo",
  "primary": "#1A1A2E",
  "secondary": "#16213E",
  "accent": "#E94560",
  "text": "#FFFFFF",
  "background": "#0F0F1A"
}
```

---

## 14. Presets

### TextPreset

| Propriedade   | Tipo     | Descrição                     |
|---------------|----------|-------------------------------|
| `id`          | string   | Identificador                 |
| `name`        | string   | Nome do preset                |
| `category`    | `"text"` | Categoria                     |
| `fontSize`    | number   | Tamanho da fonte (px)         |
| `fontWeight`  | number   | Peso da fonte                 |
| `fontFamily`  | string   | Fonte                         |
| `lineHeight`  | number   | Altura da linha               |
| `letterSpacing`| number  | Espaçamento entre letras (px) |

Presets disponíveis: `titulo` (64px/700), `subtitulo` (32px/600), `paragrafo` (18px/400), `chamada` (24px/500), `rodape` (14px/400).

```json
{
  "id": "titulo",
  "name": "Título Principal",
  "category": "text",
  "fontSize": 64,
  "fontWeight": 700,
  "fontFamily": "Inter",
  "lineHeight": 1.2,
  "letterSpacing": -1
}
```

### ButtonPreset

| Propriedade      | Tipo       | Descrição                     |
|------------------|------------|-------------------------------|
| `id`             | string     | Identificador                 |
| `name`           | string     | Nome do preset                |
| `category`       | `"button"` | Categoria                     |
| `fontSize`       | number     | Tamanho da fonte (px)         |
| `fontWeight`     | number     | Peso da fonte                 |
| `fontFamily`     | string     | Fonte                         |
| `color`          | string     | Cor do texto                  |
| `backgroundColor`| string     | Cor de fundo                  |
| `borderRadius`   | number     | Arredondamento (px)           |
| `borderWidth`    | number     | Espessura da borda (px)       |
| `borderColor`    | string     | Cor da borda                  |

Presets: `btn-primary`, `btn-secondary`, `btn-premium`, `btn-cta`.

```json
{
  "id": "btn-cta",
  "name": "CTA",
  "category": "button",
  "fontSize": 18,
  "fontWeight": 700,
  "fontFamily": "Inter",
  "color": "#FFFFFF",
  "backgroundColor": "#E94560",
  "borderRadius": 50,
  "borderWidth": 0,
  "borderColor": "#000000"
}
```

### ShadowPreset

| Propriedade | Tipo         | Descrição                          |
|-------------|--------------|------------------------------------|
| `id`        | string       | Identificador                      |
| `name`      | string       | Nome do preset                     |
| `category`  | `"shadow"`   | Categoria                          |
| `shadows`   | `ShadowDef[]`| Array de sombras (mesmo formato de `ElementBase.shadows`) |

Presets: `shadow-none` (vazio), `shadow-light` (leve), `shadow-medium` (média), `shadow-strong` (forte).

```json
{
  "id": "shadow-medium",
  "name": "Média",
  "category": "shadow",
  "shadows": [
    { "color": "rgba(0,0,0,0.2)", "blur": 16, "offsetX": 0, "offsetY": 4 }
  ]
}
```

### BorderPreset

| Propriedade   | Tipo                                        | Descrição           |
|---------------|---------------------------------------------|---------------------|
| `id`          | string                                      | Identificador       |
| `name`        | string                                      | Nome do preset      |
| `category`    | `"border"`                                  | Categoria           |
| `borderRadius`| number                                      | Arredondamento (px) |
| `borderWidth` | number                                      | Espessura (px)      |
| `borderStyle` | `"solid"` \| `"dashed"` \| `"dotted"`      | Estilo da borda     |

Presets: `border-straight` (0/1/solid), `border-rounded` (12/1/solid), `border-circular` (999/1/solid).

```json
{
  "id": "border-rounded",
  "name": "Arredondada",
  "category": "border",
  "borderRadius": 12,
  "borderWidth": 1,
  "borderStyle": "solid"
}
```

---

## 15. Template

| Propriedade   | Tipo                                | Descrição                          |
|---------------|-------------------------------------|------------------------------------|
| `id`          | string                              | Identificador único                |
| `name`        | string                              | Nome do template                   |
| `category`    | string                              | Categoria (ex: `"general"`, `"marketing"`) |
| `projectData` | `{ canvas, elements, palette? }`    | JSON completo do projeto           |
| `thumbnail`   | string (opcional)                   | URL da miniatura                   |
| `createdAt`   | string                              | Data ISO                           |

### JSON Exemplo

```json
{
  "id": "tpl_banner_verao",
  "name": "Banner Verão",
  "category": "marketing",
  "projectData": {
    "canvas": { "width": 1080, "height": 1080 },
    "elements": [
      {
        "id": "txt_titulo",
        "type": "text",
        "content": "Verão 2026",
        "x": 100,
        "y": 150,
        "width": 880,
        "height": 120,
        "rotation": 0,
        "zIndex": 10,
        "opacity": 1,
        "visible": true,
        "locked": false,
        "fontFamily": "Inter",
        "fontSize": 72,
        "fontWeight": 800,
        "fontStyle": "normal",
        "color": "#FFFFFF",
        "textAlign": "center",
        "lineHeight": 1.1,
        "letterSpacing": -2,
        "wrap": "word"
      }
    ],
    "palette": {
      "id": "marketing",
      "name": "Marketing",
      "primary": "#DB2777",
      "secondary": "#EC4899",
      "accent": "#F97316",
      "text": "#FFFFFF",
      "background": "#FFF7ED"
    }
  },
  "thumbnail": "/thumbnails/banner-verao.png",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

---

## 16. Component

Diferente do Template (projeto inteiro), o Component guarda **um ou mais elementos** individuais para reuso.

| Propriedade   | Tipo                          | Descrição                            |
|---------------|-------------------------------|--------------------------------------|
| `id`          | string                        | Identificador único                  |
| `name`        | string                        | Nome do componente                   |
| `category`    | string                        | Categoria                            |
| `elementData` | `Element` \| `Element[]`      | Um elemento ou array de elementos    |
| `thumbnail`   | string (opcional)             | URL da miniatura                     |
| `createdAt`   | string                        | Data ISO                             |

### JSON Exemplo — Component de Botão

```json
{
  "id": "comp_cta_verao",
  "name": "CTA Verão",
  "category": "botoes",
  "elementData": {
    "id": "btn_cta",
    "type": "button",
    "content": "Aproveitar Oferta",
    "x": 0,
    "y": 0,
    "width": 320,
    "height": 56,
    "rotation": 0,
    "zIndex": 10,
    "opacity": 1,
    "visible": true,
    "locked": false,
    "fontFamily": "Inter",
    "fontSize": 16,
    "fontWeight": 700,
    "color": "#FFFFFF",
    "backgroundColor": "linear-gradient(135deg, #F97316, #DB2777)",
    "borderRadius": 28,
    "borderWidth": 0,
    "borderColor": "#000000",
    "borderStyle": "solid",
    "textAlign": "center"
  },
  "thumbnail": "/thumbnails/cta-verao.png",
  "createdAt": "2026-01-20T14:30:00Z"
}
```

### JSON Exemplo — Component com múltiplos elementos

```json
{
  "id": "comp_card_produto",
  "name": "Card Produto",
  "category": "cards",
  "elementData": [
    {
      "id": "shape_fundo",
      "type": "shape",
      "shapeType": "rect",
      "backgroundColor": "#FFFFFF",
      "x": 0,
      "y": 0,
      "width": 300,
      "height": 400,
      "rotation": 0,
      "zIndex": 1,
      "opacity": 1,
      "visible": true,
      "locked": false,
      "borderRadius": 16,
      "borderWidth": 1,
      "borderColor": "#E2E8F0",
      "borderStyle": "solid"
    },
    {
      "id": "txt_nome",
      "type": "text",
      "content": "Produto XYZ",
      "x": 20,
      "y": 20,
      "width": 260,
      "height": 40,
      "rotation": 0,
      "zIndex": 2,
      "opacity": 1,
      "visible": true,
      "locked": false,
      "fontFamily": "Inter",
      "fontSize": 20,
      "fontWeight": 700,
      "fontStyle": "normal",
      "color": "#1A1A2E",
      "textAlign": "left",
      "lineHeight": 1.2,
      "letterSpacing": 0,
      "wrap": "word"
    }
  ],
  "createdAt": "2026-02-01T09:00:00Z"
}
```

---

## 17. CustomFont

| Propriedade | Tipo                                           | Descrição                |
|-------------|------------------------------------------------|--------------------------|
| `id`        | string                                         | Identificador único      |
| `name`      | string                                         | Nome da fonte            |
| `url`       | string                                         | URL do arquivo de fonte  |
| `format`    | `"ttf"` \| `"otf"` \| `"woff"` \| `"woff2"`  | Formato do arquivo       |

```json
{
  "id": "font_minha_fonte",
  "name": "MinhaFonte",
  "url": "/uploads/fonts/minha-fonte.ttf",
  "format": "ttf"
}
```

---

## 18. Gradientes

O sistema suporta gradientes CSS em `backgroundColor` nos tipos `shape`, `container` e `button`.

**Sintaxe suportada:**

```
linear-gradient(angle, color1, color2, ...)
```

**Comportamento:**

| Ambiente       | Como o gradiente é renderizado                                     |
|----------------|--------------------------------------------------------------------|
| **Canvas (DOM)** | O gradiente é renderizado nativamente via CSS `background`. Preview visual completo. |
| **Exportação HTML** | O gradiente é renderizado **completamente** via CSS `background: linear-gradient(...)`. |
| **CodePanel**  | O preview de código mostra `background: linear-gradient(...)`.     |

**Exemplos válidos:**

```json
// Gradiente linear simples
"backgroundColor": "linear-gradient(135deg, #F59E0B, #D97706)"

// Gradiente com múltiplas cores
"backgroundColor": "linear-gradient(90deg, #FF0000, #00FF00, #0000FF)"

// Gradiente com stops explícitos e rgba
"backgroundColor": "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.7) 100%)"
```

> **Nota:** O gradiente é armazenado como string em `backgroundColor`. O sistema detecta automaticamente pelo prefixo `linear-gradient(`. No canvas de edição (DOM), o gradiente é renderizado via CSS nativo — diferentemente do sistema anterior (Konva), onde apenas a primeira cor era exibida como preview.

---

## 19. Exemplo de Projeto Completo

Banner 1080x1080 para campanha de verão usando múltiplos elementos com sombras no novo formato array:

```json
{
  "id": "proj_banner_verao",
  "name": "Banner Verão 2026",
  "canvas": {
    "width": 1080,
    "height": 1080
  },
  "elements": [
    {
      "id": "container_clip",
      "type": "container",
      "x": 0,
      "y": 0,
      "width": 1080,
      "height": 1080,
      "rotation": 0,
      "zIndex": 0,
      "opacity": 1,
      "visible": true,
      "locked": true,
      "children": [
        "img_fundo",
        "shape_overlay",
        "img_logo",
        "txt_titulo",
        "txt_subtitulo",
        "shape_circulo_decorativo",
        "btn_primario",
        "btn_secundario",
        "txt_rodape",
        "container_central",
        "grup_topo"
      ],
      "overflowHidden": true,
      "backgroundColor": "transparent",
      "borderRadius": 0,
      "borderWidth": 0,
      "borderColor": "#000000",
      "borderStyle": "solid",
      "padding": 0
    },
    {
      "id": "img_fundo",
      "type": "image",
      "src": "/uploads/images/bg-verao.jpg",
      "x": 0,
      "y": 0,
      "width": 1080,
      "height": 1080,
      "rotation": 0,
      "zIndex": 1,
      "opacity": 1,
      "visible": true,
      "locked": true,
      "borderRadius": 0
    },
    {
      "id": "shape_overlay",
      "type": "shape",
      "shapeType": "rect",
      "backgroundColor": "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.7) 100%)",
      "x": 0,
      "y": 0,
      "width": 1080,
      "height": 1080,
      "rotation": 0,
      "zIndex": 2,
      "opacity": 1,
      "visible": true,
      "locked": false,
      "borderRadius": 0,
      "borderWidth": 0,
      "borderColor": "#000000",
      "borderStyle": "solid"
    },
    {
      "id": "img_logo",
      "type": "image",
      "src": "/assets/logo-branca.png",
      "x": 440,
      "y": 40,
      "width": 200,
      "height": 60,
      "rotation": 0,
      "zIndex": 3,
      "opacity": 0.9,
      "visible": true,
      "locked": false,
      "borderRadius": 0
    },
    {
      "id": "txt_titulo",
      "type": "text",
      "content": "VERÃO 2026",
      "x": 100,
      "y": 200,
      "width": 880,
      "height": 120,
      "rotation": 0,
      "zIndex": 10,
      "opacity": 1,
      "visible": true,
      "locked": false,
      "fontFamily": "Montserrat",
      "fontSize": 96,
      "fontWeight": 900,
      "fontStyle": "normal",
      "color": "#FFFFFF",
      "textAlign": "center",
      "lineHeight": 1,
      "letterSpacing": 4,
      "wrap": "word",
      "shadows": [
        { "color": "rgba(0,0,0,0.3)", "blur": 4, "offsetX": 0, "offsetY": 2 }
      ]
    },
    {
      "id": "txt_subtitulo",
      "type": "text",
      "content": "Coleção exclusiva com até 50% OFF",
      "x": 100,
      "y": 340,
      "width": 880,
      "height": 60,
      "rotation": 0,
      "zIndex": 10,
      "opacity": 0.85,
      "visible": true,
      "locked": false,
      "fontFamily": "Inter",
      "fontSize": 28,
      "fontWeight": 400,
      "fontStyle": "normal",
      "color": "#F8FAFC",
      "textAlign": "center",
      "lineHeight": 1.3,
      "letterSpacing": 0.5,
      "wrap": "word"
    },
    {
      "id": "shape_circulo_decorativo",
      "type": "shape",
      "shapeType": "circle",
      "backgroundColor": "#F97316",
      "x": -100,
      "y": 600,
      "width": 400,
      "height": 400,
      "rotation": 0,
      "zIndex": 4,
      "opacity": 0.2,
      "visible": true,
      "locked": false,
      "borderRadius": 999,
      "borderWidth": 0,
      "borderColor": "#000000",
      "borderStyle": "solid"
    },
    {
      "id": "btn_primario",
      "type": "button",
      "content": "Aproveitar Oferta",
      "x": 340,
      "y": 480,
      "width": 400,
      "height": 64,
      "rotation": 0,
      "zIndex": 10,
      "opacity": 1,
      "visible": true,
      "locked": false,
      "fontFamily": "Inter",
      "fontSize": 20,
      "fontWeight": 700,
      "color": "#FFFFFF",
      "backgroundColor": "#E94560",
      "borderRadius": 32,
      "borderWidth": 0,
      "borderColor": "#000000",
      "borderStyle": "solid",
      "textAlign": "center",
      "shadows": [
        { "color": "rgba(233,69,96,0.4)", "blur": 24, "offsetX": 0, "offsetY": 8 }
      ]
    },
    {
      "id": "btn_secundario",
      "type": "button",
      "content": "Ver Catálogo",
      "x": 340,
      "y": 560,
      "width": 400,
      "height": 56,
      "rotation": 0,
      "zIndex": 10,
      "opacity": 1,
      "visible": true,
      "locked": false,
      "fontFamily": "Inter",
      "fontSize": 16,
      "fontWeight": 600,
      "color": "#FFFFFF",
      "backgroundColor": "transparent",
      "borderRadius": 28,
      "borderWidth": 2,
      "borderColor": "#FFFFFF",
      "borderStyle": "solid",
      "textAlign": "center"
    },
    {
      "id": "txt_rodape",
      "type": "text",
      "content": "*Oferta válida enquanto durarem os estoques",
      "x": 100,
      "y": 700,
      "width": 880,
      "height": 30,
      "rotation": 0,
      "zIndex": 10,
      "opacity": 0.5,
      "visible": true,
      "locked": false,
      "fontFamily": "Inter",
      "fontSize": 14,
      "fontWeight": 400,
      "fontStyle": "normal",
      "color": "#FFFFFF",
      "textAlign": "center",
      "lineHeight": 1.4,
      "letterSpacing": 0,
      "wrap": "word"
    },
    {
      "id": "container_central",
      "type": "container",
      "x": 0,
      "y": 140,
      "width": 1080,
      "height": 620,
      "rotation": 0,
      "zIndex": 5,
      "opacity": 1,
      "visible": true,
      "locked": false,
      "children": [
        "txt_titulo",
        "txt_subtitulo",
        "btn_primario",
        "btn_secundario",
        "txt_rodape"
      ],
      "overflowHidden": false,
      "backgroundColor": "transparent",
      "borderRadius": 0,
      "borderWidth": 0,
      "borderColor": "#000000",
      "borderStyle": "solid",
      "padding": 0
    },
    {
      "id": "grup_topo",
      "type": "group",
      "x": 0,
      "y": 0,
      "width": 1080,
      "height": 1080,
      "rotation": 0,
      "zIndex": 1,
      "opacity": 1,
      "visible": true,
      "locked": false,
      "children": [
        "img_fundo",
        "shape_overlay",
        "img_logo",
        "container_central",
        "shape_circulo_decorativo"
      ]
    }
  ],
  "palette": {
    "id": "marketing",
    "name": "Marketing",
    "primary": "#DB2777",
    "secondary": "#EC4899",
    "accent": "#F97316",
    "text": "#FFFFFF",
    "background": "#FFF7ED"
  }
}
```

---

## 20. Regras de Validação e Boas Práticas

### Regras Obrigatórias

1. **`id` deve ser único** dentro de `elements[]`. Use UUIDs ou prefixos legíveis (`txt_`, `img_`, `shape_`, `container_`, `btn_`, `grup_`, `path_`).

2. **`type` é obrigatório** e deve ser um dos 7 valores: `"text"`, `"image"`, `"shape"`, `"container"`, `"button"`, `"group"`, `"path"`.

3. **Coordenadas (`x`, `y`)** são SEMPRE absolutas ao canvas (canto superior esquerdo 0,0), NUNCA relativas ao container pai. Isso inclui elementos listados no `children` de um container. Podem ser negativas.

4. **`zIndex`** determina a ordem: maior valor fica à frente. Elementos sem `zIndex` recebem `1`.

5. **`opacity`** deve estar entre `0` e `1`. Valores fora disso podem ser ignorados na renderização.

6. **`children`** (apenas container/group) devem conter IDs que existem em `elements[]`. IDs órfãos podem causar erros no carregamento. Shape e path não possuem `children`.

7. **Container de clipping obrigatório:** O primeiro elemento de `elements[]` DEVE ser um Container com `overflowHidden: true`, posicionado em `x: 0, y: 0`, com `width` e `height` idênticos ao `canvas`, e `locked: true`. Todos os demais elementos do projeto devem ser listados em seu array `children`.

8. **`src` (image)** pode ser:
   - Path relativo: `/uploads/images/nome.png`
   - URL externa: `https://exemplo.com/imagem.jpg`
   - Base64: `data:image/png;base64,...`
   - String vazia: `""` (renderiza como placeholder)
   - Google Drive: será convertido automaticamente para thumbnail

9. **`content` (text/button)** aceita texto plano. Não há suporte a HTML rich text.

10. **Formato de sombras:** Use SEMPRE o formato array `shadows: ShadowDef[]`. O formato legado com props planas (`shadowColor`, `shadowBlur`, etc.) é convertido automaticamente ao carregar, mas o formato canônico é o array.

### Regras por Tipo

| Tipo        | Regras específicas                                                                 |
|-------------|------------------------------------------------------------------------------------|
| `text`      | `fontWeight` entre 100-900. `textAlign` default é `"center"`. `wrap: "word"` ativa quebra de linha. |
| `image`     | `borderRadius` é o único estilo visual (além das props base). `vertices` (≥3) ativa clip path personalizado com editor visual no canvas. `pathData` é gerado automaticamente de `vertices`. |
| `shape`     | `"circle"` requer `borderRadius: 999` e `width === height` para círculo perfeito. `"triangle"` renderiza via CSS clip-path. **Não possui** `children` nem `overflowHidden`. |
| `container` | `padding` é uniforme (todos os lados iguais). `overflowHidden: true` corta filhos. Container de clipping NÃO deve ter estilos visuais. |
| `button`    | `textAlign` é SEMPRE `"center"`. O texto é centralizado vertical e horizontalmente. SEMPRE defina `backgroundColor` (mesmo que `"transparent"`). |
| `group`     | `children` é lista de IDs. O grupo herda posição/rotação das props base.          |
| `path`      | Apenas visual (fill + stroke). **Não possui** `children` nem `overflowHidden`. `pathData` é gerado automaticamente a partir de `vertices`. |

### Defaults Importantes

Se uma propriedade não for fornecida, o sistema aplica os defaults listados nas tabelas. Os defaults críticos:

- Elemento sem `opacity` → `1` (totalmente visível)
- Elemento sem `visible` → `true`
- Elemento sem `locked` → `false`
- Container sem `padding` → `20`
- Button sem `borderWidth` → `0`
- Text sem `fontSize` → `48`
- Shape sem `shapeType` → `"rect"`

### Boas Práticas para Agentes

1. **Sempre inclua as props base** (`x`, `y`, `width`, `height`, `zIndex`, `opacity`, `visible`, `locked`) ao criar elementos. Mesmo que tenham default, a explicitação evita comportamentos inesperados.

2. **Organize por camadas**: background → shapes → containers → text → buttons. Use `zIndex` coerente com essa ordem.

3. **Use containers para agrupar visualmente** elementos que compartilham fundo/borda. Use `group` apenas para agrupar logicamente (seleção múltipla).

4. **Evite aninhar containers** dentro de outros containers se não for necessário — o sistema não valida ciclos.

5. **Para glassmorphism**, use:
   - `backgroundColor: "rgba(255,255,255,0.1)"`
   - `backdropFilter: { blur: 10 }`
   - `borderColor: "rgba(255,255,255,0.2)"`
   - **Nunca** defina `brightness: 0` no `backdropFilter` — ele anula o efeito vidro.

6. **Nunca referencie HTML diretamente.** O sistema só entende JSON. Todo o CSS é inferido pelo exportador a partir das propriedades JSON.

7. **Para transparência de cor**, use `#RRGGBBAA` (hex 8 dígitos) ou `rgba()`. Para transparência geral do elemento, use `opacity` no nível do elemento (que afeta também sombras e filhos).

8. **Sempre crie o container de clipping primeiro.** O elemento `elements[0]` deve ser o `container_clip` com `overflowHidden: true`, dimensões iguais ao canvas, e `locked: true`. Todos os elementos visuais devem estar em seu `children`.

9. **Container de clipping vs. Container visual:** O `container_clip` não deve ter estilos visuais (`backgroundColor: "transparent"`, `padding: 0`, `borderWidth: 0`). Use containers separados para efeitos visuais (cards, painéis com fundo).

10. **Coordenadas absolutas — CRÍTICO:**
    ```
    child.x = container.x + margem_esquerda_desejada
    child.y = container.y + margem_superior_desejada
    ```
    ❌ Incorreto (coordenadas relativas): `{ "x": 0, "y": 20 }`
    ✅ Correto (coordenadas absolutas): `{ "x": 120, "y": 280 }`

11. **Botões devem ter `textAlign: "center"`** — O texto do botão é sempre centralizado horizontal e verticalmente. SEMPRE inclua `backgroundColor` (mesmo que `"transparent"` para outline).

12. **Sempre inclua `fontFamily` em textos e botões** — A ausência faz o sistema usar a fonte padrão do navegador.

13. **Múltiplas sombras:** Você pode definir quantas sombras quiser no array `shadows`. Exemplo:
    ```json
    "shadows": [
      { "color": "rgba(0,0,0,0.2)", "blur": 16, "offsetX": 0, "offsetY": 4 },
      { "color": "rgba(0,0,0,0.1)", "blur": 4, "offsetX": 0, "offsetY": 1, "inset": true }
    ]
    ```

14. **`spread` em sombras:** Use `spread` (negativo ou positivo) para expandir/contrair a sombra. **Não funciona** em `drop-shadow()` (elementos path e paths de imagem).

15. **Shape é apenas visual** — Shape não possui `children` nem `overflowHidden`. Para recortar imagens:
    - **Moldura arredondada ou circular:** use um container com `overflowHidden: true`, `borderRadius`, e adicione a imagem como filha
    - **Moldura com formato livre:** use `vertices` diretamente no elemento `image` para recorte personalizado
    - Path element é apenas visual (fill + stroke)

16. **Nunca defina `filter.brightness` ou `filter.contrast` como `0`** — isso torna o elemento invisível. A escala é percentual: `100` = normal, `0` = invisível. Se não precisar de filtro, omita a propriedade inteira.

---

## 21. Resumo dos Tipos

```
Element     = ElementBase & (TextElement | ImageElement | ShapeElement | ContainerElement | ButtonElement | GroupElement | PathElement)
ElementBase = { id: string, name?: string, x: number, y: number, width: number, height: number, ... }
ElementType = 'text' | 'image' | 'shape' | 'container' | 'button' | 'group' | 'path'
BlendMode    = 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten' | 'color-dodge' | 'color-burn'
VertexType   = 'straight' | 'mirrored' | 'asymmetric'
BorderStyle  = 'solid' | 'dashed' | 'dotted'
FontStyle    = 'normal' | 'italic'
ShapeType    = 'rect' | 'circle' | 'triangle'
TextAlign    = 'left' | 'center' | 'right'
CanvasPreset = '1080x1080' | '1080x1350' | '1080x1920' | '1200x628' | '1920x1080' | 'custom'
FontFormat   = 'ttf' | 'otf' | 'woff' | 'woff2'
```

### ShadowDef

```
{
  color:    string              // #RRGGBB, #RRGGBBAA, rgba(), transparent
  blur:     number              // px (0 = não renderizada)
  offsetX:  number              // px
  offsetY:  number              // px
  inset?:   boolean             // default false (não suportado em drop-shadow)
  spread?:  number              // px, default 0 (não suportado em drop-shadow)
}
```

### Vertex

```
{
  x:         number
  y:         number
  type:      VertexType         // 'straight' | 'mirrored' | 'asymmetric'
  handleIn?: { x: number; y: number }
  handleOut?: { x: number; y: number }
}
```

---

*Documento gerado para agentes de IA. v2 — Última atualização: Junho 2026.*
*Projeto: HTML Creative Builder — Editor visual de criativos estáticos.*
