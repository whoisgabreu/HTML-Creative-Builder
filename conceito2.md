# HTML Creative Builder

## Visão Geral

HTML Creative Builder é uma plataforma de criação visual de criativos estáticos baseada em HTML e CSS.

O objetivo não é criar um editor de código ou um editor visual de CSS.

O objetivo é permitir que qualquer pessoa crie peças publicitárias, banners, posts para redes sociais e landing page heroes através de uma interface simples e intuitiva, enquanto o sistema gera HTML e CSS automaticamente.

O usuário não precisa conhecer HTML ou CSS.

Todo o código é gerado pelo sistema.

---

# Filosofia do Produto

## Princípio Fundamental

O usuário edita elementos visuais.

O sistema gera código.

Nunca o contrário.

---

## Fonte da Verdade

O projeto inteiro será representado por JSON.

```text
JSON
 ↓
Renderer
 ↓
HTML/CSS
```

O HTML nunca será utilizado como fonte de verdade.

O CSS nunca será utilizado como fonte de verdade.

Toda alteração deve atualizar o JSON interno.

---

## Objetivos

### Para usuários iniciantes

* Criar criativos sem conhecimento técnico
* Interface semelhante ao Canva
* Controles simples e intuitivos
* Presets visuais
* Curva de aprendizado mínima

### Para usuários avançados

* Controle fino dos elementos
* Acesso a propriedades avançadas
* Visualização do HTML gerado
* Visualização do CSS gerado
* Edição controlada de CSS

---

# Arquitetura Geral

```text
Frontend
    ↓
JSON do Projeto
    ↓
Renderer
    ↓
Preview em Tempo Real
    ↓
Exportador HTML
```

---

# Stack Tecnológica

## Frontend

* React
* TypeScript
* Konva.js
* Zustand

## Backend

* FastAPI
* Pydantic

## Banco de Dados

MVP:

* SQLite

Escala:

* PostgreSQL

---

# Estrutura do Projeto

```json
{
  "id": "project_001",
  "name": "Criativo Advocacia",
  "canvas": {
    "width": 1080,
    "height": 1080
  },
  "elements": []
}
```

---

# Sistema de Canvas

Formatos padrão:

```text
Instagram Post
1080x1080

Instagram Feed Vertical
1080x1350

Instagram Story
1080x1920

Facebook Banner
1200x628

Hero Desktop
1920x1080

Custom
```

---

# Sistema de Elementos

Todos os objetos visíveis são elementos.

Tipos iniciais:

```text
Texto
Imagem
Botão
Container
Forma
Grupo
```

---

# Estrutura Base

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
  "properties": {}
}
```

---

# Camadas de Complexidade

O sistema deverá possuir múltiplos níveis de uso.

---

# Camada 1 — Usuário Iniciante

Modo padrão.

O usuário nunca vê HTML.

O usuário nunca vê CSS.

Exemplo:

```text
Adicionar Texto

Fonte
Cor
Tamanho

Pequeno
Médio
Grande

Sombra

Nenhuma
Leve
Média
Forte
```

Internamente:

```css
font-size: 64px;
font-weight: 700;
box-shadow: ...;
```

---

# Camada 2 — Usuário Intermediário

Permite informar valores específicos.

Exemplo:

```text
Tamanho da Fonte

[ 64 ]
```

```text
Raio da Borda

[ 24 ]
```

```text
Opacidade

