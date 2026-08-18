import type { Project, Element, TextElement, ImageElement, ShapeElement, ContainerElement, ButtonElement, PathElement, PastaElement } from '@/types'
import { isGradient } from '@/lib/gradientUtils'
import { getIconPaths } from '@/lib/iconData'

// ─── Image Cache ───

const imageCache = new Map<string, HTMLImageElement>()

async function preloadImages(elements: Element[]): Promise<void> {
  const imageElements = elements.filter((el) => el.type === 'image') as ImageElement[]
  await Promise.all(
    imageElements.map((img) => {
      if (!img.src || imageCache.has(img.src)) return Promise.resolve()
      return new Promise<void>((resolve) => {
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.onload = () => {
          imageCache.set(img.src, image)
          resolve()
        }
        image.onerror = () => resolve()
        image.src = img.src
      })
    }),
  )
}

// ─── Gradient Parser ───

function parseGradientColors(css: string): string[] {
  const colorRegex = /(?:#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|[a-zA-Z]+)/g
  return css.match(colorRegex) ?? []
}

function resolveFill(
  value: string,
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): string | CanvasGradient {
  if (!isGradient(value)) return value || 'transparent'

  const linearMatch = value.match(/linear-gradient\((\d+)deg/)
  if (linearMatch) {
    const angle = (parseInt(linearMatch[1]) * Math.PI) / 180
    const cx = x + w / 2
    const cy = y + h / 2
    const len = Math.max(w, h) / 2
    const grad = ctx.createLinearGradient(
      cx - Math.cos(angle) * len,
      cy - Math.sin(angle) * len,
      cx + Math.cos(angle) * len,
      cy + Math.sin(angle) * len,
    )
    const stops = parseGradientColors(value)
    stops.forEach((color, i, arr) => {
      grad.addColorStop(i / Math.max(1, arr.length - 1), color)
    })
    return grad
  }

  const radialMatch = value.match(/radial-gradient/)
  if (radialMatch) {
    const grad = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) / 2)
    const stops = parseGradientColors(value)
    stops.forEach((color, i, arr) => {
      grad.addColorStop(i / Math.max(1, arr.length - 1), color)
    })
    return grad
  }

  return value
}

// ─── Clip Path ───

function applyClipPath(ctx: CanvasRenderingContext2D, pathData: string): boolean {
  if (!pathData) return false
  try {
    const p = new Path2D(pathData)
    ctx.clip(p)
    return true
  } catch {
    return false
  }
}

// ─── Element Drawing ───

