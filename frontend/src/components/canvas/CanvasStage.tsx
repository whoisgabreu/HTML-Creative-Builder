import { useRef, useEffect, useState, useCallback } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import type { TextElement, GroupElement, ContainerElement, Element } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { calculateAllGuides } from '@/lib/guideCalculator'
import { parseGradient } from '@/lib/gradientUtils'
import { RenderElement } from './elements/RenderElement'
import { SelectionOverlay } from './elements/SelectionOverlay'

function alphaOfColor(cssColor: string): number {
  if (cssColor === 'transparent') return 0
  const m = cssColor.match(/rgba?\(([^)]+)\)/)
  if (m) {
    const parts = m[1].split(',').map((p) => p.trim())
    if (parts.length >= 4) return Math.min(1, Math.max(0, parseFloat(parts[3])))
    return 1
  }
  if (cssColor.startsWith('#')) {
    if (cssColor.length === 9) return parseInt(cssColor.slice(7, 9), 16) / 255
    return 1
  }
  return 1
}

function extractVisibleColor(el: globalThis.Element): string | null {
  const cs = getComputedStyle(el)
  // Gradiente → primeira parada visível
  const bgImage = cs.backgroundImage
  if (bgImage && bgImage !== 'none' && bgImage.includes('gradient')) {
    const grad = parseGradient(bgImage)
    if (grad && grad.stops.length > 0 && grad.stops[0].color) return grad.stops[0].color
  }
  // Fundo sólido
  const bg = cs.backgroundColor
  if (bg && alphaOfColor(bg) > 0) return bg
  // SVG fill/stroke
  if (el instanceof SVGElement) {
    const fill = cs.fill !== 'none' ? cs.fill : null
    if (fill && fill !== 'currentColor' && !fill.startsWith('url(')) return fill
    if (fill === 'currentColor') return cs.color
    const stroke = cs.stroke !== 'none' ? cs.stroke : null
    if (stroke && stroke !== 'currentColor' && !stroke.startsWith('url(')) return stroke
    if (stroke === 'currentColor') return cs.color
  }
  // Cor de texto apenas quando definida inline (não herdada)
  const color = cs.color
  const inlineColor = (el as unknown as HTMLElement).style?.color
  if (color && inlineColor && alphaOfColor(color) > 0) return color
  return null
}

function sampleTopVisibleColor(clientX: number, clientY: number): string | null {
  const els = document.elementsFromPoint(clientX, clientY)
  // Artboard ativo (content div [data-canvas-stage])
  const stage = document.elementFromPoint(clientX, clientY)?.closest('[data-canvas-stage]')
  if (!stage) return null
  for (const el of els) {
    if (!(el instanceof HTMLElement) && !(el instanceof SVGElement)) continue
    // Aceita o stage, seus descendentes (elementos) e ancestrais que o contêm (wrapper do board)
    if (!(stage.contains(el) || el.contains(stage))) continue
    const color = extractVisibleColor(el)
    if (color) return color
  }
  return null
}