[ 85% ]
```

Ainda sem exibir CSS.

---

# Camada 3 — Usuário Avançado

Permite acesso a propriedades avançadas.

Botão:

```text
Mostrar Configurações Avançadas
```

Exemplo:

```text
Line Height
Letter Spacing
Filter
Transform
Blend Mode
Z-Index
```

O usuário possui quase acesso total ao CSS sem precisar escrever código.

---

# Camada 4 — Modo Desenvolvedor

Modo opcional.

Exibe:

```text
Visual
Avançado
Código
```

---

## Aba Visual

Controles simplificados.

---

## Aba Avançado

Propriedades detalhadas.

---

## Aba Código

Exibe:

### HTML Gerado

```html
<div>
...
</div>
```

### CSS Gerado

```css
font-size:72px;
color:#ffffff;
```

Inicialmente:

Somente leitura.

---

## Edição de CSS

Fase futura.

Usuário poderá editar propriedades CSS.

Exemplo permitido:

```css
border-radius:50px;
filter:blur(10px);
transform:rotate(15deg);
```

---

# Restrições de Código

O usuário não poderá alterar a estrutura HTML.

Não será permitido:

```html
<script>
```

```html
<iframe>
```

```html
<div>
<div>
<div>
```

A estrutura HTML continuará sendo controlada pelo sistema.

---

# Sistema de Propriedades

---

## Texto

### Simples

```text
Conteúdo
Fonte
Cor
Tamanho
Peso
Alinhamento
```

### Avançado

```text
Line Height
Letter Spacing
Text Shadow
Opacity
```

---

## Imagem

### Simples

```text
Upload
Posição
Tamanho
```

### Avançado

```text
Border Radius
Opacity
Rotate
Filter
```

---

## Botão

### Simples

```text
Texto
Cor
Borda
Arredondamento
```

### Avançado

```text
Hover
Shadow
Opacity
```

---

## Container

### Simples

```text
Cor de Fundo
Borda
Sombra
```

### Avançado

```text
Padding
Blur
Opacity
```

---

# Sistema de Presets

Objetivo:

Reduzir conhecimento técnico necessário.

---

## Presets de Texto

```text
Título Principal
Subtítulo
Parágrafo
Chamada
Rodapé
```

---

## Presets de Botão

```text
Primário
Secundário
Premium
CTA
```

---

## Presets de Sombras

```text
Leve
Média
Forte
```

---

## Presets de Bordas

```text
Reta
Arredondada
Circular
```

---

# Sistema de Paletas

O usuário escolhe uma paleta.

Exemplo:

```text
Luxo
Tecnologia
Saúde
Advocacia
Imobiliária
Marketing
```

O sistema define automaticamente:

```text
Cor Primária
Cor Secundária
Cor de Destaque
Cor de Texto
```

---

# Sistema de Fontes

## Google Fonts

```text
Poppins
Inter
Roboto
Montserrat
Open Sans
```

---

## Fontes Personalizadas

Upload:

```text
TTF
OTF
WOFF
WOFF2
```

Ou:

```text
URL da Fonte
```

---

# Sistema de Camadas

Semelhante ao Photoshop.

```text
Logo
Título
Subtítulo
Botão
Fundo
```

Cada elemento possui:

```json
{
  "zIndex": 10
}
```

---

# Sistema de Grupos

Permite movimentar múltiplos elementos simultaneamente.

```json
{
  "id": "group_001",
  "children": [
    "logo",
    "titulo",
    "cta"
  ]
}
```

---

# Sistema de Assets

```text
/assets

logo.png
banner.webp
background.jpg
```

---

# Exportação

## HTML

```text
index.html
```

---

## HTML + Assets

```text
index.html

assets/
```

---

## PNG

Fase futura.

Renderização via navegador headless.

---

# Roadmap

## V1

* Canvas
* Texto
* Imagem
* Shape
* Container
* Camadas
* Exportação HTML

## V2

* Grupos
* Upload de fontes
* Paletas
* Presets

## V3

* Templates
* Exportação PNG
* Biblioteca de componentes

## V4

* Modo Desenvolvedor
* Visualização de HTML
* Visualização de CSS
* Edição controlada de CSS

## V5 — Landing Page Editor

* Nova tela/rota no frontend que reaproveita o editor visual existente (elementos, canvas, camadas, etc.)
* Cada canvas do projeto representa uma seção da landing page (hero, features, cta, footer…)
* O usuário navega entre seções via abas ou lista vertical
* O exportador HTML gera a página completa concatenando as seções na ordem definida
* Importar landing pages existentes (via JSON ou URL → parse para elementos)

## V6

* IA

A IA atuará exclusivamente sobre o JSON do projeto.

Nunca sobre HTML.

Nunca sobre CSS.

Exemplo:

```text
Aumente o título
```

↓

```json
{
  "fontSize": "72px"
}
```

↓

Renderer

↓

HTML atualizado

```
```
