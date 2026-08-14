export function toHexAlpha(color: string): string {
  if (!color || color === 'transparent') return '#00000000'

  if (color.startsWith('#')) {
    if (color.length === 9) return color
    if (color.length === 7) return color + 'FF'
    if (color.length === 4) {
      const r = color[1], g = color[2], b = color[3]
      return `#${r}${r}${g}${g}${b}${b}FF`
    }
    return '#000000FF'
  }

  const rgba = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
  if (rgba) {
    const r = parseInt(rgba[1]).toString(16).padStart(2, '0')
    const g = parseInt(rgba[2]).toString(16).padStart(2, '0')
    const b = parseInt(rgba[3]).toString(16).padStart(2, '0')
    const a = rgba[4] !== undefined ? Math.round(parseFloat(rgba[4]) * 255).toString(16).padStart(2, '0') : 'FF'
    return `#${r}${g}${b}${a}`
  }

  return '#000000FF'
}

export function fromHexAlpha(hexAlpha: string): string {
  if (!hexAlpha || hexAlpha.length < 7) return '#000000'

  const r = parseInt(hexAlpha.slice(1, 3), 16)
  const g = parseInt(hexAlpha.slice(3, 5), 16)
  const b = parseInt(hexAlpha.slice(5, 7), 16)
  const a = hexAlpha.length >= 9 ? parseInt(hexAlpha.slice(7, 9), 16) : 255

  if (a === 0) return 'transparent'
  if (a === 255) {
    const rr = r.toString(16).padStart(2, '0')
    const gg = g.toString(16).padStart(2, '0')
    const bb = b.toString(16).padStart(2, '0')
    return `#${rr}${gg}${bb}`
  }
  return `rgba(${r},${g},${b},${(a / 255).toFixed(2)})`
}

export function withAlpha(color: string, alpha: number): string {
  const HEX = /^#[0-9a-fA-F]{3,8}$/
  const RGB = /^rgba?\(/
  if (!HEX.test(color) && !RGB.test(color)) return color

  const hex = toHexAlpha(color)
  if (!hex || hex.length < 7) return color

  const currentA = parseInt(hex.slice(7, 9), 16) || 0
  if (currentA < 255) return color

  const a = Math.round(Math.min(Math.max(alpha, 0), 1) * 255)
  if (a === 255) return fromHexAlpha(hex)
  return fromHexAlpha(`${hex.slice(0, 7)}${a.toString(16).padStart(2, '0')}`)
}

export function isOpaqueColor(color: string): boolean {
  if (!color || color === 'transparent') return false

  const HEX = /^#[0-9a-fA-F]{3,8}$/
  const RGB = /^rgba?\(/
  if (!HEX.test(color) && !RGB.test(color)) return false

  const hex = toHexAlpha(color)
  return hex.length >= 9 && hex.slice(7, 9) === 'FF'
}
