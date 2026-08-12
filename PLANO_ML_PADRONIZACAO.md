# Plano de Implementação: Padronização via Machine Learning

## Problema

O MCP Server do HTML Creative Builder gera criativos gráficos (posts, banners, stories) a partir de tool calls de uma IA. Porém, não existe padronização garantida entre diferentes sessões:

- Criativos do mesmo nicho ficam visualmente inconsistentes
- A IA viola princípios de design (hierarquia, contraste, espaçamento)
- Retrabalho manual é necessário após a geração automática
- Não há aprendizado com criativos aprovados/rejeitados anteriormente

**Objetivo:** Implementar um sistema híbrido (regras programáticas + ML) que padroniza estilo, valida qualidade, sugere layouts e eventualmente gera criativos completos.

---

## Análise do Estado Atual

### Dados Disponíveis

| Fonte | Quantidade | Formato |
|---|---|---|
| Criativos exportados (`Resultado MCP/`) | 11 | JSON + HTML + PNG |
| Templates IA (`templates_ia/`) | 11 | JSON |
| Templates editor (`templates_json/`) | ~20 | JSON |
| Component library (`component_library.py`) | 87 componentes | Python dict |
| Paletas predefinidas | 6 | Python dict |
| Presets de canvas | 5 | Tuplas (w, h) |
| Regras de design (`design_guide.py`) | 15+ regras | Texto |

**Total: ~42 criativos JSON** — insuficiente para ML puro (mínimo 500-1000 necessários).

### Infraestrutura Existente Reaproveitável

- **`_check_layer_overlap`**: Detecção de sobreposição espacial → sinal de qualidade
- **`batchTools`**: Ponto de interceptação natural para logging de todas as chamadas
- **Screenshot service**: Gera PNG via Playwright → pares JSON+imagem para treino
- **ChromaDB + RAG**: Embeddings semânticos já configurados
- **SQLite existente**: `backend/data/projects.db` pode ser estendido

### Schema dos Elementos

Cada elemento é um `dict` com propriedades variáveis por tipo:

**Base (todos):** `id, type, x, y, width, height, zIndex, opacity, visible, rotation`

**Shape:** `shapeType, backgroundColor, borderRadius, borderWidth, borderColor, borderStyle, blendMode, filter, shadows`

**Text:** `content, fontFamily, fontSize, fontWeight, color, textAlign, lineHeight, letterSpacing, textShadow, textStroke, textTransform, nowrap`

**Button:** `btnType (solid/outline/ghost/premium)` + propriedades de text

**Image:** `src, objectFit, filter, pathData`

**Container:** `children, padding, backdropFilter, overflowHidden, shadows`

### Sistema de Camadas

| Camada | Z-Index | Elementos |
|---|---|---|
| background | 0-99 | Fundo do canvas |
| decorative | 100-199 | Glows, linhas, grid |
| content | 200-299 | Retângulos, círculos, containers, imagens |
| text | 300-399 | Headlines, parágrafos |
| action | 400-499 | Badges, botões |
| overlay | 500-599 | Sobreposições com blend mode |

### Paletas

| ID | Primary | Secondary | Accent | Text | Background |
|---|---|---|---|---|---|
| luxo | #0A0A0A | #C9A84C | #F5E6C8 | #FFFFFF | #1A1A1A |
| tecnologia | #0A1128 | #0066FF | #00D4FF | #FFFFFF | #F0F4FF |
| saude | #FFFFFF | #00897B | #26A69A | #263238 | #F5F5F5 |
| advocacia | #1B1B2F | #C5A55A | #2B2B45 | #F5F0E8 | #E8E0D0 |
| imobiliaria | #1A1A2E | #E94560 | #0F3460 | #FFFFFF | #16213E |
| marketing | #0D0D0D | #FF3366 | #00E5FF | #FFFFFF | #1A1A1A |

---

## Regras de Design (Extraídas do `design_guide.py`)

### Tipografia

| Elemento | fontSize | fontWeight | lineHeight | letterSpacing |
|---|---|---|---|---|
| Headline | 48-72px | 700-800 | 1.0-1.1 | -0.5 a -3px |
| Subtítulo | 24-32px | 600 | 1.2-1.3 | 0 |
| Body | 16-18px | 400 | 1.4-1.6 | 0 |
| Detalhes | 12-14px | 400 | 1.4 | 1.5-8px (uppercase) |

