# Arquitetura MCP Orientada a Componentes

## Objetivo

Reduzir o consumo de contexto da IA eliminando a necessidade de conhecer o schema completo do criativo.

A IA deve trabalhar apenas com operações de alto nível (componentes e ações), enquanto o backend mantém toda a lógica de geração do documento.

---

# Arquitetura

```text
Usuário
    │
    ▼
LLM
    │
    ▼
MCP Server
    │
    ▼
Backend
    │
    ▼
JSON Interno
    │
    ▼
Render HTML + CSS
```

A LLM nunca precisa conhecer:

- estrutura do JSON
- CSS
- HTML
- regras de layout
- sistema de renderização

Ela conhece apenas as ferramentas disponíveis.

---

# Filosofia

Ao invés da IA montar um documento, ela constrói uma cena.

O Backend é responsável por:

- criar componentes
- organizar a árvore
- aplicar estilos
- resolver layout
- gerar JSON
- renderizar HTML/CSS

---

# Fluxo

## 1. Criar um criativo

```text
createCreative()
```

Retorno

```json
{
    "creativeId": "cr_001"
}
```

---

## 2. Adicionar componentes

Exemplo

```text
addHeadline()
```

Retorno

```json
{
    "componentId": "cmp_12"
}
```

Depois

```text
setText(
    componentId,
    "Mega Promoção"
)
```

---

## 3. Configurar propriedades

```text
setColor(componentId, "#FFFFFF")

setAlignment(componentId, "center")

setWidth(componentId, "80%")
```

---

## 4. Inserir imagens

```text
addImage(assetId)
```

ou

```text
replaceImage(componentId, assetId)
```

---

## 5. Botões

```text
addButton()
```

Depois

```text
setText(buttonId, "Comprar Agora")

setAction(buttonId, url)
```

---

## 6. Background

```text
setBackgroundColor()

setBackgroundGradient()

setBackgroundImage()
```

---

## 7. Organização

```text
moveComponent()

duplicateComponent()

deleteComponent()

bringToFront()

sendToBack()
```

---

# Exemplo de conversa

Usuário

> Faça um banner para promoção de inverno.

A IA executa

```text
createCreative()

↓

setCanvasSize(1080,1080)

↓

setBackgroundColor("#1A1A1A")

↓

addHeadline()

↓

setText()

↓

addProductImage()

↓

addButton()

↓

setTheme("modern")
```

O backend monta automaticamente

```text
Canvas

└── Background

└── Headline

└── Product Image

└── Button
```

Sem que a IA veja essa estrutura.

---

# Responsabilidades

## IA

- entender intenção
- escolher componentes
- definir textos
- definir ordem lógica
- solicitar alterações

Nunca precisa conhecer:

- JSON
- CSS
- HTML
- constraints
- árvore de renderização

---

## Backend

Responsável por:

- gerar IDs
- criar componentes
- validar propriedades
- aplicar tema
- calcular espaçamentos
- calcular responsividade
- gerar JSON
- gerar HTML
- gerar CSS

Toda a inteligência estrutural fica aqui.

---

# Componentes disponíveis

Exemplo

```text
Headline

Paragraph

Button

Image

Logo

Badge

Price

Countdown

Container

Grid

Spacer

Divider

Carousel

Gallery

Icon

Shape

Video
```

Cada componente possui sua própria lógica interna.

---

# API sugerida

## Documento

```
createCreative()

openCreative()

saveCreative()

exportCreative()

duplicateCreative()
```

---

## Componentes

```
addComponent(type)

removeComponent(id)

moveComponent()

duplicateComponent()

findComponent()
```

---

## Texto

```
setText()

appendText()

setFont()

setFontSize()

setFontWeight()

setLetterSpacing()

setLineHeight()
```

---

## Layout

```
setWidth()

setHeight()

setPadding()

setMargin()

setGap()

setAlignment()

setJustify()

setPosition()
```

---

## Aparência

```
setColor()

setBackground()

setBorder()

setRadius()

setShadow()

setOpacity()
```

---

## Imagens

```
addImage()

replaceImage()

cropImage()

setImageFit()

setImagePosition()
```

---

## Tema

```
applyTheme()

applyPalette()

applyTypography()

applyBrand()
```

---

# Evolução futura

Depois essa API pode ganhar comandos ainda mais semânticos.

Por exemplo

```text
addHeroSection()

addOffer()

addTestimonial()

addPricingCard()

addFooter()

addCTA()

addBenefitsSection()
```

Esses comandos criam vários componentes automaticamente.

A IA trabalha cada vez mais em nível de intenção, enquanto o backend fica responsável pela implementação.

---

# Benefícios

- Redução significativa do consumo de tokens.
- A IA não precisa memorizar o schema do documento.
- O schema interno pode evoluir sem alterar o MCP.
- Menor probabilidade de gerar estruturas inválidas.
- Backend torna-se responsável pela consistência do documento.
- Facilita a criação de novos componentes sem necessidade de atualizar grandes instruções para a IA.
- Aproxima o MCP de uma API declarativa de design, em vez de um editor de JSON.

# Exemplo de uso

- Agente conectado extrutura todo o criativo "mentalmente", faz uma lista com todas as funções que precisariam ser chamadas para a confecção do criativo com seus respectivos argumentos necessários.
- MCP Server recebe a lista de função > Executa uma a uma > cria o Json internamente com o schema que o Sistema entende > retorna o JSON, HTML e PNG do Criativo.