# Arquitetura Baseada em Creative Build Plan (CBP)

## Objetivo

Eliminar a necessidade da IA conhecer o schema interno do documento.

A IA passa a descrever **como o criativo deve ser construído** através de chamadas de função, enquanto o backend é responsável por transformar essas chamadas no JSON interno utilizado pela plataforma.

---

# Problema

Na arquitetura atual, a IA precisa conhecer:

- Schema completo do documento
- Estrutura do JSON
- Componentes internos
- Regras de layout
- Restrições do renderer
- Relacionamento entre elementos

Isso gera:

- Alto consumo de tokens
- Instruções extensas no MCP
- Maior chance de gerar JSON inválido
- Acoplamento entre IA e implementação

---

# Nova Arquitetura

A IA deixa de produzir o documento.

Ela produz apenas uma **sequência de chamadas de função**.

```
Usuário
        │
        ▼
LLM

↓

Planeja mentalmente o criativo

↓

Gera chamadas de função (sequenciais)

↓

MCP Server

↓

Executa cada operação

↓

Mantém estado interno do documento

↓

Export → Gera JSON Interno → Renderiza HTML → Renderiza PNG

↓

Retorna resultado
```

---

# Filosofia

A IA não é responsável pela implementação.

Ela apenas descreve:

> "Quais componentes precisam existir, onde posicionar, com quais cores e textos."

Toda implementação pertence ao backend.

---

# Exemplo de Plano (CBP)

A IA planeja mentalmente e executa as tools nesta ordem:

```
createCreative(1080, 1080, "advocacia")

setBackground("gradient", "linear-gradient(150deg, #12121C 0%, #1B1B2F 55%, #23233D 100%)")

addGlow("#C5A55A", -200, -200, 600, 600, 50, 0.12, "screen")

addHeadline("DIREITO QUE", 70, 190, 54, 800, "#FFFFFF")

addHeadline("PROTEGE", 70, 250, 54, 800, "#E8D4A0",
    "Inter", -1.5, "left",
    {color: "rgba(197,165,90,0.3)", blur: 20})

addButton("AGENDAR CONSULTA →", 70, 730, 310, 56,
    "linear-gradient(135deg, #E8D4A0, #C5A55A)", "#1B1B2F",
    13, 700, 28, "premium")

exportCreative()
```

O MCP Server executa uma a uma, mantendo o estado interno.

---

# Papel do MCP Server

O MCP recebe cada chamada de tool e:

1. Valida argumentos
2. Cria o elemento no estado interno
3. Atribui IDs automaticamente
4. Gerencia zIndex
5. Retorna confirmação + `componentId`

```
Tool Call 1: createCreative
  ↓
  Cria estado vazio
  ↓
  Retorna creativeId + elementCount: 0

Tool Call 2: setBackground
  ↓
  Adiciona shape bg ao elements[0]
  ↓
  Retorna success + elementCount: 1

Tool Call 3: addGlow
  ↓
  Adiciona shape glow ao elements[0]
  ↓
  Retorna componentId + elementCount: 2

...

Tool Call N: exportCreative
  ↓
  Compila JSON final
  ↓
  Renderiza HTML + PNG
  ↓
  Retorna {json, html, png}
```

---

# O Backend se torna um compilador

```
Chamadas de Função (Tools)

↓

Validador (argumentos, tipos, limites)

↓

Executor (cria elementos, atualiza estado)

↓

JSON Interno (schema do renderizador)

↓

Layout Engine (zIndex, overflow, ordem)

↓

Renderer (HTML + CSS)

↓

PNG (headless Chromium)
```

O schema interno deixa de ser parte da API pública.

---

# Macros / Bundles

Bundles são ferramentas que o servidor expande em várias operações atômicas.

### Exemplo: `createHero(headline, sub?, cta?, style?)`

Internamente gera:

```
addContainer(0, 0, 1080, 1080, "transparent")
  ├── addRect(0, 0, 1080, 1080, bgColor)          ← BG
  ├── addGlow(color, x, y, w, h, blur, opacity)   ← glow
  ├── addLine(0, 540, 1080, 1, gridColor)          ← grid
  ├── addHeadline(text, x, y, fontSize, ...)       ← headline
  ├── addParagraph(...)                             ← subtitle
  ├── addButton(text, x, y, w, h, ...)             ← CTA
  └── addBadge(...)                                 ← badge
```

