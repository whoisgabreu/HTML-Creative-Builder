import type { Vertex, VertexType, PathElement, ShapeElement } from '../types'

export function rectToPath(w: number, h: number, borderRadius?: number): { pathData: string; vertices: Vertex[] } {
  const r = Math.min(borderRadius ?? 0, w / 2, h / 2)
  let pathData: string
  let vertices: Vertex[]

  if (r <= 0) {
    pathData = `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z`
    vertices = [
      { x: 0, y: 0, type: 'straight' },
      { x: w, y: 0, type: 'straight' },
      { x: w, y: h, type: 'straight' },
      { x: 0, y: h, type: 'straight' },
    ]
  } else {
    pathData = `M ${r} 0 L ${w - r} 0 Q ${w} 0 ${w} ${r} L ${w} ${h - r} Q ${w} ${h} ${w - r} ${h} L ${r} ${h} Q 0 ${h} 0 ${h - r} L 0 ${r} Q 0 0 ${r} 0 Z`
    vertices = [
      { x: 0, y: 0, type: 'mirrored', handleOut: { x: r, y: 0 } },
      { x: w, y: 0, type: 'mirrored', handleIn: { x: w - r, y: 0 } },
      { x: w, y: h, type: 'mirrored', handleIn: { x: w, y: h - r } },
      { x: 0, y: h, type: 'mirrored', handleOut: { x: 0, y: h - r } },
    ]
  }

  return { pathData, vertices }
}

export function shapeToPath(el: ShapeElement): { pathData: string; vertices: Vertex[] } {
  const w = el.width
  const h = el.height
  let vertices: Vertex[]

  if (el.shapeType === 'circle') {
    const rx = w / 2
    const ry = h / 2
    const cx = rx
    const cy = ry
    const k = 0.5522847498
    const pathData = `M ${cx} 0 C ${cx + rx * k} 0 ${w} ${cy - ry * k} ${w} ${cy} C ${w} ${cy + ry * k} ${cx + rx * k} ${h} ${cx} ${h} C ${cx - rx * k} ${h} 0 ${cy + ry * k} 0 ${cy} C 0 ${cy - ry * k} ${cx - rx * k} 0 ${cx} 0 Z`
    vertices = [
      { x: cx, y: 0, type: 'mirrored', handleIn: { x: cx - rx * k, y: 0 }, handleOut: { x: cx + rx * k, y: 0 } },
      { x: w, y: cy, type: 'mirrored', handleIn: { x: w, y: cy - ry * k }, handleOut: { x: w, y: cy + ry * k } },
      { x: cx, y: h, type: 'mirrored', handleIn: { x: cx + rx * k, y: h }, handleOut: { x: cx - rx * k, y: h } },
      { x: 0, y: cy, type: 'mirrored', handleIn: { x: 0, y: cy + ry * k }, handleOut: { x: 0, y: cy - ry * k } },
    ]
    return { pathData, vertices }
  }

  if (el.shapeType === 'triangle') {
    const pathData = `M ${w / 2} 0 L ${w} ${h} L 0 ${h} Z`
    vertices = [
      { x: w / 2, y: 0, type: 'straight' },
      { x: w, y: h, type: 'straight' },
      { x: 0, y: h, type: 'straight' },
    ]
    return { pathData, vertices }
  }

  return rectToPath(w, h, el.borderRadius)
}

function svgPathToPoints(pathData: string): { x: number; y: number; command: string }[] {
  const re = /([MLQCSTZmlqcz])\s*([\d.\-\s,e]*)/g
  const points: { x: number; y: number; command: string }[] = []
  let match: RegExpExecArray | null
  while ((match = re.exec(pathData)) !== null) {
    const cmd = match[1]
    const nums = match[2].trim().split(/[\s,]+/).filter(Boolean).map(Number)
    if (cmd === 'Z' || cmd === 'z') continue
    if (cmd === 'M' || cmd === 'L' || cmd === 'm' || cmd === 'l') {
      for (let i = 0; i + 1 < nums.length; i += 2) {
        points.push({ x: nums[i], y: nums[i + 1], command: cmd })
      }
    } else if (cmd === 'Q' || cmd === 'q') {
      if (nums.length >= 4) {
        points.push({ x: nums[2], y: nums[3], command: cmd })
      }
    } else if (cmd === 'C' || cmd === 'c') {
      if (nums.length >= 6) {
        points.push({ x: nums[4], y: nums[5], command: cmd })
      }
    }
  }
  return points
}

export function parsePathToVertices(pathData: string): Vertex[] {
  const pts = svgPathToPoints(pathData)
  if (pts.length === 0) {
    return [
      { x: 0, y: 0, type: 'straight' },
      { x: 100, y: 0, type: 'straight' },
      { x: 100, y: 100, type: 'straight' },
      { x: 0, y: 100, type: 'straight' },
    ]
  }
  return pts.map(p => ({ x: p.x, y: p.y, type: 'straight' as VertexType }))
}

