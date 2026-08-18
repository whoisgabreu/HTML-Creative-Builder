import type { Project } from '@/types'

function convertClipPathsInDOM(root: HTMLElement) {
  const allElements = root.querySelectorAll('*')
  allElements.forEach((el) => {
    const h = el as HTMLElement
    const style = h.style
    const clipMatch = style.clipPath?.match(/path\('(.+?)'\)/)
    if (!clipMatch) return

    const pathData = clipMatch[1]
    const rect = h.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const clipId = `clip-${Math.random().toString(36).slice(2, 10)}`

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('width', String(Math.ceil(rect.width)))
    svg.setAttribute('height', String(Math.ceil(rect.height)))
    svg.setAttribute('viewBox', `0 0 ${Math.ceil(rect.width)} ${Math.ceil(rect.height)}`)
    svg.style.cssText = `position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;`

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
    const clipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath')
    clipPath.setAttribute('id', clipId)
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', pathData)
    clipPath.appendChild(path)
    defs.appendChild(clipPath)
    svg.appendChild(defs)

    const img = h.querySelector('img')
    if (img) {
      const image = document.createElementNS('http://www.w3.org/2000/svg', 'image')
      image.setAttribute('href', img.src)
      image.setAttribute('width', '100%')
      image.setAttribute('height', '100%')
      image.setAttribute('clip-path', `url(#${clipId})`)
      image.setAttribute('preserveAspectRatio', 'xMidYMid slice')
      svg.appendChild(image)
    } else {
      const bgColor = style.backgroundColor || 'transparent'
      const rect2 = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      rect2.setAttribute('width', '100%')
      rect2.setAttribute('height', '100%')
      rect2.setAttribute('fill', bgColor)
      rect2.setAttribute('clip-path', `url(#${clipId})`)
      svg.appendChild(rect2)
    }

    h.parentNode?.replaceChild(svg, h)
  })
}

export async function captureCanvas(_project: Project): Promise<string> {
  const { default: html2canvas } = await import('html2canvas')

  const el = document.querySelector('[data-canvas-stage]') as HTMLElement
  if (!el) throw new Error('Canvas não encontrado')

  // Clone the element to avoid modifying the DOM
  const clone = el.cloneNode(true) as HTMLElement

  // Remove transform from clone (scale causes html2canvas issues)
  clone.style.transform = 'none'
  clone.style.position = 'relative'

  // Convert clip-path: path() to inline SVG <clipPath>
  convertClipPathsInDOM(clone)

  // Hide overlays in clone (z-index >= 995)
  clone.querySelectorAll('*').forEach((child) => {
    const h = child as HTMLElement
    const zi = parseInt(h.style.zIndex || '0', 10)
    if (zi >= 995) h.style.visibility = 'hidden'
  })

  // Create off-screen container for the clone
  const container = document.createElement('div')
  container.style.cssText = 'position:fixed;left:-9999px;top:0;overflow:hidden;'
  document.body.appendChild(container)
  container.appendChild(clone)

  try {
    const canvas = await html2canvas(clone, {
      backgroundColor: null,
      width: _project.canvas.width,
      height: _project.canvas.height,
      scale: 1,
      logging: false,
      useCORS: true,
    })
    return canvas.toDataURL('image/png')
  } finally {
    container.remove()
  }
}