A IA nunca vê essa expansão.

### Exemplo: `createSplitLayout(config)`

Internamente gera:

```
Imagem full-height em um lado
Overlay duotone sobre imagem
Frame/borda sutil
Blend gradient na transição
Headline + descrição + CTA + accent bar no lado oposto
```

---

# Otimizações possíveis

Como o backend mantém o estado, ele pode otimizar sem a IA saber.

Exemplo: múltiplos `setColor` consecutivos → apenas uma atualização.

Outro exemplo: `addHeadline` seguido de `setText` → internamente já cria com o texto final.

---

# Componentes disponíveis (visão da IA)

A IA conhece apenas estas funções:

## Canvas
```
createCreative(width, height, paletteId?)
setBackground(type, value, blendMode?)
setPalette(paletteId)
```

## Elementos
```
addRect, addCircle, addEllipse, addTriangle
addRing, addLine, addGlow, addOverlay, addFrame
addContainer, addHeadline, addParagraph
addBadge, addButton, addImage, addPath
```

## Modificadores
```
setText, setFont, setElementPosition, setElementSize
setElementColor, setElementBorder, setElementShadow
setTextShadow, setTextStroke, setTextAlign, setTextTransform
setElementRotation, setElementZIndex, setElementOpacity
setImageFilter, setImagePathClip, setBackdropFilter
setBlendMode, setBorderStyle, setButtonType
setOverflowHidden, setElementVisible
```

## Operações
```
updateElement, removeElement, duplicateElement
bringToFront, sendToBack
```

## Bundles
```
createHero, createSplitLayout, createGlassCard
createStatsCard, createPostFooter, createBackgroundFull
```

## Export
```
exportCreative
```

---

# Benefícios

## Menos contexto

A IA aprende apenas ~35 funções com argumentos diretos, ao invés de centenas de propriedades de schema aninhado.

## Independência do schema

O schema interno pode mudar completamente (adicionar campos, mudar estrutura). Nenhuma alteração é necessária na IA — apenas no backend.

## Menos erros

Como apenas o backend gera o JSON:
- Não existem propriedades inválidas
- Não existem componentes inválidos
- Não existem relações quebradas
- Não existe esquecimento de propriedades obrigatórias

## Maior liberdade para evolução

O renderer pode mudar. O HTML pode mudar. O CSS pode mudar. O JSON pode mudar.

Nada disso afeta o contrato entre a IA e o MCP.

---

# Responsabilidades

## IA

Responsável por:
- entender a intenção do usuário
- planejar o criativo
- definir textos, cores, posições
- escolher componentes
- chamar funções na ordem correta

Nunca manipula: JSON, HTML, CSS, layout interno.

## MCP Server

Responsável por:
- gerenciar estado do criativo (sessão)
- validar argumentos de cada tool
- executar criação de elementos
- controlar IDs e zIndex
- executar bundles (expandir em atômicas)
- compilar JSON final

## Backend (Renderer)

Responsável por:
- gerar HTML + CSS a partir do JSON
- renderizar PNG via headless Chromium
- exportar resultados

---

# Arquitetura Final

```
                Usuário
                    │
                    ▼
         Large Language Model
                    │
                    ▼
    Chamadas de Função (Tools MCP)
                    │
                    ▼
         MCP Compiler Server
         (valida + executa + estado)
                    │
                    ▼
         Internal Document Schema
                    │
                    ▼
         Layout Engine + Renderer
                    │
                    ▼
     HTML • CSS • PNG • JSON
```

---

# Princípio Fundamental

O schema interno da plataforma **não deve ser conhecido pela IA**.

A única responsabilidade da IA é produzir chamadas de função de alto nível.

Toda a implementação pertence ao backend.

Dessa forma, o contrato entre IA e plataforma permanece pequeno, estável e desacoplado da evolução da engine de renderização.