export function CanvasStage() {
  const {
    project, selectElement, selectedElementIds, updateElement,
    components, addComponentToCanvas, snapToGrid, gridSize, alignmentGuides,
    canvasZoom, canvasPanX, canvasPanY, setCanvasPan,
    tool, eyedropperColor, rulerStart, rulerEnd, guideConfig,
    activeFrameId,
  } = useEditorStore()
  const containerRef = useRef<HTMLDivElement>(null)
  const panning = useRef(false)
  const panStart = useRef({ x: 0, y: 0 })
  const lastPan = useRef({ x: 0, y: 0 })

  const frames = project.frames ?? []
  const boardW = Math.max(project.canvas.width, ...frames.map((f) => f.x + f.width))
  const boardH = Math.max(project.canvas.height, ...frames.map((f) => f.y + f.height))
  const BOARD_PAD = 160

  const [editingText, setEditingText] = useState<{
    id: string
    value: string
    x: number
    y: number
    width: number
    height: number
    fontSize: number
    fontFamily: string
    color: string
    textAlign: string
    lineHeight: number
  } | null>(null)

  const [rubberBand, setRubberBand] = useState<{
    startX: number; startY: number; currentX: number; currentY: number
  } | null>(null)

  const childIds = new Set(
    project.elements.flatMap((el) => {
      if (el.type === 'group') return (el as GroupElement).children ?? []
      if (el.type === 'container') return (el as ContainerElement).children ?? []
      if (el.type === 'pasta') return (el as any).children ?? []
      return []
    })
  )

  const sortedElements = [...project.elements]
    .filter((el) => !childIds.has(el.id))
    .sort((a, b) => a.zIndex - b.zIndex)

  const fitScale = Math.min(
    800 / (boardW + BOARD_PAD),
    600 / (boardH + BOARD_PAD),
    1,
  )
  const scale = fitScale * canvasZoom

  const stageW = (boardW + BOARD_PAD) * scale
  const stageH = (boardH + BOARD_PAD) * scale

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const handleDrop = (e: DragEvent) => {
      e.preventDefault()
      const componentId = e.dataTransfer?.getData('componentId')
      if (!componentId) return
      const comp = components.find((c) => c.id === componentId)
      if (!comp) return
      const rect = container.getBoundingClientRect()
      const x = (e.clientX - rect.left) / scale - 50
      const y = (e.clientY - rect.top) / scale - 50
      addComponentToCanvas(comp, Math.max(0, x), Math.max(0, y))
    }
    const handleDragOver = (e: DragEvent) => { e.preventDefault() }
    container.addEventListener('drop', handleDrop)
    container.addEventListener('dragover', handleDragOver)
    return () => {
      container.removeEventListener('drop', handleDrop)
      container.removeEventListener('dragover', handleDragOver)
    }
  }, [components, scale])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handler = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        const store = useEditorStore.getState()
        const delta = -e.deltaY * 0.001
        const newZoom = Math.max(0.1, Math.min(5, store.canvasZoom + delta * store.canvasZoom))
        store.setCanvasZoom(newZoom)
      }
    }
    el.addEventListener('wheel', handler, { passive: false })
    return () => el.removeEventListener('wheel', handler)
  }, [])

  // Auto-hide eyedropper color after 3 seconds
  useEffect(() => {
    if (!eyedropperColor) return
    const timer = setTimeout(() => useEditorStore.getState().setEyedropperColor(null), 3000)
    return () => clearTimeout(timer)
  }, [eyedropperColor])

  const getCoordsFromElement = useCallback((clientX: number, clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect()
    const x = (clientX - rect.left) / scale
    const y = (clientY - rect.top) / scale
    return { x, y, rect }
  }, [scale])

  const handleFramePointerDown = useCallback((frameId: string | null, e: React.PointerEvent) => {
    const stageEl = e.currentTarget as HTMLElement
    const store = useEditorStore.getState()
    if (store.activeFrameId !== frameId) store.setActiveFrame(frameId)

    const localCoords = (cx: number, cy: number) => getCoordsFromElement(cx, cy, stageEl)

    const isPan = e.button === 1 || (e.button === 0 && (e.ctrlKey || e.metaKey || tool === 'hand'))

    if (isPan) {
      e.preventDefault()
      panning.current = true
      panStart.current = { x: e.clientX, y: e.clientY }
      lastPan.current = { x: canvasPanX, y: canvasPanY }
    }

    if (e.button !== 0 && !isPan) return

    // Eyedropper: pick color
    if (tool === 'eyedropper') {
      e.preventDefault()
      const color = sampleTopVisibleColor(e.clientX, e.clientY)
      if (color) {
        useEditorStore.getState().setEyedropperColor(color)
        navigator.clipboard?.writeText(color).catch(() => {})
      }
      return
    }

    // Ruler: start measurement
    if (tool === 'ruler') {
      e.preventDefault()
      const coords = localCoords(e.clientX, e.clientY)
      const start = { x: coords.x, y: coords.y }
      const state = useEditorStore.getState()
      state.setRuler(start, start)

      const onMove = (ev: PointerEvent) => {
        const end = localCoords(ev.clientX, ev.clientY)
        state.setRuler(start, { x: end.x, y: end.y })
      }

      const onUp = () => {
        document.removeEventListener('pointermove', onMove)
        document.removeEventListener('pointerup', onUp)
      }

      document.addEventListener('pointermove', onMove)
      document.addEventListener('pointerup', onUp)
      return
    }

    // Text: cria um novo elemento de texto ao clicar no espaço vazio
    if (tool === 'text') {
      e.preventDefault()
      const coords = localCoords(e.clientX, e.clientY)
      const textElement: Element = {
        id: uuidv4(),
        type: 'text',
        x: Math.max(0, coords.x),
        y: Math.max(0, coords.y),
        width: 400,
        height: 80,
        rotation: 0,
        zIndex: 1,
        opacity: 1,
        visible: true,
        locked: false,
        content: 'Digite seu texto',
        fontFamily: 'Inter',
        fontSize: 48,
        fontWeight: 700,
        fontStyle: 'normal',
        color: '#000000',
        textAlign: 'center',
        lineHeight: 1.2,
        letterSpacing: 0,
      }
      useEditorStore.getState().addElement(textElement)
      return
    }

    if (!isPan && !e.shiftKey) selectElement(null)

    const { x: startX, y: startY, rect } = localCoords(e.clientX, e.clientY)
    let currentRect = rect

    if (!isPan && tool === 'select') {
      setRubberBand({ startX, startY, currentX: startX, currentY: startY })
    }

    const onMove = (ev: PointerEvent) => {
      if (panning.current) {
        const dx = ev.clientX - panStart.current.x
        const dy = ev.clientY - panStart.current.y
        setCanvasPan(lastPan.current.x + dx, lastPan.current.y + dy)
        return
      }
      const rect2 = currentRect
      const x = (ev.clientX - rect2.left) / scale
      const y = (ev.clientY - rect2.top) / scale
      setRubberBand((prev) => prev ? { ...prev, currentX: x, currentY: y } : null)
    }

    const onUp = () => {
      panning.current = false
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
      setRubberBand((prev) => {
        if (!prev) return null
        const rx = Math.min(prev.startX, prev.currentX)
        const ry = Math.min(prev.startY, prev.currentY)
        const rw = Math.abs(prev.currentX - prev.startX)
        const rh = Math.abs(prev.currentY - prev.startY)

        if (rw < 2 && rh < 2) return null

        const store = useEditorStore.getState()
        const frameElements = store.elementsInFrame(frameId)
        const childIdsSet = new Set(
          frameElements.flatMap((el) => {
            if (el.type === 'group') return (el as GroupElement).children ?? []
            if (el.type === 'container') return (el as ContainerElement).children ?? []
            if (el.type === 'pasta') return (el as any).children ?? []
            return []
          })
        )
        const topLevel = frameElements.filter((el) => !childIdsSet.has(el.id))

        const toSelect: string[] = []
        for (const el of topLevel) {
          if (el.locked) continue
          if (el.type !== 'group' && el.type !== 'container' && el.visible === false) continue
          const ex = el.x, ey = el.y, ew = el.width, eh = el.height
          if (ex < rx + rw && ex + ew > rx && ey < ry + rh && ey + eh > ry) {
            toSelect.push(el.id)
          }
        }

        if (toSelect.length > 0) {
          store.clearMultiSelect()
          toSelect.forEach((id) => store.toggleMultiSelect(id))
        }

        return null
      })
    }

    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
  }, [scale, selectElement, getCoordsFromElement, canvasPanX, canvasPanY, setCanvasPan, tool])

  const handleStartEdit = useCallback((el: TextElement) => {
    setEditingText({
      id: el.id,
      value: el.content,
      x: el.x,
      y: el.y,
      width: el.width,
      height: el.height,
      fontSize: el.fontSize,
      fontFamily: el.fontFamily,
      color: el.color,
      textAlign: el.textAlign,
      lineHeight: el.lineHeight,
    })
  }, [])

  const handleFinishEdit = useCallback(() => {
    if (!editingText) return
    updateElement(editingText.id, { content: editingText.value, height: editingText.height })
    setEditingText(null)
  }, [editingText, updateElement])

  const handleCancelEdit = useCallback(() => {
    setEditingText(null)
  }, [])

  const rb = rubberBand

  return (
    <div
      ref={containerRef}
      className="flex-1 flex items-center justify-center bg-[#e2e8f0] dark:bg-muted overflow-hidden select-none"
      style={{ cursor: tool === 'hand' ? 'grab' : tool === 'eyedropper' || tool === 'ruler' ? 'crosshair' : 'default' }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        className="relative"
        style={{
          width: stageW,
          height: stageH,
          transform: `translate(${canvasPanX}px, ${canvasPanY}px)`,
          userSelect: 'none',
          WebkitUserSelect: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: boardW + BOARD_PAD,
            height: boardH + BOARD_PAD,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
        {[
          {
            frameId: null as string | null,
            name: project.name,
            x: 0,
            y: 0,
            width: project.canvas.width,
            height: project.canvas.height,
          },
          ...frames.map((f) => ({
            frameId: f.id,
            name: f.name,
            x: f.x,
            y: f.y,
            width: f.width,
            height: f.height,
          })),
        ].map(({ frameId, name, x, y, width, height }) => {
          const isActive = activeFrameId === frameId
          const frameElements = sortedElements.filter((el) => (el.frameId ?? null) === frameId)
          return (
            <div
              key={frameId ?? 'root'}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width,
                height,
                overflow: 'hidden',
                background: 'var(--canvas-bg)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                outline: isActive ? '2px solid #3b82f6' : '1px solid rgba(0,0,0,0.12)',
                outlineOffset: 0,
                zIndex: isActive ? 2 : 1,
              }}
            >
              {/* Frame label */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: -22,
                  height: 18,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11,
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? '#3b82f6' : '#64748b',
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                }}
              >
                {name}
              </div>
              <div
                data-canvas-stage={isActive ? '' : undefined}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width,
                  height,
                  ...(snapToGrid ? {
                    backgroundImage: [
                      'linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)',
                      'linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px)',
                    ].join(', '),
                    backgroundSize: `${gridSize}px ${gridSize}px`,
                  } : {}),
                }}
                onPointerDown={(e) => handleFramePointerDown(frameId, e)}
              >
                {frameElements.map((element) => (
                  <RenderElement
                    key={element.id}
                    element={element}
                    stageScale={scale}
                    onEditText={handleStartEdit}
                  />
                ))}

                {isActive && selectedElementIds.map((id) => {
                  const el = project.elements.find((e) => e.id === id)
                  if (!el || el.type === 'group') return null
                  if ((el.frameId ?? null) !== frameId) return null
                  if (el.type !== 'container' && el.visible === false) return null
                  return <SelectionOverlay key={`sel-${id}`} element={el} scale={scale} />
                })}

                {isActive && rb && Math.abs(rb.currentX - rb.startX) > 1 && Math.abs(rb.currentY - rb.startY) > 1 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: Math.min(rb.startX, rb.currentX),
                      top: Math.min(rb.startY, rb.currentY),
                      width: Math.abs(rb.currentX - rb.startX),
                      height: Math.abs(rb.currentY - rb.startY),
                      background: 'rgba(59, 130, 246, 0.1)',
                      border: '1px solid #3b82f6',
                      pointerEvents: 'none',
                      zIndex: 1000,
                    }}
                  />
                )}

                {isActive && guideConfig.enabled && calculateAllGuides(guideConfig, width, height).map((g, i) => (
                  <div
                    key={`layout-guide-${i}`}
                    style={{
                      position: 'absolute',
                      ...(g.orientation === 'vertical' ? {
                        left: g.position,
                        top: g.start,
                        width: 1 / scale,
                        height: (g.end - g.start) / scale,
                      } : {
                        left: g.start,
                        top: g.position,
                        width: (g.end - g.start) / scale,
                        height: 1 / scale,
                      }),
                      background: guideConfig.color,
                      pointerEvents: 'none',
                      zIndex: 995,
                      opacity: 0.6,
                    }}
                  />
                ))}

                {isActive && alignmentGuides.map((g, i) => {
                  const isCanvas = g.edge?.startsWith('canvas-')
                  const lineColor = isCanvas ? '#f59e0b' : '#3b82f6'
                  const lineWidth = isCanvas ? 2 : 1
                  const lineStyle = isCanvas ? 'dashed' : 'solid'
                  const edgeLabel = g.edge?.replace('canvas-', '') ?? ''
                  const labelMap: Record<string, string> = {
                    left: 'Esq', right: 'Dir', centerX: 'Cx',
                    top: 'Topo', bottom: 'Base', centerY: 'Cy',
                  }
                  const label = labelMap[edgeLabel] ?? edgeLabel
                  return g.orientation === 'vertical' ? (
                    <div
                      key={`guide-${i}`}
                      style={{
                        position: 'absolute',
                        left: g.position,
                        top: g.start,
                        width: lineWidth / scale,
                        height: (g.end - g.start) / scale,
                        background: lineColor,
                        borderStyle: lineStyle,
                        pointerEvents: 'none',
                        zIndex: 999,
                      }}
                    >
                      {label && (
                        <span style={{
                          position: 'absolute',
                          top: -14 / scale,
                          left: 2 / scale,
                          fontSize: 9 / scale,
                          color: lineColor,
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          pointerEvents: 'none',
                        }}>{label}</span>
                      )}
                    </div>
                  ) : (
                    <div
                      key={`guide-${i}`}
                      style={{
                        position: 'absolute',
                        left: g.start,
                        top: g.position,
                        width: (g.end - g.start) / scale,
                        height: lineWidth / scale,
                        background: lineColor,
                        pointerEvents: 'none',
                        zIndex: 999,
                      }}
                    >
                      {label && (
                        <span style={{
                          position: 'absolute',
                          left: -2 / scale,
                          top: 2 / scale,
                          fontSize: 9 / scale,
                          color: lineColor,
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          pointerEvents: 'none',
                        }}>{label}</span>
                      )}
                    </div>
                  )
                })}

                {isActive && tool === 'ruler' && rulerStart && rulerEnd && (() => {
                  const dx = rulerEnd.x - rulerStart.x
                  const dy = rulerEnd.y - rulerStart.y
                  const dist = Math.sqrt(dx * dx + dy * dy)
                  const angle = Math.atan2(dy, dx) * (180 / Math.PI)
                  const midX = (rulerStart.x + rulerEnd.x) / 2
                  const midY = (rulerStart.y + rulerEnd.y) / 2
                  return (
                    <svg style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 998, overflow: 'visible' }}>
                      <line x1={rulerStart.x} y1={rulerStart.y} x2={rulerEnd.x} y2={rulerEnd.y} stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="6 3" />
                      <circle cx={rulerStart.x} cy={rulerStart.y} r={4} fill="#f59e0b" />
                      <circle cx={rulerEnd.x} cy={rulerEnd.y} r={4} fill="#f59e0b" />
                      <rect x={midX + 8} y={midY - 32} width={80} height={36} rx={4} fill="rgba(255,255,255,0.92)" stroke="#e2e8f0" strokeWidth={1} />
                      <text x={midX + 14} y={midY - 14} fill="#1e293b" fontSize={11} fontWeight={600} fontFamily="monospace">
                        {Math.round(dist)} px
                      </text>
                      <text x={midX + 14} y={midY + 0} fill="#64748b" fontSize={10} fontFamily="monospace">
                        {angle.toFixed(1)}°  dx:{Math.round(dx)} dy:{Math.round(dy)}
                      </text>
                    </svg>
                  )
                })()}

                {isActive && editingText && (
                  <textarea
                    ref={(el) => {
                      if (el) {
                        el.style.height = 'auto'
                        el.style.height = el.scrollHeight + 'px'
                      }
                    }}
                    value={editingText.value}
                    onChange={(e) => {
                      const ta = e.target
                      const newValue = ta.value
                      ta.style.height = 'auto'
                      const newScrollH = ta.scrollHeight
                      ta.style.height = newScrollH + 'px'
                      setEditingText({
                        ...editingText,
                        value: newValue,
                        height: newScrollH,
                      })
                    }}
                    onBlur={handleFinishEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleFinishEdit() }
                      if (e.key === 'Escape') { e.preventDefault(); handleCancelEdit() }
                    }}
                    autoFocus
                    style={{
                      position: 'absolute',
                      left: editingText.x,
                      top: editingText.y,
                      width: editingText.width,
                      minHeight: 20,
                      height: editingText.height,
                      fontSize: editingText.fontSize || 16,
                      fontFamily: editingText.fontFamily,
                      color: editingText.color,
                      textAlign: (['left', 'center', 'right'].includes(editingText.textAlign) ? editingText.textAlign : 'left') as 'left' | 'center' | 'right',
                      lineHeight: editingText.lineHeight || 1.2,
                      padding: '0',
                      border: '2px solid #3b82f6',
                      outline: 'none',
                      resize: 'none',
                      overflow: 'hidden',
                      background: 'rgba(255,255,255,0.95)',
                      zIndex: 100,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  />
                )}
              </div>
            </div>
          )
        })}
        </div>

        {/* Eyedropper color tooltip */}
        {tool === 'eyedropper' && eyedropperColor && (
          <div
            style={{
              position: 'fixed',
              bottom: 100,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              background: 'rgba(255,255,255,0.95)',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              pointerEvents: 'none',
            }}
          >
            <div style={{ width: 24, height: 24, borderRadius: 4, background: eyedropperColor, border: '1px solid #cbd5e1', flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#1e293b', fontWeight: 600 }}>{eyedropperColor}</span>
            <span style={{ fontSize: 10, color: '#94a3b8' }}>Copiado!</span>
          </div>
        )}
      </div>
    </div>
  )
}
