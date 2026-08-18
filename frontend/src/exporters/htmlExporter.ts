import type { Project, Element, TextElement, ImageElement, ShapeElement, ContainerElement, ButtonElement, GroupElement, PathElement, IconElement } from '@/types'
import { getIconPaths } from '@/lib/iconData'
import { backgroundCSSProperty, isGradient, parseGradient, gradientToSvgFill } from '@/lib/gradientUtils'
import { googleFontURL, isSystemFont, FONT_FORMAT_MAP } from '@/lib/googleFonts'

function shadowCSS(element: Element): string {
  const shadows = element.shadows?.filter((s) => s.color && s.blur && s.blur > 0) ?? []
  if (shadows.length === 0) return ''
  const parts = shadows.map((s) => {
    const inset = element.type !== 'text' && s.inset ? ' inset' : ''
    const spread = s.spread ?? 0
    return `${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${spread}px ${s.color}${inset}`
  })
  const prop = element.type === 'text' ? 'text-shadow' : 'box-shadow'
  return `${prop}: ${parts.join(', ')};`
}

function filterCSS(element: Element): string {
  const f = element.filter
  const parts: string[] = []
  if (f?.blur) parts.push(`blur(${f.blur}px)`)
  if (f?.brightness) parts.push(`brightness(${f.brightness}%)`)
  if (f?.contrast) parts.push(`contrast(${f.contrast}%)`)
  if (f?.grayscale) parts.push(`grayscale(${f.grayscale}%)`)
  const dropShadows = element.dropShadow ?? []
  for (const ds of dropShadows) {
    if (ds.color && ds.blur > 0) {
      parts.push(`drop-shadow(${ds.offsetX || 0}px ${ds.offsetY || 0}px ${ds.blur}px ${ds.color})`)
    }
  }
  if (parts.length === 0) return ''
  return `filter: ${parts.join(' ')};`
}

function backdropFilterCSS(element: Element): string {
  const f = element.backdropFilter
  if (!f) return ''
  const parts: string[] = []
  if (f.blur) parts.push(`blur(${f.blur}px)`)
  if (f.brightness) parts.push(`brightness(${f.brightness}%)`)
  if (f.contrast) parts.push(`contrast(${f.contrast}%)`)
  if (f.grayscale) parts.push(`grayscale(${f.grayscale}%)`)
  if (parts.length === 0) return ''
  const value = parts.join(' ')
  return `-webkit-backdrop-filter: ${value}; backdrop-filter: ${value};`
}

function transformCSS(element: Element, baseRotation: number): string {
  const transforms: string[] = []
  if (element.scale !== undefined && element.scale !== 1) {
    transforms.push(`scale(${element.scale})`)
  }
  if (baseRotation !== 0) {
    transforms.push(`rotate(${baseRotation}deg)`)
  }
  if (element.skewX !== undefined && element.skewX !== 0) {
    transforms.push(`skewX(${element.skewX}deg)`)
  }
  if (element.skewY !== undefined && element.skewY !== 0) {
    transforms.push(`skewY(${element.skewY}deg)`)
  }
  if (transforms.length === 0) return ''
  return `transform: ${transforms.join(' ')};`
}

function blendModeCSS(element: Element): string {
  if (element.blendMode && element.blendMode !== 'normal') {
    return `mix-blend-mode: ${element.blendMode};`
  }
  return ''
}

function customCSS(element: Element): string {
  return element.customCSS || ''
}