export function verticesToPathData(vertices: Vertex[], closed: boolean = true): string {
  if (vertices.length === 0) return ''
  let d = `M ${vertices[0].x} ${vertices[0].y}`
  for (let i = 1; i < vertices.length; i++) {
    const v = vertices[i]
    const prev = vertices[i - 1]
    if (prev.handleOut && v.handleIn) {
      d += ` C ${prev.handleOut.x} ${prev.handleOut.y}, ${v.handleIn.x} ${v.handleIn.y}, ${v.x} ${v.y}`
    } else if (prev.handleOut) {
      d += ` Q ${prev.handleOut.x} ${prev.handleOut.y}, ${v.x} ${v.y}`
    } else if (v.handleIn) {
      d += ` Q ${v.handleIn.x} ${v.handleIn.y}, ${v.x} ${v.y}`
    } else {
      d += ` L ${v.x} ${v.y}`
    }
  }
  if (closed) {
    const first = vertices[0]
    const last = vertices[vertices.length - 1]
    if (last.handleOut && first.handleIn) {
      d += ` C ${last.handleOut.x} ${last.handleOut.y}, ${first.handleIn.x} ${first.handleIn.y}, ${first.x} ${first.y} Z`
    } else if (last.handleOut) {
      d += ` Q ${last.handleOut.x} ${last.handleOut.y}, ${first.x} ${first.y} Z`
    } else if (first.handleIn) {
      d += ` Q ${first.handleIn.x} ${first.handleIn.y}, ${first.x} ${first.y} Z`
    } else {
      d += ` Z`
    }
  }
  return d
}

function distanceToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax
  const dy = by - ay
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return Math.hypot(px - ax, py - ay)
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq
  t = Math.max(0, Math.min(1, t))
  const closestX = ax + t * dx
  const closestY = ay + t * dy
  return Math.hypot(px - closestX, py - closestY)
}

export function findClosestEdge(
  vertices: Vertex[], px: number, py: number
): { indexA: number; indexB: number; t: number; dist: number } | null {
  let best: { indexA: number; indexB: number; t: number; dist: number } | null = null
  for (let i = 0; i < vertices.length; i++) {
    const next = (i + 1) % vertices.length
    const ax = vertices[i].x, ay = vertices[i].y
    const bx = vertices[next].x, by = vertices[next].y
    const dx = bx - ax, dy = by - ay
    const lenSq = dx * dx + dy * dy
    if (lenSq === 0) continue
    let t = ((px - ax) * dx + (py - ay) * dy) / lenSq
    t = Math.max(0, Math.min(1, t))
    const cx = ax + t * dx, cy = ay + t * dy
    const dist = Math.hypot(px - cx, py - cy)
    if (!best || dist < best.dist) {
      best = { indexA: i, indexB: next, t, dist }
    }
  }
  return best
}

export function insertVertex(vertices: Vertex[], px: number, py: number): { vertices: Vertex[]; index: number } | null {
  const edge = findClosestEdge(vertices, px, py)
  if (!edge || edge.dist > 50) return null
  const newVertex: Vertex = { x: px, y: py, type: 'straight' }
  const result = [...vertices]
  const insertAt = edge.indexA + 1
  result.splice(insertAt, 0, newVertex)
  return { vertices: result, index: insertAt }
}

export function removeVertex(vertices: Vertex[], index: number): Vertex[] {
  if (vertices.length <= 3) return vertices
  return vertices.filter((_, i) => i !== index)
}

export function updateVertex(vertices: Vertex[], index: number, x: number, y: number): Vertex[] {
  return vertices.map((v, i) => (i === index ? { ...v, x, y } : v))
}

export function updateHandle(
  vertices: Vertex[], index: number, handle: 'handleIn' | 'handleOut', x: number, y: number, mirror: boolean
): Vertex[] {
  return vertices.map((v, i) => {
    if (i !== index) return v
    const updated = { ...v, [handle]: { x, y } }
    if (mirror && v.type === 'mirrored') {
      const otherHandle = handle === 'handleIn' ? 'handleOut' : 'handleIn'
      const dx = x - v.x
      const dy = y - v.y
      updated[otherHandle] = { x: v.x - dx, y: v.y - dy }
    }
    return updated
  })
}

export function curveToPath(w: number, h: number): { pathData: string; vertices: Vertex[] } {
  const cx = w / 2
  const cy = h / 2
  const dx = w * 0.35
  const dy = h * 0.3
  const vertices: Vertex[] = [
    { x: cx - dx, y: cy, type: 'straight' },
    { x: cx, y: cy - dy, type: 'mirrored', handleIn: { x: cx - dx * 0.4, y: cy - dy * 0.3 }, handleOut: { x: cx + dx * 0.4, y: cy - dy * 0.3 } },
    { x: cx + dx, y: cy, type: 'mirrored', handleIn: { x: cx + dx * 0.4, y: cy + dy * 0.3 }, handleOut: { x: cx + dx * 0.4 + 10, y: cy + dy * 0.3 } },
  ]
  return { pathData: verticesToPathData(vertices, false), vertices }
}

export function toggleVertexType(vertices: Vertex[], index: number): Vertex[] {
  return vertices.map((v, i) => {
    if (i !== index) return v
    const newType = v.type === 'straight' ? 'mirrored' : 'straight'
    if (newType === 'mirrored' && !v.handleOut) {
      return { ...v, type: newType, handleOut: { x: v.x + 30, y: v.y } }
    }
    return { ...v, type: newType }
  })
}

export function simplifyVertices(vertices: Vertex[], tolerance: number): Vertex[] {
  if (vertices.length <= 2) return vertices
  let maxDist = 0
  let maxIdx = 0
  const first = vertices[0]
  const last = vertices[vertices.length - 1]
  for (let i = 1; i < vertices.length - 1; i++) {
    const d = distanceToSegment(vertices[i].x, vertices[i].y, first.x, first.y, last.x, last.y)
    if (d > maxDist) {
      maxDist = d
      maxIdx = i
    }
  }
  if (maxDist > tolerance) {
    const left = simplifyVertices(vertices.slice(0, maxIdx + 1), tolerance)
    const right = simplifyVertices(vertices.slice(maxIdx), tolerance)
    return [...left.slice(0, -1), ...right]
  }
  return [first, last]
}
