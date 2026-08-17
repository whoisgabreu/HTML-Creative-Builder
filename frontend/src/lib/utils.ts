import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function sanitizeImageUrl(url: string): string {
  if (!url) return url
  const md = url.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
  if (md) return md[1]
  return url
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── Text measurement cache ───

const _textMeasureCache = new Map<string, { width: number; height: number }>()

function textMeasureKey(content: string, fontFamily: string, fontSize: number, fontWeight: number, fontStyle: string, lineHeight: number): string {
  return `${content}|${fontFamily}|${fontSize}|${fontWeight}|${fontStyle}|${lineHeight}`
}

export function measureTextBounds(
  content: string,
  fontFamily: string = 'Inter',
  fontSize: number = 48,
  fontWeight: number = 700,
  fontStyle: string = 'normal',
  lineHeight: number = 1.2,
): { width: number; height: number } {
  const key = textMeasureKey(content, fontFamily, fontSize, fontWeight, fontStyle, lineHeight)
  const cached = _textMeasureCache.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px '${fontFamily}', sans-serif`

  const lines = content.split('\n')
  let maxWidth = 0
  for (const line of lines) {
    const m = ctx.measureText(line)
    if (m.width > maxWidth) maxWidth = m.width
  }
  const height = lines.length * fontSize * lineHeight

  const result = { width: Math.ceil(maxWidth), height: Math.ceil(height) }
  _textMeasureCache.set(key, result)
  return result
}

export function clearTextMeasureCache() {
  _textMeasureCache.clear()
}

// ─── Alignment snapping (CTRL + drag) ───

export type AlignmentEdge = 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom' | 'canvas-left' | 'canvas-right' | 'canvas-top' | 'canvas-bottom' | 'canvas-centerX' | 'canvas-centerY'

export interface GuideLine {
  orientation: 'vertical' | 'horizontal'
  position: number
  start: number
  end: number
  edge?: AlignmentEdge
}

export interface AlignmentResult {
  x: number
  y: number
  guides: GuideLine[]
}

export interface ElementEdges {
  id: string
  left: number
  right: number
  centerX: number
  top: number
  bottom: number
  centerY: number
}

export function getElementEdges(el: {
  id?: string
  x?: number
  y?: number
  width?: number
  height?: number
}, customBounds?: { width: number; height: number }): ElementEdges | null {
  if (!el.id || el.x === undefined || el.y === undefined) return null
  const w = customBounds?.width ?? el.width ?? 0
  const h = customBounds?.height ?? el.height ?? 0
  return {
    id: el.id,
    left: el.x,
    right: el.x + w,
    centerX: el.x + w / 2,
    top: el.y,
    bottom: el.y + h,
    centerY: el.y + h / 2,
  }
}

function addGuide(
  guideMap: Map<string, GuideLine>,
  key: string,
  orientation: 'vertical' | 'horizontal',
  position: number,
  gStart: number,
  gEnd: number,
  edge: AlignmentEdge,
) {
  const existing = guideMap.get(key)
  if (existing) {
    existing.start = Math.min(existing.start, gStart)
    existing.end = Math.max(existing.end, gEnd)
  } else {
    guideMap.set(key, { orientation, position, start: gStart, end: gEnd, edge })
  }
}

export function findAlignment(
  current: ElementEdges,
  others: ElementEdges[],
  threshold: number = 5,
): AlignmentResult | null {
  let snapX: number | null = null
  let snapY: number | null = null
  let bestXDist = threshold
  let bestYDist = threshold
  const guideMap = new Map<string, GuideLine>()

  for (const other of others) {
    if (other.id === current.id) continue

    const isCanvas = other.id === '__canvas__'

    // X alignments (vertical guides)
    const xChecks: { cur: number; other: number; edge: AlignmentEdge }[] = [
      { cur: current.left, other: other.left, edge: isCanvas ? 'canvas-left' : 'left' },
      { cur: current.left, other: other.right, edge: isCanvas ? 'canvas-right' : 'right' },
      { cur: current.right, other: other.left, edge: isCanvas ? 'canvas-left' : 'left' },
      { cur: current.right, other: other.right, edge: isCanvas ? 'canvas-right' : 'right' },
      { cur: current.centerX, other: other.centerX, edge: isCanvas ? 'canvas-centerX' : 'centerX' },
    ]

    for (const { cur, other: otherVal, edge } of xChecks) {
      const dist = Math.abs(cur - otherVal)
      if (dist <= threshold && dist <= bestXDist) {
        bestXDist = dist
        snapX = otherVal - (cur - current.left)
        const key = `v:${otherVal}`
        const gStart = Math.min(current.top, other.top)
        const gEnd = Math.max(current.bottom, other.bottom)
        addGuide(guideMap, key, 'vertical', otherVal, gStart, gEnd, edge)
      }
    }

    // Y alignments (horizontal guides)
    const yChecks: { cur: number; other: number; edge: AlignmentEdge }[] = [
      { cur: current.top, other: other.top, edge: isCanvas ? 'canvas-top' : 'top' },
      { cur: current.top, other: other.bottom, edge: isCanvas ? 'canvas-bottom' : 'bottom' },
      { cur: current.bottom, other: other.top, edge: isCanvas ? 'canvas-top' : 'top' },
      { cur: current.bottom, other: other.bottom, edge: isCanvas ? 'canvas-bottom' : 'bottom' },
      { cur: current.centerY, other: other.centerY, edge: isCanvas ? 'canvas-centerY' : 'centerY' },
    ]

    for (const { cur, other: otherVal, edge } of yChecks) {
      const dist = Math.abs(cur - otherVal)
      if (dist <= threshold && dist <= bestYDist) {
        bestYDist = dist
        snapY = otherVal - (cur - current.top)
        const key = `h:${otherVal}`
        const gStart = Math.min(current.left, other.left)
        const gEnd = Math.max(current.right, other.right)
        addGuide(guideMap, key, 'horizontal', otherVal, gStart, gEnd, edge)
      }
    }
  }

  if (snapX === null && snapY === null) return null

  return {
    x: snapX ?? current.left,
    y: snapY ?? current.top,
    guides: Array.from(guideMap.values()),
  }
}

// ─── Distribution ───

export interface DistributionResult {
  positions: Map<string, number>
}

export function distributeElements(
  elements: { id: string; x: number; y: number; width: number; height: number }[],
  axis: 'horizontal' | 'vertical',
): DistributionResult | null {
  if (elements.length < 3) return null

  const sorted = [...elements].sort((a, b) => axis === 'horizontal' ? a.x - b.x : a.y - b.y)

  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  const totalSpan = axis === 'horizontal'
    ? (last.x + last.width) - first.x
    : (last.y + last.height) - first.y

  const totalContentSize = sorted.reduce((sum, el) => {
    return sum + (axis === 'horizontal' ? el.width : el.height)
  }, 0)

  const gap = (totalSpan - totalContentSize) / (sorted.length - 1)

  const positions = new Map<string, number>()
  let currentPos = axis === 'horizontal' ? first.x : first.y

  for (let i = 0; i < sorted.length; i++) {
    const el = sorted[i]
    positions.set(el.id, currentPos)
    currentPos += (axis === 'horizontal' ? el.width : el.height) + gap
  }

  return { positions }
}