function cssStyle(element: Element, offsetX = 0, offsetY = 0): string {
  let shadow = shadowCSS(element)
  let filter = filterCSS(element)

  // Path e Elementos com clip path: drop-shadow em vez de box-shadow para sombra seguir o contorno
  const clipElementTypes = ['path', 'image', 'shape', 'button', 'container', 'pasta']
  const clipShadows = clipElementTypes.includes(element.type) && (element as any).pathData
    ? element.shadows?.filter((s) => s.color && s.blur && s.blur > 0 && !s.inset) ?? [] : []
  if (clipShadows.length > 0) {
    const drops = clipShadows.map((s) =>
      `drop-shadow(${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${s.color})`
    ).join(' ')
    if (filter) {
      filter = filter.replace(/;\s*$/, '') + ' ' + drops + ';'
    } else {
      filter = `filter: ${drops};`
    }
    shadow = ''
  }

  const backdrop = backdropFilterCSS(element)
  const transform = transformCSS(element, element.rotation)
  const blend = blendModeCSS(element)
  const custom = customCSS(element)
  const base = `
    position: absolute;
    left: ${element.x - offsetX}px;
    top: ${element.y - offsetY}px;
    width: ${element.width}px;
    height: ${element.height}px;
    ${transform || `transform: rotate(${element.rotation}deg);`}
    opacity: ${element.opacity ?? 1};
    z-index: ${element.zIndex};
    ${shadow}
    ${filter}
    ${backdrop}
    ${blend}
    ${custom}
  `.trim()

  switch (element.type) {
    case 'text': {
      const t = element as TextElement
      return `
        ${base}
        font-family: '${t.fontFamily ?? 'Inter'}', sans-serif;
        font-size: ${t.fontSize ?? 16}px;
        font-weight: ${t.fontWeight ?? 400};
        font-style: ${t.fontStyle ?? 'normal'};
        color: ${t.color ?? '#000000'};
        text-align: ${t.textAlign ?? 'left'};
        line-height: ${t.lineHeight ?? 1.2};
        letter-spacing: ${t.letterSpacing ?? 0}px;
        margin: 0;
        overflow: visible;
      `.replace(/\n\s+/g, ' ')
    }
    case 'image': {
      const img = element as ImageElement
      return `
        ${base}
        border-radius: ${img.borderRadius ?? 0}px;
        object-fit: cover;
      `.replace(/\n\s+/g, ' ')
    }
    case 'shape': {
      const s = element as ShapeElement
      const radius = s.shapeType === 'circle' ? '50%' : `${s.borderRadius}px`
      const clipCSS = s.pathData ? `clip-path: path('${s.pathData.replace(/'/g, "\\'")}'); -webkit-clip-path: path('${s.pathData.replace(/'/g, "\\'")}');` : ''
      return `
        ${base}
        ${backgroundCSSProperty(s.backgroundColor)}
        border-radius: ${radius};
        border: ${s.borderWidth}px ${s.borderStyle} ${s.borderColor};
        ${clipCSS}
      `.replace(/\n\s+/g, ' ')
    }
    case 'container': {
      const c = element as ContainerElement
      return `
        ${base}
        ${backgroundCSSProperty(c.backgroundColor)}
        border-radius: ${c.borderRadius}px;
        border: ${c.borderWidth}px ${c.borderStyle} ${c.borderColor};
        padding: ${c.padding}px;
        box-sizing: border-box;
        ${c.overflowHidden ? 'overflow: hidden;' : ''}
      `.replace(/\n\s+/g, ' ')
    }
    case 'button': {
      const b = element as ButtonElement
      const clipCSS = b.pathData ? `clip-path: path('${b.pathData.replace(/'/g, "\\'")}'); -webkit-clip-path: path('${b.pathData.replace(/'/g, "\\'")}');` : ''
      return `
        ${base}
        font-family: '${b.fontFamily ?? 'Inter'}', sans-serif;
        font-size: ${b.fontSize ?? 16}px;
        font-weight: ${b.fontWeight ?? 400};
        color: ${b.color ?? '#000000'};
        ${backgroundCSSProperty(b.backgroundColor)}
        border-radius: ${b.borderRadius}px;
        border: ${b.borderWidth}px ${b.borderStyle} ${b.borderColor};
        text-align: ${b.textAlign ?? 'center'};
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-sizing: border-box;
        ${clipCSS}
      `.replace(/\n\s+/g, ' ')
    }
    case 'path': {
      return base
    }
    default:
      return base
  }
}

