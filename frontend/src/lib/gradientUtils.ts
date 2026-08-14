const GRADIENT_RE = /^(linear-gradient|radial-gradient|conic-gradient)\(/

export function isGradient(value: string): boolean {
  return value ? GRADIENT_RE.test(value.trim()) : false
}

export function backgroundCSSProperty(value: string): string {
  if (isGradient(value)) {
    return `background: ${value};`
  }
  return `background-color: ${value};`
}

export function gradientFirstColor(value: string): string {
  const v = value.trim()
  const parenStart = v.indexOf('(')
  if (parenStart === -1) return v
  const inner = v.slice(parenStart + 1, v.lastIndexOf(')'))
  const parts = splitGradientArgs(inner)
  for (const part of parts) {
    const trimmed = part.trim()
    if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) return trimmed
    if (/^rgba?\(/.test(trimmed)) return trimmed
    if (/^hsla?\(/.test(trimmed)) return trimmed
    const colorMatch = trimmed.match(/(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))/)
    if (colorMatch) return colorMatch[1]
  }
  return '#000000'
}

function splitGradientArgs(s: string): string[] {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const ch of s) {
    if (ch === '(') depth++
    else if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      parts.push(current)
      current = ''
      continue
    }
    current += ch
  }
  if (current.trim()) parts.push(current)
  return parts
}

export interface GradientStop {
  color: string
  position: number
}

export interface ParsedGradient {
  type: 'linear' | 'radial' | 'conic'
  angle: number
  stops: GradientStop[]
}

export function parseGradient(value: string): ParsedGradient | null {
  const v = value.trim()
  const m = v.match(/^(linear-gradient|radial-gradient|conic-gradient)\((.*)\)$/s)
  if (!m) return null
  const type = m[1].replace(/-gradient$/, '') as ParsedGradient['type']
  const parts = splitGradientArgs(m[2])
  if (parts.length === 0) return null

  let angle = 135
  let stopArgs = parts
  if (type === 'linear') {
    const degMatch = parts[0].trim().match(/^(-?\d+(?:\.\d+)?)deg$/)
    if (degMatch) {
      angle = parseFloat(degMatch[1])
      stopArgs = parts.slice(1)
    }
  }

  const stops: { color: string; position: number | undefined }[] = stopArgs
    .map(parseGradientStop)
    .filter((s): s is { color: string; position: number | undefined } => s !== null)

  if (stops.length === 0) return null

  const allMissing = stops.every((s) => s.position === undefined)
  if (allMissing && stops.length > 1) {
    stops.forEach((s, i) => {
      s.position = (i / (stops.length - 1)) * 100
    })
  } else {
    let runStart = -1
    for (let i = 0; i <= stops.length; i++) {
      const known = i < stops.length && stops[i].position !== undefined
      if (!known && runStart === -1) runStart = i
      if (known || i === stops.length) {
        if (runStart !== -1) {
          const count = i - runStart
          const prevPos = runStart > 0 ? stops[runStart - 1].position! : 0
          const nextPos = i < stops.length ? stops[i].position! : 100
          const step = (nextPos - prevPos) / (count + 1)
          for (let k = 0; k < count; k++) {
            stops[runStart + k].position = prevPos + step * (k + 1)
          }
          runStart = -1
        }
      }
    }
  }

  return {
    type,
    angle,
    stops: stops.map((s) => ({ color: s.color, position: Math.round(s.position!) })),
  }
}

function parseGradientStop(arg: string): { color: string; position: number | undefined } | null {
  const trimmed = arg.trim()
  if (!trimmed) return null
  const posMatch = trimmed.match(/(\d+(?:\.\d+)?)%\s*$/)
  let colorStr = trimmed
  let position: number | undefined
  if (posMatch) {
    position = parseFloat(posMatch[1])
    colorStr = trimmed.slice(0, trimmed.lastIndexOf('%')).trim()
  }
  const color = extractColor(colorStr)
  if (!color) return null
  return { color, position }
}

function extractColor(s: string): string | null {
  const hex = s.match(/^#([0-9a-fA-F]{3,8})/)
  if (hex) return hex[0]
  const func = s.match(/^(?:rgba?|hsla?)\([^)]*\)/i)
  if (func) return func[0]
  if (/^[a-zA-Z][a-zA-Z0-9-]*$/.test(s)) return s
  return null
}

export function serializeGradient(g: ParsedGradient): string {
  const stops = g.stops
    .map((s) => `${s.color} ${Math.round(s.position)}%`)
    .join(', ')
  if (g.type === 'linear') return `linear-gradient(${Math.round(g.angle)}deg, ${stops})`
  return `${g.type}-gradient(${stops})`
}

export interface SvgGradientFill {
  defs: string
  fill: string
}

export function linearGradientVector(angle: number): { x1: string; y1: string; x2: string; y2: string } {
  const rad = (angle * Math.PI) / 180
  const ux = Math.sin(rad)
  const uy = -Math.cos(rad)
  const half = (Math.abs(ux) + Math.abs(uy)) / 2
  return {
    x1: (0.5 - ux * half).toFixed(4),
    y1: (0.5 - uy * half).toFixed(4),
    x2: (0.5 + ux * half).toFixed(4),
    y2: (0.5 + uy * half).toFixed(4),
  }
}

export function gradientToSvgFill(g: ParsedGradient, id: string): SvgGradientFill {
  const stops = g.stops
    .map((s) => `      <stop offset="${Math.round(s.position)}%" stop-color="${s.color}" />`)
    .join('\n')

  if (g.type === 'conic') {
    return { defs: '', fill: g.stops[0].color }
  }

  if (g.type === 'radial') {
    return {
      defs:
        `  <defs>\n` +
        `    <radialGradient id="${id}" gradientUnits="objectBoundingBox" cx="0.5" cy="0.5" r="0.5">\n` +
        `${stops}\n` +
        `    </radialGradient>\n` +
        `  </defs>`,
      fill: `url(#${id})`,
    }
  }

  const { x1, y1, x2, y2 } = linearGradientVector(g.angle)

  return {
    defs:
      `  <defs>\n` +
      `    <linearGradient id="${id}" gradientUnits="objectBoundingBox" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">\n` +
      `${stops}\n` +
      `    </linearGradient>\n` +
      `  </defs>`,
    fill: `url(#${id})`,
  }
}
