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

export function setGradientAngle(gradientStr: string, newAngleDeg: number): string {
  return gradientStr.replace(
    /(linear-gradient\(\s*)\d+(?:\.\d+)?deg/,
    `$1${newAngleDeg}deg`,
  )
}