function htmlContent(element: Element, allElements: Element[], offsetX = 0, offsetY = 0): string {
  switch (element.type) {
    case 'text': {
      const t = element as TextElement
      return `<p style="${cssStyle(element, offsetX, offsetY)}">${escapeHtml(t.content)}</p>`
    }
    case 'image': {
      const img = element as ImageElement
      const style = cssStyle(element, offsetX, offsetY)
      if (img.pathData) {
        const escapedPath = img.pathData.replace(/'/g, "\\'")
        const clipStyle = `clip-path: path('${escapedPath}');-webkit-clip-path: path('${escapedPath}');width:100%;height:100%;`
        return `<div style="${style}"><div style="${clipStyle}"><img src="${escapeHtml(img.src)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" /></div></div>`
      }
      return `<img src="${escapeHtml(img.src)}" alt="" style="${style}" />`
    }
    case 'shape': {
      return `<div style="${cssStyle(element, offsetX, offsetY)}"></div>`
    }
    case 'container': {
      const c = element as ContainerElement
      const childOffsetX = c.x + (c.borderWidth || 0)
      const childOffsetY = c.y + (c.borderWidth || 0)
      const childrenHtml = (c.children ?? [])
        .map((childId) => allElements.find((el) => el.id === childId))
        .filter(Boolean)
        .map((child) => htmlContent(child!, allElements, childOffsetX, childOffsetY))
        .join('\n')
      return `<div style="${cssStyle(element, offsetX, offsetY)}">\n${childrenHtml}\n</div>`
    }
    case 'pasta': {
      const p = element as import('@/types').PastaElement
      const childOffsetX = p.x + (p.borderWidth || 0)
      const childOffsetY = p.y + (p.borderWidth || 0)
      const childrenHtml = (p.children ?? [])
        .map((childId) => allElements.find((el) => el.id === childId))
        .filter(Boolean)
        .map((child) => htmlContent(child!, allElements, childOffsetX, childOffsetY))
        .join('\n')
      return `<div style="${cssStyle(element, offsetX, offsetY)}">\n${childrenHtml}\n</div>`
    }
    case 'button': {
      const b = element as ButtonElement
      return `<button style="${cssStyle(element, offsetX, offsetY)}">${escapeHtml(b.content)}</button>`
    }
    case 'icon': {
      const ic = element as IconElement
      const iconData = getIconPaths(ic.iconName)
      if (!iconData) return `<div style="${cssStyle(element, offsetX, offsetY)}"></div>`
      const scale = ic.size / 24
      const cx = ic.width / 2
      const cy = ic.height / 2
      const half = ic.size / 2
      const svgX = cx - half
      const svgY = cy - half
      const pathsHtml = iconData.paths.map(d =>
        `    <path d="${escapeHtml(d)}" fill="none" stroke="${ic.color}" stroke-width="${ic.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />`
      ).join('\n')
      return `<div style="${cssStyle(element, offsetX, offsetY)}">
  <svg viewBox="0 0 24 24" style="position:absolute;left:${svgX}px;top:${svgY}px;width:${ic.size}px;height:${ic.size}px;overflow:visible;" xmlns="http://www.w3.org/2000/svg">
${pathsHtml}
  </svg>
</div>`
    }
    case 'path': {
      const p = element as PathElement
      const svgWidth = element.width
      const svgHeight = element.height
      const gradient = isGradient(p.fillColor) ? parseGradient(p.fillColor) : null
      const svgFill = gradient ? gradientToSvgFill(gradient, `grad-${p.id}`) : null
      const fill = svgFill ? svgFill.fill : p.fillColor
      const defs = svgFill && svgFill.defs ? `\n${svgFill.defs}\n` : ''
      return `<div style="${cssStyle(element, offsetX, offsetY)}">
  <svg viewBox="0 0 ${svgWidth} ${svgHeight}" style="width:100%;height:100%;overflow:visible;" xmlns="http://www.w3.org/2000/svg">
${defs}    <path d="${escapeHtml(p.pathData)}" fill="${fill}" stroke="${p.strokeColor}" stroke-width="${p.strokeWidth}" stroke-linecap="${(p as any).strokeLinecap || 'round'}" stroke-linejoin="${(p as any).strokeLinejoin || 'round'}"${(p as any).strokeDasharray ? ` stroke-dasharray="${(p as any).strokeDasharray}"` : ''} />
  </svg>
</div>`
    }
    case 'group':
      return ''
    default:
      return ''
  }
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}

export function generateHTML(project: Project, customFonts?: Array<{ name: string; url: string; format: string }>): string {
  const sorted = [...project.elements].sort((a, b) => a.zIndex - b.zIndex)

  const fonts = new Set<string>()
  for (const el of sorted) {
    if (el.type === 'text' || el.type === 'button') {
      const fontFamily = el.type === 'text'
        ? (el as TextElement).fontFamily
        : (el as ButtonElement).fontFamily
      if (fontFamily) fonts.add(fontFamily)
    }
  }

  const fontLinks = [...fonts]
    .filter((f) => !isSystemFont(f))
    .map((f) => `  <link href="${googleFontURL(f)}" rel="stylesheet" />`)
    .join('\n')

  let fontFaces = ''
  if (customFonts && customFonts.length > 0) {
    fontFaces = customFonts
      .map(
        (font) => `  @font-face {
    font-family: '${font.name}';
    src: url('${font.url}') format('${FONT_FORMAT_MAP[font.format] || font.format}');
    font-weight: normal;
    font-style: normal;
  }`
      )
      .join('\n')
  }

  const childIds = new Set(
    sorted.flatMap((el) => {
      if (el.type === 'group') return (el as GroupElement).children ?? []
      if (el.type === 'container') return (el as any).children ?? []
      if (el.type === 'pasta') return (el as any).children ?? []
      return []
    })
  )

  const bodyContent = sorted
    .filter((el) => !childIds.has(el.id) && el.type !== 'group' && el.visible !== false)
    .map((el) => `    ${htmlContent(el, sorted, 0, 0)}`)
    .join('\n')

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(project.name)}</title>
${fontLinks}
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      width: ${project.canvas.width}px;
      height: ${project.canvas.height}px;
      overflow: hidden;
      position: relative;
      background: #ffffff;
    }