function drawElement(
  ctx: CanvasRenderingContext2D,
  element: Element,
  allElements: Element[],
): void {
  if (!element.visible) return

  ctx.save()

  // Apply transforms
  const cx = element.x + element.width / 2
  const cy = element.y + element.height / 2
  ctx.translate(cx, cy)
  if (element.rotation) ctx.rotate((element.rotation * Math.PI) / 180)
  if (element.scale && element.scale !== 1) ctx.scale(element.scale, element.scale)
  ctx.translate(-cx, -cy)
  ctx.globalAlpha = element.opacity ?? 1

  try {
    switch (element.type) {
      case 'text': {
        const t = element as TextElement
        const fontSize = t.fontSize ?? 16
        const fontWeight = t.fontWeight ?? 400
        const fontStyle = t.fontStyle ?? 'normal'
        ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px '${t.fontFamily || 'Inter'}', sans-serif`
        ctx.fillStyle = t.color ?? '#000000'
        ctx.textAlign = (t.textAlign as CanvasTextAlign) ?? 'left'
        ctx.textBaseline = 'top'

        if (element.shadows?.length) {
          const s = element.shadows[0]
          if (s.color && s.blur) ctx.shadowColor = s.color
          if (s.blur) ctx.shadowBlur = s.blur
          if (s.offsetX) ctx.shadowOffsetX = s.offsetX
          if (s.offsetY) ctx.shadowOffsetY = s.offsetY
        }

        const lines = (t.content || '').split('\n')
        const lineHeight = t.lineHeight ?? 1.2
        lines.forEach((line, i) => {
          ctx.fillText(line, element.x, element.y + i * fontSize * lineHeight)
        })
        ctx.shadowColor = 'transparent'
        ctx.shadowBlur = 0
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 0
        break
      }
      case 'image': {
        const img = element as ImageElement
        if (!img.src) break

        const cached = imageCache.get(img.src)
        if (cached) {
          if (img.pathData) applyClipPath(ctx, img.pathData)
          ctx.drawImage(cached, element.x, element.y, element.width, element.height)
        } else {
          // Placeholder
          ctx.fillStyle = '#e2e8f0'
          ctx.fillRect(element.x, element.y, element.width, element.height)
          ctx.fillStyle = '#94a3b8'
          ctx.font = '12px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('Imagem', element.x + element.width / 2, element.y + element.height / 2)
        }
        break
      }
      case 'shape': {
        const s = element as ShapeElement
        const fill = resolveFill(s.backgroundColor, ctx, element.x, element.y, element.width, element.height)

        ctx.fillStyle = fill as string
        if (s.pathData) applyClipPath(ctx, s.pathData)

        if (s.shapeType === 'circle') {
          ctx.beginPath()
          ctx.ellipse(element.x + element.width / 2, element.y + element.height / 2, element.width / 2, element.height / 2, 0, 0, Math.PI * 2)
          ctx.fill()
        } else if (s.shapeType === 'triangle') {
          ctx.beginPath()
          ctx.moveTo(element.x + element.width / 2, element.y)
          ctx.lineTo(element.x + element.width, element.y + element.height)
          ctx.lineTo(element.x, element.y + element.height)
          ctx.closePath()
          ctx.fill()
        } else {
          const r = s.borderRadius ?? 0
          if (r > 0) {
            ctx.beginPath()
            ctx.roundRect(element.x, element.y, element.width, element.height, r)
            ctx.fill()
          } else {
            ctx.fillRect(element.x, element.y, element.width, element.height)
          }
        }

        if (s.borderWidth > 0) {
          ctx.strokeStyle = s.borderColor || '#000'
          ctx.lineWidth = s.borderWidth
          ctx.stroke()
        }
        break
      }
      case 'container': {
        const c = element as ContainerElement
        const fill = resolveFill(c.backgroundColor, ctx, element.x, element.y, element.width, element.height)
        ctx.fillStyle = fill as string
        const r = c.borderRadius ?? 0
        if (r > 0) {
          ctx.beginPath()
          ctx.roundRect(element.x, element.y, element.width, element.height, r)
          ctx.fill()
        } else {
          ctx.fillRect(element.x, element.y, element.width, element.height)
        }
        if (c.borderWidth > 0) {
          ctx.strokeStyle = c.borderColor || '#000'
          ctx.lineWidth = c.borderWidth
          ctx.stroke()
        }
        const children = (c.children ?? [])
          .map((childId) => allElements.find((el) => el.id === childId))
          .filter(Boolean) as Element[]
        children.forEach((child) => drawElement(ctx, child, allElements))
        break
      }
      case 'pasta': {
        const p = element as PastaElement
        ctx.fillStyle = p.backgroundColor || 'rgba(200,200,200,0.15)'
        const pr = p.borderRadius ?? 0
        if (pr > 0) {
          ctx.beginPath()
          ctx.roundRect(element.x, element.y, element.width, element.height, pr)
          ctx.fill()
        } else {
          ctx.fillRect(element.x, element.y, element.width, element.height)
        }
        if (p.borderWidth > 0) {
          ctx.strokeStyle = p.borderColor || '#94a3b8'
          ctx.lineWidth = p.borderWidth
          if (p.borderStyle === 'dashed') ctx.setLineDash([6, 4])
          ctx.stroke()
          ctx.setLineDash([])
        }
        const pChildren = (p.children ?? [])
          .map((childId) => allElements.find((el) => el.id === childId))
          .filter(Boolean) as Element[]
        pChildren.forEach((child) => drawElement(ctx, child, allElements))
        break
      }
      case 'button': {
        const b = element as ButtonElement
        const bFill = resolveFill(b.backgroundColor, ctx, element.x, element.y, element.width, element.height)

        ctx.fillStyle = bFill as string
        if (b.pathData) applyClipPath(ctx, b.pathData)

        const br = b.borderRadius ?? 0
        if (br > 0) {
          ctx.beginPath()
          ctx.roundRect(element.x, element.y, element.width, element.height, br)
          ctx.fill()
        } else {
          ctx.fillRect(element.x, element.y, element.width, element.height)
        }

        if (b.borderWidth > 0) {
          ctx.strokeStyle = b.borderColor || '#000'
          ctx.lineWidth = b.borderWidth
          ctx.stroke()
        }

        ctx.fillStyle = b.color ?? '#000'
        ctx.font = `${b.fontWeight ?? 400} ${b.fontSize ?? 16}px '${b.fontFamily || 'Inter'}', sans-serif`
        ctx.textAlign = (b.textAlign as CanvasTextAlign) ?? 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(b.content || '', element.x + element.width / 2, element.y + element.height / 2)
        break
      }
      case 'path': {
        const p = element as PathElement
        if (p.pathData) {
          const path = new Path2D(p.pathData)
          if (p.fillColor && p.fillColor !== 'transparent') {
            ctx.fillStyle = resolveFill(p.fillColor, ctx, element.x, element.y, element.width, element.height) as string
            ctx.fill(path)
          }
          if (p.strokeColor && p.strokeWidth > 0) {
            ctx.strokeStyle = p.strokeColor
            ctx.lineWidth = p.strokeWidth
            ctx.stroke(path)
          }
        }
        break
      }
      case 'icon': {
        const ic = element as import('@/types').IconElement
        const iconData = getIconPaths(ic.iconName)
        if (iconData) {
          const iconScale = (ic.size || 48) / 24
          ctx.save()
          ctx.translate(element.x + element.width / 2, element.y + element.height / 2)
          ctx.scale(iconScale, iconScale)
          ctx.strokeStyle = ic.color || '#000'
          ctx.lineWidth = ic.strokeWidth ?? 2
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          iconData.paths.forEach((d) => {
            const path = new Path2D(d)
            ctx.stroke(path)
          })
          ctx.restore()
        }
        break
      }
    }
  } catch (err) {
    console.error(`Error drawing element ${element.id} (${element.type}):`, err)
  }

  ctx.restore()
}

// ─── Main Export ───

export async function exportPNG(project: Project): Promise<string> {
  const { width, height } = project.canvas
  const canvas = document.createElement('canvas')
  canvas.width = width * 2
  canvas.height = height * 2
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Não foi possível criar canvas')

  ctx.scale(2, 2)

  // White background
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)

  // Preload all images
  await preloadImages(project.elements)

  // Collect child IDs
  const childIds = new Set(
    project.elements.flatMap((el) => {
      if (el.type === 'group') return (el as any).children ?? []
      if (el.type === 'container') return (el as any).children ?? []
      if (el.type === 'pasta') return (el as any).children ?? []
      return []
    }),
  )

  // Sort by zIndex and draw
  const sorted = [...project.elements]
    .filter((el) => !childIds.has(el.id) && el.type !== 'group' && el.visible !== false)
    .sort((a, b) => a.zIndex - b.zIndex)

  sorted.forEach((el) => drawElement(ctx, el, project.elements))

  return canvas.toDataURL('image/png')
}
