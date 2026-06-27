# Plano de Migração: Konva → DOM Nativo

## Problema

O editor usa **Konva** (canvas 2D) e o export usa **HTML/CSS** — são engines de renderização diferentes.
Isso causa diferenças visuais em texto, gradientes, filtros, sombras, border-radius, etc.
O que você vê no editor **não** é o que você obtém no HTML final.

---

## Fase 1 — Renderização DOM (atual)

Substituir todos os componentes Konva por elementos React/DOM que usam **os mesmos estilos CSS do export**.

### O que muda
- `CanvasStage.tsx` deixa de usar `<Stage>`, `<Layer>`, `<Rect>`, `<Text>`, `<Image>`, `<Path>` do Konva
- Cada elemento vira uma `<div>` (ou tag semântica) com `position: absolute` e estilos inline idênticos aos do `htmlExporter.ts`
- Canvas usa `transform: scale()` para zoom, mantendo coordenadas 1:1
- Seleção visual via `outline` CSS em vez de `Transformer` do Konva

### Entrega
- Editor renderiza visualmente igual ao HTML exportado
- Elementos: text, image, shape, container, button, path, group
- Interação mínima: clique para selecionar, drag para mover
- Inline text editing via `contenteditable`/textarea

---

## Fase 2 — Interação (próxima)

Implementar os recursos de edição que o Konva fornecia automaticamente.

### O que criar
- `useDrag` — hook de drag via `mousedown/mousemove/mouseup`
- `useResize` — 8 handles (cantos + meios), atualiza `width/height`
- `useRotate` — handle no topo, atualiza `rotation`
- `useMultiSelect` — `Shift+click`, rubber-band selection
- `PathEditor` em SVG (substitui `Circle`+`Line` do Konva por `<circle>`+`<line>` SVG)
- Alignment guides e snap-to-grid

### Entrega
- Paridade de funcionalidades com o editor Konva atual
- Path/vertex editing funcional
- Multi-seleção e guides

---

## Fase 3 — Limpeza (futura)

Remover completamente a dependência do Konva.

### O que muda
- Remover `react-konva` e `konva` do `package.json`
- Substituir `exportPNGDataUrl` em `Header.tsx` por `html2canvas` (captura DOM → canvas → PNG)
- Remover `parseLinearGradient`, `filterCSSStrings`, `gradientFirstColor` (eram adaptadores Konva)
- Remover `customCSSOverrides` (não precisa mais — CSS é aplicado diretamente)

### Entrega
- Zero dependências de canvas
- PNG export via DOM screenshot
- Código mais simples e manutenível

---

## Arquitetura Alvo

```
CanvasStage.tsx (DOM)
├── elements/
│   ├── elementStyles.ts    → função getElementStyle() compartilhada com export
│   ├── TextElement.tsx     → <p> com styles
│   ├── ImageElement.tsx    → <img> + <div clip-path>
│   ├── ShapeElement.tsx    → <div> com background/border/radius
│   ├── ContainerElement.tsx→ <div> com children
│   ├── ButtonElement.tsx   → <button> com texto
│   ├── PathElement.tsx     → <div><svg><path>
│   ├── GroupElement.tsx    → wrapper bounding box
│   └── RenderElement.tsx   → dispatcher por tipo
├── hooks/
│   ├── useDrag.ts          (Fase 2)
│   ├── useResize.ts        (Fase 2)
│   └── useRotate.ts        (Fase 2)
└── CanvasStage.tsx         → container com scale + elementos + eventos

htmlExporter.ts
└── usa getElementStyle() do elementStyles.ts (compartilhado)
```
