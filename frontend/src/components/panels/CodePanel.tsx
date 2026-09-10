import { useState, useMemo } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { generateHTML, projectForFrame } from '@/exporters/htmlExporter'
import { backgroundCSSProperty } from '@/lib/gradientUtils'
import type { Element } from '@/types'

function cssStyle(element: Element, offsetX = 0, offsetY = 0): string {
  const parts: string[] = [
    `position: absolute;`,
    `left: ${element.x - offsetX}px;`,
    `top: ${element.y - offsetY}px;`,
    `width: ${element.width}px;`,
    `height: ${element.height}px;`,
    `transform: rotate(${element.rotation}deg);`,
    `opacity: ${element.opacity};`,
    `z-index: ${element.zIndex};`,
  ]

  if (element.filter) {
    const filterParts: string[] = []
    if (element.filter.blur) filterParts.push(`blur(${element.filter.blur}px)`)
    if (element.filter.brightness) filterParts.push(`brightness(${element.filter.brightness}%)`)
    if (element.filter.contrast) filterParts.push(`contrast(${element.filter.contrast}%)`)
    if (element.filter.grayscale) filterParts.push(`grayscale(${element.filter.grayscale}%)`)
    if (filterParts.length > 0) {
      parts.push(`filter: ${filterParts.join(' ')};`)
    }
  }

  const shadows = element.shadows?.filter((s) => s.color && s.blur && s.blur > 0) ?? []
  const isImageClipped = element.type === 'image' && !!(element as any).pathData
  const useDropShadow = isImageClipped || element.type === 'path'

  if (useDropShadow) {
    const nonInset = shadows.filter((s) => !s.inset)
    if (nonInset.length > 0) {
      const drops = nonInset.map((s) =>
        `drop-shadow(${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${s.color})`
      ).join(' ')
      const filterIdx = parts.findIndex((p) => p.startsWith('filter:'))
      if (filterIdx >= 0) {
        parts[filterIdx] = parts[filterIdx].replace(/;\s*$/, '') + ' ' + drops + ';'
      } else {
        parts.push(`filter: ${drops};`)
      }
    }
    const insetShadows = shadows.filter((s) => s.inset)
    if (insetShadows.length > 0) {
      const prop = 'box-shadow'
      const values = insetShadows.map((s) => {
        const spread = s.spread ?? 0
        return `${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${spread}px ${s.color} inset`
      }).join(', ')
      parts.push(`${prop}: ${values};`)
    }
  } else if (shadows.length > 0) {
    const prop = element.type === 'text' ? 'text-shadow' : 'box-shadow'
    const values = shadows.map((s) => {
      const inset = element.type !== 'text' && s.inset ? ' inset' : ''
      const spread = s.spread ?? 0
      return `${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${spread}px ${s.color}${inset}`
    }).join(', ')
    parts.push(`${prop}: ${values};`)
  }

  if (element.scale !== undefined || element.skewX !== undefined || element.skewY !== undefined) {
    const transforms: string[] = [`rotate(${element.rotation}deg)`]
    if (element.scale !== undefined && element.scale !== 1) {
      transforms.unshift(`scale(${element.scale})`)
    }
    if (element.skewX !== undefined && element.skewX !== 0) {
      transforms.push(`skewX(${element.skewX}deg)`)
    }
    if (element.skewY !== undefined && element.skewY !== 0) {
      transforms.push(`skewY(${element.skewY}deg)`)
    }
    const transformIdx = parts.findIndex((p) => p.startsWith('transform:'))
    if (transformIdx >= 0) {
      parts[transformIdx] = `transform: ${transforms.join(' ')};`
    }
  }

  if (element.backdropFilter) {
    const bfParts: string[] = []
    if (element.backdropFilter.blur) bfParts.push(`blur(${element.backdropFilter.blur}px)`)
    if (element.backdropFilter.brightness) bfParts.push(`brightness(${element.backdropFilter.brightness}%)`)
    if (element.backdropFilter.contrast) bfParts.push(`contrast(${element.backdropFilter.contrast}%)`)
    if (element.backdropFilter.grayscale) bfParts.push(`grayscale(${element.backdropFilter.grayscale}%)`)
    if (bfParts.length > 0) {
      const value = bfParts.join(' ')
      parts.push(`-webkit-backdrop-filter: ${value}; backdrop-filter: ${value};`)
    }
  }

  if (element.blendMode && element.blendMode !== 'normal') {
    parts.push(`mix-blend-mode: ${element.blendMode};`)
  }

  if (element.customCSS) {
    parts.push(element.customCSS)
  }

  switch (element.type) {
    case 'text': {
      const t = element as import('@/types').TextElement
      parts.push(
        `font-family: '${t.fontFamily ?? 'Inter'}', sans-serif;`,
        `font-size: ${t.fontSize}px;`,
        `font-weight: ${t.fontWeight};`,
        `font-style: ${t.fontStyle};`,
        `color: ${t.color};`,
        `text-align: ${t.textAlign};`,
        `line-height: ${t.lineHeight};`,
        `letter-spacing: ${t.letterSpacing}px;`,
        `margin: 0;`,
        `overflow: hidden;`,
      )
      break
    }
    case 'image': {
      parts.push(`border-radius: ${element.borderRadius}px;`, `object-fit: cover;`)
      break
    }
    case 'shape': {
      const s = element as import('@/types').ShapeElement
      const radius = s.shapeType === 'circle' ? '50%' : `${s.borderRadius}px`
      parts.push(
        `${backgroundCSSProperty(s.backgroundColor)}`,
        `border-radius: ${radius};`,
        `border: ${s.borderWidth}px ${s.borderStyle} ${s.borderColor};`,
      )
      break
    }
    case 'container': {
      const c = element as import('@/types').ContainerElement
      parts.push(
        `${backgroundCSSProperty(c.backgroundColor)}`,
        `border-radius: ${c.borderRadius}px;`,
        `border: ${c.borderWidth}px ${c.borderStyle} ${c.borderColor};`,
        `padding: ${c.padding}px;`,
        `box-sizing: border-box;`,
        `position: relative;`,
      )
      if (c.overflowHidden) {
        parts.push(`overflow: hidden;`)
      }
      break
    }
    case 'button': {
      const b = element as import('@/types').ButtonElement
      parts.push(
        `font-family: '${b.fontFamily ?? 'Inter'}', sans-serif;`,
        `font-size: ${b.fontSize}px;`,
        `font-weight: ${b.fontWeight};`,
        `color: ${b.color};`,
        `${backgroundCSSProperty(b.backgroundColor)}`,
        `border-radius: ${b.borderRadius}px;`,
        `border: ${b.borderWidth}px ${b.borderStyle} ${b.borderColor};`,
        `text-align: center;`,
        `display: flex;`,
        `align-items: center;`,
        `justify-content: center;`,
        `cursor: pointer;`,
        `box-sizing: border-box;`,
      )
      break
    }
    case 'path': {
      break
    }
  }

  return parts.map((p) => `  ${p}`).join('\n')
}

