import type { Element, TextElement, ImageElement, ShapeElement, ContainerElement, PastaElement, ButtonElement, PathElement, ToolMode } from '@/types'
import { isGradient } from '@/lib/gradientUtils'

export function getPointerEvents(listening: boolean, locked: boolean, tool: ToolMode): React.CSSProperties['pointerEvents'] {
  if (!listening) return 'none'
  if (tool === 'hand' || tool === 'ruler') return 'none'
  // Elementos bloqueados continuam selecionáveis na ferramenta Seleção
  if (tool === 'select') return 'auto'
  return locked ? 'none' : 'auto'
}

export function getElementCursor(tool: ToolMode): string {
  if (tool === 'move') return 'move'
  if (tool === 'text') return 'text'
  if (tool === 'hand') return 'grab'
  if (tool === 'ruler') return 'crosshair'
  return 'default'
}

export function getBaseStyle(element: Element, overrides?: React.CSSProperties): React.CSSProperties {
  const transforms: string[] = []
  if (element.scale !== undefined && element.scale !== 1) {
    transforms.push(`scale(${element.scale})`)
  }
  if (element.rotation !== 0) {
    transforms.push(`rotate(${element.rotation}deg)`)
  }
  if (element.skewX !== undefined && element.skewX !== 0) {
    transforms.push(`skewX(${element.skewX}deg)`)
  }
  if (element.skewY !== undefined && element.skewY !== 0) {
    transforms.push(`skewY(${element.skewY}deg)`)
  }

  const style: React.CSSProperties = {
    position: 'absolute',
    left: element.x,
    top: element.y,
    width: element.width,
    height: element.height,
    opacity: element.opacity ?? 1,
    zIndex: element.zIndex,
    transform: transforms.length > 0 ? transforms.join(' ') : `rotate(${element.rotation}deg)`,
    ...overrides,
  }

  const shadows = element.shadows?.filter((s) => s.color && s.blur && s.blur > 0) ?? []
  if (shadows.length > 0) {
    const parts = shadows.map((s) => {
      const inset = element.type !== 'text' && s.inset ? ' inset' : ''
      const spread = s.spread ?? 0
      return `${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${spread}px ${s.color}${inset}`
    })
    if (element.type === 'text') {
      style.textShadow = parts.join(', ')
    } else {
      style.boxShadow = parts.join(', ')
    }
  }

  const filterParts: string[] = []
  if (element.filter?.blur) filterParts.push(`blur(${element.filter.blur}px)`)
  if (element.filter?.brightness) filterParts.push(`brightness(${element.filter.brightness}%)`)
  if (element.filter?.contrast) filterParts.push(`contrast(${element.filter.contrast}%)`)
  if (element.filter?.grayscale) filterParts.push(`grayscale(${element.filter.grayscale}%)`)
  const dropShadows = element.dropShadow ?? []
  for (const ds of dropShadows) {
    if (ds.color && ds.blur > 0) {
      filterParts.push(`drop-shadow(${ds.offsetX || 0}px ${ds.offsetY || 0}px ${ds.blur}px ${ds.color})`)
    }
  }
  if (filterParts.length > 0) style.filter = filterParts.join(' ')

  const backdropParts: string[] = []
  if (element.backdropFilter?.blur) backdropParts.push(`blur(${element.backdropFilter.blur}px)`)
  if (element.backdropFilter?.brightness) backdropParts.push(`brightness(${element.backdropFilter.brightness}%)`)
  if (element.backdropFilter?.contrast) backdropParts.push(`contrast(${element.backdropFilter.contrast}%)`)
  if (element.backdropFilter?.grayscale) backdropParts.push(`grayscale(${element.backdropFilter.grayscale}%)`)
  if (backdropParts.length > 0) {
    const value = backdropParts.join(' ')
    style.WebkitBackdropFilter = value
    style.backdropFilter = value
  }

  if (element.blendMode && element.blendMode !== 'normal') {
    style.mixBlendMode = element.blendMode
  }

  if (element.customCSS) {
    const inline = inlineCSS(element.customCSS)
    Object.assign(style, inline)
  }

  return style
}

function parseCSSValue(value: string): string | number {
  const num = parseFloat(value)
  if (!isNaN(num) && (value.endsWith('px') || value.endsWith('pt') || /^\d+(\.\d+)?$/.test(value))) {
    if (value.endsWith('px') || value.endsWith('pt')) return num
    return num
  }
  return value
}

