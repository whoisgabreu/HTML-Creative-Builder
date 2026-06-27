# HTML Creative Builder

## Visão Geral

O HTML Creative Builder é uma ferramenta visual para criação de criativos estáticos utilizando HTML e CSS.

O objetivo é permitir que usuários criem banners, posts, anúncios, landing page heroes e peças publicitárias através de uma interface visual semelhante ao Canva, mas gerando HTML real como resultado.

O sistema não utilizará IA no MVP.

A primeira versão focará exclusivamente em:

* Editor visual
* Posicionamento livre de elementos
* Edição de propriedades CSS
* Exportação para HTML
* Exportação para HTML + Assets

---

# Objetivos

## Objetivos do MVP

* Criar elementos visualmente
* Arrastar elementos
* Redimensionar elementos
* Rotacionar elementos
* Alterar propriedades CSS
* Gerenciar camadas
* Exportar HTML funcional

## Fora do Escopo Inicial

* IA
* Responsividade automática
* Animações
* Templates
* Colaboração em tempo real
* Componentização avançada

---

# Arquitetura Geral

```text
Frontend (React + Konva)
        ↓
JSON do Projeto
        ↓
Backend (FastAPI)
        ↓
HTML Exportado
```

---

# Stack Tecnológica

## Frontend

* React
* TypeScript
* Konva.js
* Zustand
* React Query

## Backend

* FastAPI
* Pydantic

## Persistência

Inicialmente:

* SQLite

Posteriormente:

* PostgreSQL

---

# Conceito Central

O sistema NÃO armazena HTML.

O sistema armazena JSON.

HTML é apenas uma forma de exportação.

---

# Estrutura do Projeto

```json
{
  "id": "project_001",
  "name": "Banner Promoção",
  "canvas": {
    "width": 1080,
    "height": 1080
  },
  "elements": []
}
```

---

# Canvas

Representa a área de trabalho.

```json
{
  "width": 1080,
  "height": 1080
}
```

Exemplos:

```text
1080x1080
1080x1350
1920x1080
1920x1920
```

---

# Sistema de Elementos

Todo item exibido no canvas é um elemento.

Tipos iniciais:

```text
text
image
container
button
shape
group
```

---

# Estrutura Base de Elemento

```json
{
  "id": "element_001",
  "type": "text",
  "x": 100,
  "y": 200,
  "width": 400,
  "height": 100,
  "rotation": 0,
  "zIndex": 1,
  "style": {}
}
```

---

# Texto

```json
{
  "id": "title",
  "type": "text",
  "content": "Oferta Especial",
  "x": 100,
  "y": 100,
  "width": 500,
  "height": 100,
  "style": {
    "fontSize": "64px",
    "fontWeight": "700",
    "fontFamily": "Poppins",
    "color": "#FFFFFF"
  }
}
```

---

# Imagem

```json
{
  "id": "logo",
  "type": "image",
  "src": "/assets/logo.png",
  "x": 50,
  "y": 50,
  "width": 300,
  "height": 100,
  "style": {}
}
```

---

# Container

```json
{
  "id": "hero",
  "type": "container",
  "x": 0,
  "y": 0,
  "width": 1080,
  "height": 1080,
  "style": {
    "backgroundColor": "#000000"
  }
}
```

---

# Shape

Utiliza div comum.

```json
{
  "id": "shape_01",
  "type": "shape",
  "x": 50,
  "y": 50,
  "width": 300,
  "height": 300,
  "style": {
    "backgroundColor": "#FFD700",
    "borderRadius": "50%"
  }
}
```

---

# Sistema de Grupos

Permite movimentar múltiplos elementos simultaneamente.

```json
{
  "id": "group_01",
  "type": "group",
  "children": [
    "title",
    "button",
    "logo"
  ]
}
```

---

# Sistema de Camadas

Cada elemento possui:

```json
{
  "zIndex": 10
}
```

Interface semelhante ao Photoshop/Figma.

Exemplo:

```text
Background
Shape
Texto
Botão
Logo
```

---

# Editor de Propriedades

## Comum para Todos

```text
X
Y
Width
Height
Rotation
Opacity
Z-Index
```

---

## Texto

```text
Conteúdo
Fonte
Tamanho
Peso
Cor
Alinhamento
Line Height
Letter Spacing
Text Shadow
```

---

## Imagem

```text
URL
Upload
Width
Height
Opacity
Border Radius
Rotate
```

---

## Container

```text
Background
Border
Shadow
Padding
```

---

## Shape

```text
Background
Border Radius
Border
Shadow
```

---

# Sistema de Fontes

## Google Fonts

Exemplo:

```text
Poppins
Inter
Montserrat
Roboto
```

## Fonte Personalizada

```text
Upload TTF
Upload OTF
Upload WOFF
Upload WOFF2
```

ou

```text
URL Externa
```

---

# Sistema de Assets

Estrutura:

```text
assets/
├── logo.png
├── banner.webp
├── fundo.jpg
```

---

# Renderização

Durante edição:

```text
JSON
↓
React
↓
Canvas
```

Não gerar HTML em tempo real.

---

# Exportação HTML

Ao exportar:

```text
JSON
↓
HTML Generator
↓
index.html
```

---

# Estratégia Inicial de CSS

Todos os elementos serão posicionados utilizando:

```css
position: absolute;
```

Exemplo:

```css
left: 100px;
top: 200px;
width: 400px;
height: 100px;
```

---

# Estrutura HTML Exportada

```html
<html>
<head>
    <title>Creative Export</title>
</head>
<body>

<div style="position:absolute;left:100px;top:50px;">
    Texto
</div>

</body>
</html>
```

---

# Estrutura de Pastas

```text
project/

├── backend/
│   ├── api/
│   ├── services/
│   ├── models/
│   └── exporters/
│
├── frontend/
│   ├── components/
│   ├── canvas/
│   ├── store/
│   ├── pages/
│   └── hooks/
│
├── assets/
│
└── exports/
```

---

# Roadmap

## Fase 1

* Canvas
* Texto
* Imagem
* Shape
* Exportação HTML

## Fase 2

* Camadas
* Grupos
* Fontes personalizadas
* Upload de assets

## Fase 3

* Templates
* Exportação PNG
* Exportação ZIP

## Fase 4

* Integração com IA

### Possibilidades Futuras

* Criar layout por prompt
* Modificar layout por prompt
* Ajustar estilos por prompt
* Gerar componentes automaticamente

A IA deverá atuar apenas sobre o JSON do projeto, mantendo o núcleo do sistema independente de modelos de linguagem.