**Limite:** Máximo 2 famílias de fonte por criativo.

### Espaçamento

- Padding mínimo das bordas do canvas: **40px**
- Espaço entre elementos: **24-48px**
- Margens internas de cards: **24-32px**
- Espaço negativo alvo: **30-40%** do canvas

### Cores

- Contraste mínimo texto/fundo: **4.5:1** (WCAG AA)
- Regra 70/20/10: 70% neutro, 20% primário, 10% destaque
- Preferir off-white/off-black sobre branco/preto puros

### Bordas

- Cards: border-radius **8-12px**
- Pills: border-radius **20-50px**

### Anti-Patterns (12 regras)

1. Texto < 14px (ilegível)
2. Cores saturadas (fadiga visual)
3. 3+ fontes, tracking positivo em títulos
4. Elementos sem alinhamento
5. Padding < 20px nas bordas
6. Fundo com textura pesada sem overlay
7. CTAs genéricos ("Clique aqui")
8. Bordas pretas (#000)
9. Shadow blur > 32px
10. Imagens esticadas/distorcidas
11. Gradientes excessivos
12. Overlays escuros desnecessários

### Presets por Plataforma

| Plataforma | Canvas | Headline | CTA |
|---|---|---|---|
| Instagram Feed | 1080x1080 | 56-64px bold | Terço inferior |
| Facebook Banner | 1200x628 | 40-48px bold | Terço superior |
| Instagram Story | 1080x1920 | 72-80px centered | Terço inferior (zona do polegar) |
| Web Hero | 1920x1080 | 64-72px bold left | Esquerda ou centro |

---

## Arquitetura do Sistema ML

### Diagrama de Componentes

```
┌─────────────────────────────────────────────────────┐
│                    MCP Client (IA)                   │
└──────────────────────┬──────────────────────────────┘
                       │ JSON-RPC (tools/call)
                       ▼
┌──────────────────────────────────────────────────────┐
│              server.py:handle_message()              │
│  ┌──────────────────────────────────────────────┐    │
│  │  [1] data_logger.log() ────────► JSONL       │    │
│  └──────────────────────────────────────────────┘    │
│  ┌──────────────────────────────────────────────┐    │
│  │  [2] standardizer.standardize(args, state)   │    │
│  │       ├── color_harmonizer (paleta)           │    │
│  │       ├── rules (validação)                   │    │
│  │       └── returns: (args_normalizados, sug.) │    │
│  └──────────────────────────────────────────────┘    │
│  ┌──────────────────────────────────────────────┐    │
│  │  [3] handler(state, args) ──► resultado       │    │
│  └──────────────────────────────────────────────┘    │
│  ┌──────────────────────────────────────────────┐    │
│  │  [4] scorer.score(state) ──► quality_score    │    │
│  └──────────────────────────────────────────────┘    │
│  ┌──────────────────────────────────────────────┐    │
│  │  [5] data_logger.log_result() ──► JSONL       │    │
│  └──────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────┐
│              creative_state.py                       │
│  ┌──────────────────────────────────────────────┐    │
│  │  [6] session_store.save() ──► SQLite          │    │
│  └──────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────┘
```

### Fluxo de Dados

```
Tool call da IA
    │
    ▼
[1] Logging: salva tool_name + arguments + timestamp → JSONL
    │
    ▼
[2] Standardization: normaliza arguments
    │  ├── Mapeia cores para paleta ativa
    │  ├── Ajusta font sizes para ranges válidos
    │  ├── Snap para grid de 4px
    │  └── Garante padding mínimo das bordas
    │
    ▼
[3] Execution: handler(state, arguments normalizados)
    │
    ▼
[4] Scoring: avalia qualidade do estado atual
    │  ├── Hierarquia tipográfica
    │  ├── Uso de cores
    │  ├── Composição
    │  └── Anti-patterns
    │
    ▼
[5] Result logging: salva resultado + score → JSONL
    │
    ▼
[6] Persistence: salva sessão no SQLite (antes de expirar)
```

---

## Roadmap de Implementação

### Fase 1: Infraestrutura de Dados + Validador Rule-Based

**Duração:** 2 semanas

**Objetivo:** Criar pipeline de coleta de dados e validador determinístico.

#### 1.1 Pipeline de Logging

**Novo arquivo:** `backend/mcp/new_server/ml/data_logger.py`

Intercepta todas as chamadas de tool e persiste como JSONL para treinamento futuro.

**Ponto de inserção:** `server.py:handle_message()` — linha 97 (após extrair `tool_name` e `arguments`, antes do dispatch)

**Dados logados por chamada:**
- `session_id`, `tool_name`, `arguments`, `timestamp`
- Estado do canvas antes/depois (snapshot leve)
- Resultado do handler
- `overlapWarnings` se houver

**Persistência:** Arquivos JSONL rotacionados em `backend/data/ml_logs/`

#### 1.2 Persistência de Sessões

**Arquivo modificado:** `backend/mcp/new_server/creative_state.py`

- Adicionar persistência em SQLite antes de deletar sessões expiradas
- Tabela `creative_sessions` no SQLite existente
- Schema: `id, canvas_width, canvas_height, palette_id, elements_json, created_at, exported_at`

**Novo arquivo:** `backend/mcp/new_server/ml/session_store.py`

```python
class SessionStore:
    def save_session(state: CreativeState) -> None: ...
    def load_session(session_id: str) -> CreativeState | None: ...
    def query_sessions(palette_id=None, canvas_preset=None) -> list: ...
```

#### 1.3 Renderização de Dados Existentes

**Novo script:** `backend/scripts/render_existing_creatives.py`

- Ler todos os 42 JSONs existentes
- Renderizar cada um via `screenshot_service.py` → PNG
- Criar pares `(JSON, PNG)` em `backend/data/ml_dataset/`
- Gerar `dataset_index.jsonl` com caminhos + tags

#### 1.4 Validador Rule-Based

**Novo arquivo:** `backend/mcp/new_server/ml/rules.py`

```python
class DesignRuleValidator:
    def validate(self, state: CreativeState) -> ValidationResult:
        violations = []
        violations += self._check_typography(state)
        violations += self._check_spacing(state)
        violations += self._check_contrast(state)
        violations += self._check_composition(state)
        violations += self._check_antipatterns(state)
        violations += self._check_platform_presets(state)
        return ValidationResult(violations, score)
```

**Regras a implementar:**

| Regra | Check | Severidade |
|---|---|---|
| Tipografia | fontSize dentro do range por tipo | warning |
| Peso da fonte | fontWeight 400-900 | warning |
| Line height | Titles 1.0-1.1, Body 1.4-1.6 | info |
| Padding mínimo | x/y < 40px da borda | error |
| Limite de fontes | Máximo 2 famílias | error |
| Contraste | Razão 4.5:1 texto/fundo | error |
| Espaçamento | 24-48px entre elementos | info |
| Espaço negativo | 30-40% do canvas vazio | info |
| Border radius | Cards 8-12px, Pills 20-50px | info |
| Blur máximo | Shadow blur < 32px | warning |
| Anti-patterns | 12 regras do design_guide | error |
| Plataforma | Presets por canvas | info |

**Novo arquivo:** `backend/mcp/new_server/ml/scorer.py`

```python
class QualityScorer:
    def score(self, state: CreativeState) -> ScoreResult:
        """Score 0-100 + breakdown por categoria"""
        # 40% - Hierarquia tipográfica
        # 25% - Uso de cores/paleta
        # 20% - Composição/espaçamento
        # 15% - Anti-patterns evitados
```

**Entregáveis da Fase 1:**
- [ ] `ml/data_logger.py` + integração em `server.py`
- [ ] `ml/session_store.py` + migração SQLite
- [ ] `scripts/render_existing_creatives.py`
- [ ] `ml/rules.py` + todas as 15+ regras
- [ ] `ml/scorer.py`
- [ ] Testes unitários para cada regra

---

### Fase 2: Standardizador de Elementos + Harmonizador de Cores

**Duração:** 2 semanas

**Objetivo:** Normalizar propriedades de elementos automaticamente.

#### 2.1 Standardizador de Propriedades

**Novo arquivo:** `backend/mcp/new_server/ml/standardizer.py`

```python
class ElementStandardizer:
    def standardize(self, tool_name: str, args: dict, state: CreativeState) -> dict:
        """Retorna args normalizados + lista de sugestões"""
        args = self._normalize_font_properties(args)
        args = self._normalize_spacing(args, state.canvas)
        args = self._normalize_colors(args, state.palette_id)
        args = self._snap_to_grid(args)
        return args, suggestions
```

**Normalizações:**
- **Fonte:** Headline ≥ 48px, body ≤ 18px, details ≤ 14px
- **Espaçamento:** Snap para múltiplos de 4px
- **Cores:** Mapear para paleta ativa quando possível
- **Posição:** Padding mínimo 40px das bordas

**Ponto de inserção:** `server.py:handle_message()` linha 97, antes do dispatch

#### 2.2 Harmonizador de Cores

**Novo arquivo:** `backend/mcp/new_server/ml/color_harmonizer.py`

```python
class ColorHarmonizer:
    def suggest_color(self, role: str, palette_id: str, context: dict) -> str:
        """Dado um papel, retorna cor ideal da paleta"""
    
    def check_contrast(self, fg: str, bg: str) -> float:
        """Retorna razão de contraste WCAG"""
    
    def map_to_palette(self, color: str, palette_id: str) -> str:
        """Mapeia cor arbitrária para mais próxima da paleta"""
    
    def apply_70_20_10(self, elements: list, palette_id: str) -> dict:
        """Verifica e sugere ajustes para regra 70/20/10"""
```

#### 2.3 Decorator ML para Handlers

**Novo arquivo:** `backend/mcp/new_server/ml/handler_wrapper.py`

```python
def ml_standardized(handler):
    """Decorator: standardize antes, scoring depois"""
    def wrapper(state, args):
        args, suggestions = standardizer.standardize(handler.__name__, args, state)
        result = handler(state, args)
        result["_ml_suggestions"] = suggestions
        return result
    return wrapper
```

**Aplicação:** Envolver todos os handlers em `TOOL_HANDLERS` e `BUNDLE_HANDLERS`.

**Entregáveis da Fase 2:**
- [ ] `ml/standardizer.py` + normalizações
- [ ] `ml/color_harmonizer.py` + mapeamento de paletas
- [ ] `ml/handler_wrapper.py`
- [ ] Integração em `server.py`
- [ ] Testes de normalização

---

### Fase 3: Gerador de Layout + Detector de Anti-Patterns

**Duração:** 3 semanas

**Objetivo:** Sugerir layouts e detectar violações automaticamente.

#### 3.1 Extrator de Padrões

**Novo arquivo:** `backend/mcp/new_server/ml/pattern_extractor.py`

```python
class PatternExtractor:
    def extract_layout_pattern(self, state: CreativeState) -> LayoutPattern:
        """Identifica padrão de layout (hero, split, card, etc.)"""
    
    def extract_positioning_rules(self, sessions: list[CreativeState]) -> dict:
        """Aprende regras de posicionamento dos dados existentes"""
    
    def extract_style_rules(self, sessions: list[CreativeState]) -> dict:
        """Aprende padrões de estilo"""
```

#### 3.2 Gerador de Layout

**Novo arquivo:** `backend/mcp/new_server/ml/layout_generator.py`

```python
class LayoutGenerator:
    def generate(self, canvas: tuple, palette_id: str, brief: str) -> list[ToolCall]:
        """Dado canvas + paleta + briefing, gera tool calls"""
    
    def suggest_elements(self, state: CreativeState) -> list[Suggestion]:
        """Dado estado atual, sugere próximos elementos"""
```

**Abordagem:** Template matching com os 5 arquétipos existentes + 87 componentes como blocos de construção.

#### 3.3 Detector de Anti-Patterns

**Novo arquivo:** `backend/mcp/new_server/ml/antipattern_detector.py`

```python
class AntiPatternDetector:
    ANTI_PATTERNS = [
        "text_too_small",      # < 14px
        "saturated_colors",    # alta saturação
        "too_many_fonts",      # > 2
        "no_alignment",        # sem alinhamento
        "tiny_padding",        # < 20px bordas
        "generic_cta",         # "Clique aqui"
        "black_borders",       # #000
        "heavy_blur",          # > 32px
        "stretched_images",    # proporção distorcida
        "garish_gradients",    # gradientes excessivos
        "dark_overlays",       # overlays desnecessários
    ]
    
    def detect(self, state: CreativeState) -> list[AntiPatternViolation]: ...
```

**Entregáveis da Fase 3:**
- [ ] `ml/pattern_extractor.py`
- [ ] `ml/layout_generator.py` + 5 arquétipos
- [ ] `ml/antipattern_detector.py` + 11 detectores
- [ ] Nova tool MCP `suggestLayout`
- [ ] Nova tool MCP `evaluateQuality`

---

### Fase 4: Preditor de Qualidade Visual

**Duração:** 3 semanas

**Objetivo:** Modelo ML que prediz qualidade de criativos.

#### 4.1 Pipeline de Treinamento

**Novo arquivo:** `backend/ml/train_quality_model.py`

```python
class QualityModelTrainer:
    def prepare_dataset(self) -> Dataset:
        """Carrega JSONs + PNGs + scores do rule-based"""
    
    def train(self, dataset: Dataset) -> QualityModel:
        """Treina modelo de qualidade"""
    
    def evaluate(self, model, test_set) -> Metrics:
        """Avalia performance"""
```

**Dados de treino:**
- Features do JSON (propriedades, padrões espaciais, uso de cores)
- Scores do rule-based validator (rótulos iniciais)
- Refinamento com anotações humanas (iteração)

#### 4.2 Modelo de Qualidade

**Novo arquivo:** `backend/ml/quality_model.py`

```python
class QualityPredictor:
    def predict(self, state: CreativeState) -> QualityScore:
        """Score 0-100 + breakdown"""
    
    def suggest_improvements(self, state: CreativeState) -> list[Suggestion]:
        """Sugere melhorias específicas"""
```

**Abordagem:** Random Forest ou XGBoost para features tabulars. Opcionalmente CNN leve no PNG para features visuais.

**Entregáveis da Fase 4:**
- [ ] `ml/train_quality_model.py`
- [ ] `ml/quality_model.py`
- [ ] Treino e avaliação do modelo
- [ ] Nova tool MCP `evaluateQuality` (ML)

---

### Fase 5: Gerador Completo (NL → Criativo)

**Duração:** 4 semanas

**Objetivo:** Gerar criativos completos a partir de briefing em linguagem natural.

#### 5.1 Conversor de Briefing

**Novo arquivo:** `backend/ml/briefing_parser.py`

```python
class BriefingParser:
    def parse(self, brief: str) -> CreativeBrief:
        """Extrai: nicho, tom, elementos-chave, CTA, plataforma"""
    
    def infer_canvas(self, brief: str) -> tuple[int, int]: ...
    def infer_palette(self, brief: str) -> str: ...
```

#### 5.2 Gerador Sequencial

**Novo arquivo:** `backend/ml/creative_generator.py`

```python
class CreativeGenerator:
    def generate(self, brief: str) -> list[ToolCall]:
        """Gera sequência completa de tool calls"""
```

**Abordagem:** Fine-tune de modelo de código (CodeLlama ou DeepSeek Coder). Output como sequência `batchTools`.

**Entregáveis da Fase 5:**
- [ ] `ml/briefing_parser.py`
- [ ] `ml/creative_generator.py`
- [ ] Fine-tuning do modelo
- [ ] Nova tool MCP `generateFromBrief`

---

## Estrutura Final de Arquivos

```
backend/
├── main.py                          # [MODIFICAR] Adicionar init ML no startup
├── mcp/
│   └── new_server/
│       ├── __init__.py              # [INALTERADO]
│       ├── server.py                # [MODIFICAR] Hook de interceptação
│       ├── creative_state.py        # [MODIFICAR] Persistência SQLite
│       ├── handlers.py              # [MODIFICAR] Decorator ML
│       ├── bundles.py               # [MODIFICAR] Decorator ML
│       ├── tool_defs.py             # [MODIFICAR] Novas tools + ranges
│       ├── design_guide.py          # [INALTERADO]
│       ├── ml/                      # [NOVO DIRETÓRIO]
│       │   ├── __init__.py
│       │   ├── data_logger.py       # Pipeline de logging
│       │   ├── session_store.py     # Persistência de sessões
│       │   ├── rules.py             # Validador rule-based
│       │   ├── scorer.py            # Scorer de qualidade
│       │   ├── standardizer.py      # Normalizador de elementos
│       │   ├── color_harmonizer.py  # Harmonizador de cores
│       │   ├── handler_wrapper.py   # Decorator ML
│       │   ├── pattern_extractor.py # Extrator de padrões
│       │   ├── layout_generator.py  # Gerador de layout
│       │   ├── antipattern_detector.py # Detector de anti-patterns
│       │   ├── briefing_parser.py   # Parser de briefing
│       │   ├── creative_generator.py # Gerador completo
│       │   └── config.py            # Configurações ML
│       └── tests/
│           ├── test_rules.py        # [NOVO] Testes do validador
│           ├── test_standardizer.py # [NOVO] Testes do standardizer
│           ├── test_scorer.py       # [NOVO] Testes do scorer
│           └── test_integration.py  # [NOVO] Testes de integração
├── scripts/
│   └── render_existing_creatives.py # [NOVO] Renderiza JSONs existentes
└── data/
    ├── ml_logs/                     # [NOVO] JSONL logs
    ├── ml_dataset/                  # [NOVO] Pares JSON+PNG
    │   ├── renders/                 # PNGs renderizados
    │   └── dataset_index.jsonl      # Índice do dataset
    └── ml_models/                   # [NOVO] Modelos treinados
```

---

## Ordem de Execução

| Semana | Entregável | Dependências |
|---|---|---|
| 1 | `data_logger.py` + `session_store.py` | Nenhuma |
| 2 | `rules.py` + `scorer.py` + renderização dos 42 JSONs | data_logger |
| 3 | `standardizer.py` + `color_harmonizer.py` + `handler_wrapper.py` | rules |
| 4 | Integração do standardizer em `server.py` + testes | standardizer |
| 5 | `pattern_extractor.py` + extração dos 87 componentes | session_store |
| 6 | `layout_generator.py` + `antipattern_detector.py` | pattern_extractor |
| 7 | Nova tool `suggestLayout` + `evaluateQuality` | layout_generator |
| 8 | `train_quality_model.py` + treino do modelo | rules + session_store |
| 9 | `quality_model.py` + nova tool `evaluateQuality` (ML) | quality_model |
| 10 | `briefing_parser.py` + `creative_generator.py` | todos anteriores |
| 11-14 | Fine-tuning + refinamento + nova tool `generateFromBrief` | creative_generator |

---

## Pontos de Inserção no Código

### `server.py:handle_message()` (linha ~97)

```python
# ANTES (atual):
handler = ALL_HANDLERS.get(name)
result = handler(state, arguments)

# DEPOIS (com ML):
# [1] Logging
data_logger.log(session_id, name, arguments)

# [2] Standardization (antes do handler)
arguments, ml_suggestions = standardizer.standardize(name, arguments, state)

# [3] Handler execution
handler = ALL_HANDLERS.get(name)
result = handler(state, arguments)

# [4] Scoring (após o handler)
score = scorer.score(state)
result["_quality_score"] = score

# [5] Result logging
data_logger.log_result(session_id, name, result, score)
```

### `creative_state.py:add_element()` (linha ~117)

```python
# ANTES (atual):
element["id"] = self._next_id(type_key)
element["zIndex"] = self._next_z(type_key)
self.elements.append(element)

# DEPOIS (com ML):
element["id"] = self._next_id(type_key)
element["zIndex"] = self._next_z(type_key)
# Metadata ML (opcional)
element["_ml_confidence"] = None  # Preenchido pelo standardizer
self.elements.append(element)
```

---

## Dependências Python (Adicionais)

```txt
# ML (Fases 4-5)
scikit-learn>=1.3.0       # Random Forest, XGBoost
numpy>=1.24.0              # Computação numérica
pandas>=2.0.0              # Manipulação de dados

# Análise de cor (Fase 2)
colormath>=3.0.0           # Conversão de cores, contraste WCAG

# Opcional (Fase 5 - fine-tuning)
transformers>=4.35.0       # HuggingFace (se usar CodeLlama)
torch>=2.0.0               # PyTorch (se usar deep learning)
```

---

## Métricas de Sucesso

| Métrica | Target Fase 2 | Target Fase 4 | Target Fase 5 |
|---|---|---|---|
| Violações de tipografia detectadas | 100% | 100% | 100% |
| Cores mapeadas para paleta | 90% | 95% | 98% |
| Score de qualidade médio | 70/100 | 80/100 | 85/100 |
| Retrabalho manual necessário | -50% | -70% | -85% |
| Criativos gerados sem intervenção | - | - | 60% |
