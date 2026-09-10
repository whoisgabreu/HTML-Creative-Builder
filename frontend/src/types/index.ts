export type VertexType = 'straight' | 'mirrored' | 'asymmetric'

export interface Vertex {
  x: number
  y: number
  handleIn?: { x: number; y: number }
  handleOut?: { x: number; y: number }
  type: VertexType
}

export type ElementType = 'text' | 'image' | 'shape' | 'container' | 'button' | 'group' | 'path' | 'icon' | 'pasta'

export type CanvasPreset = '1080x1080' | '1080x1350' | '1080x1920' | '1200x628' | '1920x1080' | 'custom'

export type ToolMode = 'select' | 'move' | 'resize' | 'rotate' | 'hand' | 'text' | 'path' | 'eyedropper' | 'ruler'

export interface Canvas {
  width: number
  height: number
}

export interface Frame {
  id: string
  name: string
  x: number
  y: number
  width: number
  height: number
}

export interface GuideConfig {
  enabled: boolean
  color: string
  columns: {
    enabled: boolean
    count: number
    width: number
    gutter: number
    centered: boolean
  }
  rows: {
    enabled: boolean
    count: number
    height: number
    gutter: number
  }
  margins: {
    enabled: boolean
    top: number
    left: number
    bottom: number
    right: number
  }
  clearExisting: boolean
  preview: boolean
}

export interface FilterProps {
  blur?: number
  brightness?: number
  contrast?: number
  grayscale?: number
}

export interface ShadowDef {
  color: string
  blur: number
  offsetX: number
  offsetY: number
  inset?: boolean
  spread?: number
}

export interface DropShadowDef {
  color: string
  offsetX: number
  offsetY: number
  blur: number
}

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'

export interface ElementBase {
  id: string
  type: ElementType
  name?: string
  frameId?: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  zIndex: number
  opacity: number
  visible: boolean
  locked: boolean
  shadows?: ShadowDef[]
  dropShadow?: DropShadowDef[]
  filter?: FilterProps
  backdropFilter?: FilterProps
  scale?: number
  skewX?: number
  skewY?: number
  blendMode?: BlendMode
  customCSS?: string
  description?: string
  clipSourceId?: string
}

export interface TextElement extends ElementBase {
  type: 'text'
  content: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  fontStyle: 'normal' | 'italic'
  color: string
  textAlign: 'left' | 'center' | 'right'
  lineHeight: number
  letterSpacing: number
  wrap?: 'word' | 'none'
}

export interface ImageElement extends ElementBase {
  type: 'image'
  src: string
  borderRadius: number
  vertices: Vertex[]
  pathData: string
}

export interface ShapeElement extends ElementBase {
  type: 'shape'
  shapeType: 'rect' | 'circle' | 'triangle'
  backgroundColor: string
  borderRadius: number
  borderWidth: number
  borderColor: string
  borderStyle: 'solid' | 'dashed' | 'dotted'
  vertices?: Vertex[]
  pathData?: string
}

export interface ContainerElement extends ElementBase {
  type: 'container'
  children: string[]
  overflowHidden: boolean
  backgroundColor: string
  borderRadius: number
  borderWidth: number
  borderColor: string
  borderStyle: 'solid' | 'dashed' | 'dotted'
  padding: number
  vertices?: Vertex[]
  pathData?: string
}

export interface ButtonElement extends ElementBase {
  type: 'button'
  content: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  color: string
  backgroundColor: string
  borderRadius: number
  borderWidth: number
  borderColor: string
  borderStyle: 'solid' | 'dashed' | 'dotted'
  textAlign: 'center'
  vertices?: Vertex[]
  pathData?: string
}

export interface GroupElement extends ElementBase {
  type: 'group'
  children: string[]
}

export interface PastaElement extends ElementBase {
  type: 'pasta'
  children: string[]
  overflowHidden: boolean
  backgroundColor: string
  borderRadius: number
  borderWidth: number
  borderColor: string
  borderStyle: 'solid' | 'dashed' | 'dotted'
  padding: number
  vertices?: Vertex[]
  pathData?: string
}

export interface PathElement extends ElementBase {
  type: 'path'
  pathData: string
  vertices: Vertex[]
  fillColor: string
  strokeColor: string
  strokeWidth: number
  _newVertexIdx?: number
}

export interface IconElement extends ElementBase {
  type: 'icon'
  iconName: string
  size: number
  color: string
  strokeWidth: number
}

export type ProjectElement = TextElement | ImageElement | ShapeElement | ContainerElement | ButtonElement | GroupElement | PathElement | IconElement | PastaElement

export type Element = ProjectElement

export interface Project {
  id: string
  name: string
  canvas: Canvas
  elements: Element[]
  frames?: Frame[]
  thumbnail?: string
}

export interface CanvasPresetOption {
  label: string
  value: CanvasPreset
  width: number
  height: number
}

export const CANVAS_PRESETS: CanvasPresetOption[] = [
  { label: 'Instagram Post', value: '1080x1080', width: 1080, height: 1080 },
  { label: 'Instagram Feed Vertical', value: '1080x1350', width: 1080, height: 1350 },
  { label: 'Instagram Story', value: '1080x1920', width: 1080, height: 1920 },
  { label: 'Facebook Banner', value: '1200x628', width: 1200, height: 628 },
  { label: 'Hero Desktop', value: '1920x1080', width: 1920, height: 1080 },
  { label: 'Custom', value: 'custom', width: 800, height: 600 },
]