function inlineCSS(css: string): React.CSSProperties {
  const style: React.CSSProperties = {}
  for (const rule of css.split(';')) {
    const trimmed = rule.trim()
    if (!trimmed) continue
    const colonIdx = trimmed.indexOf(':')
    if (colonIdx === -1) continue
    const prop = trimmed.slice(0, colonIdx).trim()
    const val = trimmed.slice(colonIdx + 1).trim()
    if (prop && val) {
      const camel = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
      ;(style as any)[camel] = parseCSSValue(val)
    }
  }
  return style
}

export function getTextStyle(element: TextElement): React.CSSProperties {
  return {
    ...getBaseStyle(element),
    fontFamily: `'${element.fontFamily ?? 'Inter'}', sans-serif`,
    fontSize: element.fontSize ?? 16,
    fontWeight: element.fontWeight ?? 400,
    fontStyle: element.fontStyle ?? 'normal',
    color: element.color ?? '#000000',
    textAlign: element.textAlign ?? 'left',
    lineHeight: element.lineHeight ?? 1.2,
    letterSpacing: element.letterSpacing ?? 0,
    margin: 0,
    overflow: 'visible',
  }
}

export function getImageStyle(element: ImageElement): React.CSSProperties {
  const base = getBaseStyle(element)
  const style: React.CSSProperties = {
    ...base,
    borderRadius: element.borderRadius ?? 0,
  }

  const hasClipPath = (element.vertices?.length ?? 0) >= 3 && !!element.pathData
  if (hasClipPath) {
    const nonInset = element.shadows?.filter((s) => s.color && s.blur && s.blur > 0 && !s.inset) ?? []
    if (nonInset.length > 0) {
      delete style.boxShadow
      const drops = nonInset.map((s) =>
        `drop-shadow(${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${s.color})`
      ).join(' ')
      const existingFilter = (style.filter as string) || ''
      style.filter = existingFilter ? `${existingFilter} ${drops}` : drops
    }
  }

  return style
}

export function getShapeStyle(element: ShapeElement): React.CSSProperties {
  const isCircle = element.shapeType === 'circle'
  return {
    ...getBaseStyle(element),
    background: isGradient(element.backgroundColor) ? element.backgroundColor : undefined,
    backgroundColor: isGradient(element.backgroundColor) ? undefined : element.backgroundColor,
    borderRadius: isCircle ? '50%' : `${element.borderRadius}px`,
    border: `${element.borderWidth}px ${element.borderStyle} ${element.borderColor}`,
  }
}

export function getContainerStyle(element: ContainerElement): React.CSSProperties {
  return {
    ...getBaseStyle(element),
    background: isGradient(element.backgroundColor) ? element.backgroundColor : undefined,
    backgroundColor: isGradient(element.backgroundColor) ? undefined : element.backgroundColor,
    borderRadius: element.borderRadius + 'px',
    border: `${element.borderWidth}px ${element.borderStyle} ${element.borderColor}`,
    padding: element.padding + 'px',
    boxSizing: 'border-box',
    ...(element.overflowHidden ? { overflow: 'hidden' } : {}),
  }
}

export function getPastaStyle(element: PastaElement): React.CSSProperties {
  return {
    ...getBaseStyle(element),
    backgroundColor: element.backgroundColor || 'rgba(200, 200, 200, 0.15)',
    borderRadius: element.borderRadius + 'px',
    border: `${element.borderWidth}px ${element.borderStyle} ${element.borderColor}`,
    padding: element.padding + 'px',
    boxSizing: 'border-box',
    ...(element.overflowHidden ? { overflow: 'hidden' } : {}),
  }
}

export function getButtonStyle(element: ButtonElement): React.CSSProperties {
  return {
    ...getBaseStyle(element),
    fontFamily: `'${element.fontFamily ?? 'Inter'}', sans-serif`,
    fontSize: element.fontSize ?? 16,
    fontWeight: element.fontWeight ?? 400,
    color: element.color ?? '#000000',
    background: isGradient(element.backgroundColor) ? element.backgroundColor : undefined,
    backgroundColor: isGradient(element.backgroundColor) ? undefined : element.backgroundColor,
    borderRadius: element.borderRadius + 'px',
    border: `${element.borderWidth}px ${element.borderStyle} ${element.borderColor}`,
    textAlign: element.textAlign ?? 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    boxSizing: 'border-box',
  }
}

export function getPathStyle(element: PathElement): React.CSSProperties {
  const base = getBaseStyle(element)
  const nonInset = element.shadows?.filter((s) => s.color && s.blur && s.blur > 0 && !s.inset) ?? []
  if (nonInset.length > 0) {
    delete base.boxShadow
    const drops = nonInset.map((s) =>
      `drop-shadow(${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${s.color})`
    ).join(' ')
    const existingFilter = (base.filter as string) || ''
    base.filter = existingFilter ? `${existingFilter} ${drops}` : drops
  }
  return base
}