function htmlContent(element: Element, offsetX = 0, offsetY = 0): string {
  const style = cssStyle(element, offsetX, offsetY)
  switch (element.type) {
    case 'text': {
      const t = element as import('@/types').TextElement
      return `<p style="\n${style}\n">${escapeHtml(t.content)}</p>`
    }
    case 'image': {
      const img = element as import('@/types').ImageElement
      if (img.pathData) {
        const escapedPath = img.pathData.replace(/'/g, "\\'")
        const clipStyle = `clip-path: path('${escapedPath}');-webkit-clip-path: path('${escapedPath}');width:100%;height:100%;`
        return `<div style="\n${style}\n">\n  <div style="${clipStyle}">\n    <img src="${escapeHtml(img.src)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;" />\n  </div>\n</div>`
      }
      return `<img src="${escapeHtml(img.src)}" alt="" style="\n${style}\n" />`
    }
    case 'shape': {
      return `<div style="\n${style}\n"></div>`
    }
    case 'container':
      return `<div style="\n${style}\n"></div>`
    case 'button': {
      const b = element as import('@/types').ButtonElement
      return `<button style="\n${style}\n">${escapeHtml(b.content)}</button>`
    }
    case 'path': {
      const p = element as import('@/types').PathElement
      return `<div style="\n${style}\n">\n  <svg viewBox="0 0 ${p.width} ${p.height}" style="width:100%;height:100%;overflow:visible;" xmlns="http://www.w3.org/2000/svg">\n    <path d="${escapeHtml(p.pathData)}" fill="${p.fillColor}" stroke="${p.strokeColor}" stroke-width="${p.strokeWidth}" />\n  </svg>\n</div>`
    }
    case 'group':
      return `<!-- Grupo (${element.children.length} elementos) -->`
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

export function CodePanel({ element }: { element: Element }) {
  const project = useEditorStore((s) => s.project)
  const customFonts = useEditorStore((s) => s.customFonts)
  const activeFrameId = useEditorStore((s) => s.activeFrameId)

  const elementHTML = useMemo(() => htmlContent(element), [element])
  const elementCSS = useMemo(() => cssStyle(element), [element])

  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'full'>('html')

  return (
    <div className="space-y-2">
      <div className="flex gap-1 border-b pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('html')}
          className={`px-2 py-1 text-xs rounded ${
            activeTab === 'html' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          HTML
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('css')}
          className={`px-2 py-1 text-xs rounded ${
            activeTab === 'css' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          CSS
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('full')}
          className={`px-2 py-1 text-xs rounded ${
            activeTab === 'full' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          Página
        </button>
      </div>

      <div className="bg-muted rounded p-2 max-h-64 overflow-auto select-text">
        {activeTab === 'html' && (
          <pre className="text-[10px] font-mono leading-relaxed whitespace-pre-wrap">
            {elementHTML || '/* Sem HTML para este elemento */'}
          </pre>
        )}
        {activeTab === 'css' && (
          <pre className="text-[10px] font-mono leading-relaxed whitespace-pre-wrap">
            {elementCSS || '/* Sem CSS para este elemento */'}
          </pre>
        )}
        {activeTab === 'full' && (
          <pre className="text-[10px] font-mono leading-relaxed whitespace-pre-wrap">
            {generateHTML(projectForFrame(project, activeFrameId), customFonts)}
          </pre>
        )}
      </div>
    </div>
  )
}