// === PRESETS ===

export interface TextPreset {
  id: string
  name: string
  category: 'text'
  fontSize: number
  fontWeight: number
  fontFamily: string
  lineHeight: number
  letterSpacing: number
}

export interface ButtonPreset {
  id: string
  name: string
  category: 'button'
  fontSize: number
  fontWeight: number
  fontFamily: string
  color: string
  backgroundColor: string
  borderRadius: number
  borderWidth: number
  borderColor: string
}

export interface ShadowPreset {
  id: string
  name: string
  category: 'shadow'
  shadows: ShadowDef[]
}

export interface BorderPreset {
  id: string
  name: string
  category: 'border'
  borderRadius: number
  borderWidth: number
  borderStyle: 'solid' | 'dashed' | 'dotted'
}

export type Preset = TextPreset | ButtonPreset | ShadowPreset | BorderPreset

export const TEXT_PRESETS: TextPreset[] = [
  { id: 'titulo', name: 'Título Principal', category: 'text', fontSize: 64, fontWeight: 700, fontFamily: 'Inter', lineHeight: 1.2, letterSpacing: -1 },
  { id: 'subtitulo', name: 'Subtítulo', category: 'text', fontSize: 32, fontWeight: 600, fontFamily: 'Inter', lineHeight: 1.3, letterSpacing: 0 },
  { id: 'paragrafo', name: 'Parágrafo', category: 'text', fontSize: 18, fontWeight: 400, fontFamily: 'Inter', lineHeight: 1.6, letterSpacing: 0 },
  { id: 'chamada', name: 'Chamada', category: 'text', fontSize: 24, fontWeight: 500, fontFamily: 'Inter', lineHeight: 1.4, letterSpacing: 0.5 },
  { id: 'rodape', name: 'Rodapé', category: 'text', fontSize: 14, fontWeight: 400, fontFamily: 'Inter', lineHeight: 1.4, letterSpacing: 0 },
]

export const BUTTON_PRESETS: ButtonPreset[] = [
  { id: 'btn-primary', name: 'Primário', category: 'button', fontSize: 16, fontWeight: 600, fontFamily: 'Inter', color: '#FFFFFF', backgroundColor: '#3B82F6', borderRadius: 8, borderWidth: 0, borderColor: '#000000' },
  { id: 'btn-secondary', name: 'Secundário', category: 'button', fontSize: 16, fontWeight: 600, fontFamily: 'Inter', color: '#3B82F6', backgroundColor: 'transparent', borderRadius: 8, borderWidth: 2, borderColor: '#3B82F6' },
  { id: 'btn-premium', name: 'Premium', category: 'button', fontSize: 16, fontWeight: 700, fontFamily: 'Inter', color: '#FFFFFF', backgroundColor: 'linear-gradient(135deg, #F59E0B, #D97706)', borderRadius: 12, borderWidth: 0, borderColor: '#000000' },
  { id: 'btn-cta', name: 'CTA', category: 'button', fontSize: 18, fontWeight: 700, fontFamily: 'Inter', color: '#FFFFFF', backgroundColor: '#E94560', borderRadius: 50, borderWidth: 0, borderColor: '#000000' },
]

export const SHADOW_PRESETS: ShadowPreset[] = [
  { id: 'shadow-none', name: 'Nenhuma', category: 'shadow', shadows: [] },
  { id: 'shadow-light', name: 'Leve', category: 'shadow', shadows: [{ color: 'rgba(0,0,0,0.15)', blur: 8, offsetX: 0, offsetY: 2 }] },
  { id: 'shadow-medium', name: 'Média', category: 'shadow', shadows: [{ color: 'rgba(0,0,0,0.2)', blur: 16, offsetX: 0, offsetY: 4 }] },
  { id: 'shadow-strong', name: 'Forte', category: 'shadow', shadows: [{ color: 'rgba(0,0,0,0.25)', blur: 32, offsetX: 0, offsetY: 8 }] },
]

export const BORDER_PRESETS: BorderPreset[] = [
  { id: 'border-straight', name: 'Reta', category: 'border', borderRadius: 0, borderWidth: 1, borderStyle: 'solid' },
  { id: 'border-rounded', name: 'Arredondada', category: 'border', borderRadius: 12, borderWidth: 1, borderStyle: 'solid' },
  { id: 'border-circular', name: 'Circular', category: 'border', borderRadius: 999, borderWidth: 1, borderStyle: 'solid' },
]

// === TEMPLATE ===

export interface Template {
  id: string
  name: string
  category: string
  projectData: {
    canvas: Canvas
    elements: Element[]
    frames?: Frame[]
  }
  thumbnail?: string
  createdAt: string
}

// === COMPONENT ===

export interface Component {
  id: string
  name: string
  category: string
  elementData: Element | Element[]
  thumbnail?: string
  createdAt: string
}

// === FONT ===

export interface CustomFont {
  id: string
  name: string
  url: string
  format: 'ttf' | 'otf' | 'woff' | 'woff2'
}
