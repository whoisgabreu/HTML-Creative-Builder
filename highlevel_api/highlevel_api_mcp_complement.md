# Arquitetura Baseada em Creative Build Plan (CBP)

## Objetivo

Eliminar a necessidade da IA conhecer o schema interno do documento.

A IA passa a descrever **como o criativo deve ser construído**, enquanto o backend é responsável por transformar esse plano no JSON interno utilizado pela plataforma.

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

Ela produz apenas um **plano de construção**.

```text
Usuário
        │
        ▼
LLM

↓

Planeja mentalmente o criativo

↓

Gera um Creative Build Plan (CBP)

↓

MCP Server

↓

Executa cada operação

↓

Gera JSON Interno

↓

Renderiza HTML

↓

Renderiza CSS

↓

Renderiza PNG

↓

Retorna resultado
```

---

# Filosofia

A IA não é responsável pela implementação.

Ela apenas descreve:

> "Quais componentes precisam existir e quais operações devem ser executadas."

Toda implementação pertence ao backend.

---

# O Creative Build Plan

O CBP é uma lista ordenada de operações.

Exemplo:

```json
{
    "version": 1,
    "operations": [
        {
            "op": "createCreative",
            "args": {
                "width": 1080,
                "height": 1080
            }
        },
        {
            "op": "setBackground",
            "args": {
                "color": "#F7F7F7"
            }
        },
        {
            "op": "addHeadline",
            "id": "headline",
            "args": {
                "text": "50% OFF"
            }
        },
        {
            "op": "addProductImage",
            "id": "product",
            "args": {
                "asset": "shoe.png"
            }
        },
        {
            "op": "addButton",
            "id": "cta",
            "args": {
                "text": "Comprar Agora"
            }
        }
    ]
}
```

Este documento **não representa o criativo**.

Ele representa apenas **como construir o criativo**.

---

# Papel do MCP Server

O MCP recebe o plano.

Executa operação por operação.

```text
Operation 1

↓

Executa

↓

Atualiza documento interno

↓

Operation 2

↓

Executa

↓

Atualiza documento interno

↓

...

↓

Documento Final
```

A IA nunca recebe nem manipula o schema.

---

# O Backend se torna um compilador

```text
Creative Build Plan

↓

Parser

↓

Validator

↓

Compiler

↓

JSON Interno

↓

Layout Engine

↓

Renderer

↓

HTML

↓

CSS

↓

PNG
```

O schema interno deixa de ser parte da API pública.

---

# Otimizações possíveis

Como o backend recebe uma lista de operações, ele pode otimizar a execução.

Exemplo

Entrada

```text
setColor()

setColor()

setColor()

setColor()
```

O compilador pode reduzir para

```text
setColor()
```

Outro exemplo

```text
addHeadline()

setText()

setFont()

setColor()
```

Pode virar internamente

```text
createTextComponent(...)
```

sem que a IA saiba disso.

---

# Macros

O backend pode oferecer comandos de alto nível.

Por exemplo

```text
addHeroSection()
```

Internamente isso pode gerar

```text
Container

↓

Headline

↓

Subheadline

↓

Image

↓

Button

↓

Spacing

↓

Layout
```

A IA continua trabalhando apenas em alto nível.

---

# Benefícios

## Menos contexto

A IA aprende apenas:

- createCreative()
- addHeadline()
- addImage()
- addButton()
- addParagraph()
- setTheme()
- export()

Ao invés de centenas de propriedades do schema.

---

## Independência do schema

O schema interno pode mudar completamente.

Nenhuma alteração é necessária na IA.

---

## Menos erros

Como apenas o backend gera o JSON:

- Não existem propriedades inválidas.
- Não existem componentes inválidos.
- Não existem relações quebradas.

---

## Maior liberdade para evolução

O renderer pode mudar.

O HTML pode mudar.

O CSS pode mudar.

O JSON pode mudar.

Nada disso afeta o contrato entre a IA e o MCP.

---

# Responsabilidades

## IA

Responsável por:

- entender a intenção do usuário
- planejar o criativo
- definir textos
- escolher componentes
- montar o Creative Build Plan

Nunca manipula:

- JSON
- HTML
- CSS
- Layout interno

---

## MCP Server

Responsável por:

- interpretar o Build Plan
- executar operações
- validar argumentos
- controlar IDs
- encaminhar comandos ao backend

---

## Backend

Responsável por:

- gerar o documento
- aplicar regras de layout
- aplicar temas
- validar componentes
- gerar JSON
- renderizar HTML
- renderizar CSS
- gerar PNG
- exportar resultados

---

# Arquitetura Final

```text
                Usuário
                    │
                    ▼
             Large Language Model
                    │
                    ▼
      Creative Build Plan (CBP)
                    │
                    ▼
             MCP Compiler Server
                    │
                    ▼
         Internal Document Schema
                    │
                    ▼
             Layout Engine
                    │
                    ▼
         HTML • CSS • PNG • JSON
```

---

# Princípio Fundamental

O schema interno da plataforma **não deve ser conhecido pela IA**.

A única responsabilidade da IA é produzir um plano declarativo de construção.

Toda a implementação pertence ao backend.

Dessa forma, o contrato entre IA e plataforma permanece pequeno, estável e desacoplado da evolução da engine de renderização.