${fontFaces}
  </style>
</head>
<body>
${bodyContent}
</body>
</html>`
}

let clipIdCounter = 0

export function convertClipPathsToSVG(html: string): string {
  clipIdCounter = 0
  // Match divs with clip-path: path('...')
  return html.replace(
    /<div\s+style="([^"]*clip-path:\s*path\('([^']+)'\)[^"]*)">/g,
    (match, styleAttr, pathData) => {
      const id = `clip-${clipIdCounter++}`

      // Extract position and size from the style
      const leftMatch = styleAttr.match(/left:\s*([\d.]+)px/)
      const topMatch = styleAttr.match(/top:\s*([\d.]+)px/)
      const widthMatch = styleAttr.match(/width:\s*([\d.]+)px/)
      const heightMatch = styleAttr.match(/height:\s*([\d.]+)px/)

      const left = leftMatch ? parseFloat(leftMatch[1]) : 0
      const top = topMatch ? parseFloat(topMatch[1]) : 0
      const width = widthMatch ? parseFloat(widthMatch[1]) : 100
      const height = heightMatch ? parseFloat(heightMatch[1]) : 100

      // Extract background color if present
      const bgMatch = styleAttr.match(/background(?:-color)?:\s*([^;]+)/)
      const bgColor = bgMatch ? bgMatch[1].trim() : 'transparent'

      // Extract border if present
      const borderMatch = styleAttr.match(/border:\s*([^;]+)/)
      const border = borderMatch ? borderMatch[1].trim() : ''

      // Extract border-radius if present
      const radiusMatch = styleAttr.match(/border-radius:\s*([^;]+)/)
      const borderRadius = radiusMatch ? radiusMatch[1].trim() : '0'

      // Build replacement SVG
      const svg = `<svg style="position:absolute;left:${left}px;top:${top}px;width:${width}px;height:${height}px;overflow:visible;" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="${id}">
      <path d="${pathData}" />
    </clipPath>
  </defs>
  <rect clip-path="url(#${id})" width="${width}" height="${height}" fill="${bgColor}" ${border ? `stroke="${border.split(' ').pop() || '#000'}" stroke-width="${border.split(' ')[0] || '0'}"` : ''} ${borderRadius !== '0' ? `rx="${borderRadius}"` : ''} />
</svg>`

      return svg
    }
  )
}
