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

// ─── Alignment snapping (CTRL + drag) ───

export interface GuideLine {
  orientation: 'vertical' | 'horizontal'
  position: number
  start: number
  end: number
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
}): ElementEdges | null {
  if (!el.id || el.x === undefined || el.y === undefined) return null
  return {
    id: el.id,
    left: el.x,
    right: el.x + (el.width ?? 0),
    centerX: el.x + (el.width ?? 0) / 2,
    top: el.y,
    bottom: el.y + (el.height ?? 0),
    centerY: el.y + (el.height ?? 0) / 2,
  }
}

export function findAlignment(
  current: ElementEdges,
  others: ElementEdges[],
  threshold: number = 5
): AlignmentResult | null {
  let snapX: number | null = null
  let snapY: number | null = null
  let bestXDist = threshold
  let bestYDist = threshold
  const guideMap = new Map<string, GuideLine>()

  for (const other of others) {
    if (other.id === current.id) continue

    // X alignments (vertical guides)
    const xChecks = [
      { cur: current.left, other: other.left },
      { cur: current.left, other: other.right },
      { cur: current.right, other: other.left },
      { cur: current.right, other: other.right },
      { cur: current.centerX, other: other.centerX },
    ]

    for (const { cur, other: otherVal } of xChecks) {
      const dist = Math.abs(cur - otherVal)
      if (dist <= threshold && dist <= bestXDist) {
        bestXDist = dist
        snapX = otherVal - (cur - current.left)
        const key = `v:${otherVal}`
        const existing = guideMap.get(key)
        const gStart = Math.min(current.top, other.top)
        const gEnd = Math.max(current.bottom, other.bottom)
        if (existing) {
          existing.start = Math.min(existing.start, gStart)
          existing.end = Math.max(existing.end, gEnd)
        } else {
          guideMap.set(key, {
            orientation: 'vertical',
            position: otherVal,
            start: gStart,
            end: gEnd,
          })
        }
      }
    }

    // Y alignments (horizontal guides)
    const yChecks = [
      { cur: current.top, other: other.top },
      { cur: current.top, other: other.bottom },
      { cur: current.bottom, other: other.top },
      { cur: current.bottom, other: other.bottom },
      { cur: current.centerY, other: other.centerY },
    ]

    for (const { cur, other: otherVal } of yChecks) {
      const dist = Math.abs(cur - otherVal)
      if (dist <= threshold && dist <= bestYDist) {
        bestYDist = dist
        snapY = otherVal - (cur - current.top)
        const key = `h:${otherVal}`
        const existing = guideMap.get(key)
        const gStart = Math.min(current.left, other.left)
        const gEnd = Math.max(current.right, other.right)
        if (existing) {
          existing.start = Math.min(existing.start, gStart)
          existing.end = Math.max(existing.end, gEnd)
        } else {
          guideMap.set(key, {
            orientation: 'horizontal',
            position: otherVal,
            start: gStart,
            end: gEnd,
          })
        }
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
