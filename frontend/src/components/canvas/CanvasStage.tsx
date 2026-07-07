import { useRef, useEffect, useState, useCallback } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import type { TextElement, GroupElement, ContainerElement, Element } from '@/types'
import type { GuideLine } from '@/lib/utils'
import { RenderElement } from './elements/RenderElement'
import { SelectionOverlay } from './elements/SelectionOverlay'

export function CanvasStage() {
  const {
    project, selectElement, selectedElementId, selectedElementIds, removeElement, updateElement,
    components, addComponentToCanvas, snapToGrid, gridSize, alignmentGuides,
    canvasZoom, setCanvasZoom, canvasPanX, canvasPanY, setCanvasPan,
  } = useEditorStore()
  const containerRef = useRef<HTMLDivElement>(null)
  const panning = useRef(false)
  const panStart = useRef({ x: 0, y: 0 })
  const lastPan = useRef({ x: 0, y: 0 })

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
      return []
    })
  )

  const sortedElements = [...project.elements]
    .filter((el) => !childIds.has(el.id))
    .sort((a, b) => a.zIndex - b.zIndex)

  const fitScale = Math.min(
    800 / project.canvas.width,
    600 / project.canvas.height,
    1,
  )
  const scale = fitScale * canvasZoom

  const stageW = project.canvas.width * scale
  const stageH = project.canvas.height * scale

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return
      if (e.key === 'Escape') { selectElement(null); return }
      if ((e.key === 'Backspace' || e.key === 'Delete') && selectedElementId) {
        e.preventDefault()
        removeElement(selectedElementId)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [selectElement, selectedElementId, removeElement])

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

  const getCanvasCoords = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current
    if (!container) return { x: 0, y: 0, rect: new DOMRect() }
    const rect = container.getBoundingClientRect()
    const x = (clientX - rect.left) / scale
    const y = (clientY - rect.top) / scale
    return { x, y, rect }
  }, [scale])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    const isPan = e.button === 1 || (e.button === 0 && (e.ctrlKey || e.metaKey))

    if (isPan) {
      e.preventDefault()
      panning.current = true
      panStart.current = { x: e.clientX, y: e.clientY }
      lastPan.current = { x: canvasPanX, y: canvasPanY }
    }

    if (e.button !== 0 && !isPan) return

    if (!isPan && !e.shiftKey) selectElement(null)

    const { x: startX, y: startY, rect } = getCanvasCoords(e.clientX, e.clientY)
    let currentRect = rect

    if (!isPan) {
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
        const allEls = store.project.elements
        const childIdsSet = new Set(
          allEls.flatMap((el) => {
            if (el.type === 'group') return (el as GroupElement).children ?? []
            if (el.type === 'container') return (el as ContainerElement).children ?? []
            return []
          })
        )
        const topLevel = allEls.filter((el) => !childIdsSet.has(el.id))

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
  }, [scale, selectElement, getCanvasCoords, canvasPanX, canvasPanY, setCanvasPan])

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
      className="flex-1 flex items-center justify-center bg-[#e2e8f0] overflow-hidden select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        className="relative"
        style={{
          width: stageW,
          height: stageH,
          transform: `translate(${canvasPanX}px, ${canvasPanY}px)`,
          background: '#ffffff',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          ...(snapToGrid ? {
            backgroundImage: [
              'linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)',
              'linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px)',
            ].join(', '),
            backgroundSize: `${gridSize * scale}px ${gridSize * scale}px`,
          } : {}),
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: project.canvas.width,
            height: project.canvas.height,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          onPointerDown={handlePointerDown}
        >
          {sortedElements.map((element) => (
            <RenderElement
              key={element.id}
              element={element}
              stageScale={scale}
              onEditText={handleStartEdit}
            />
          ))}

          {selectedElementIds.map((id) => {
            const el = project.elements.find((e) => e.id === id)
            if (!el || el.type === 'group') return null
            if (el.type !== 'container' && el.visible === false) return null
            return <SelectionOverlay key={`sel-${id}`} element={el} scale={scale} />
          })}

          {rb && Math.abs(rb.currentX - rb.startX) > 1 && Math.abs(rb.currentY - rb.startY) > 1 && (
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

          {alignmentGuides.map((g, i) => (
            g.orientation === 'vertical' ? (
              <div
                key={`guide-${i}`}
                style={{
                  position: 'absolute',
                  left: g.position,
                  top: g.start,
                  width: 1,
                  height: g.end - g.start,
                  background: '#3b82f6',
                  pointerEvents: 'none',
                  zIndex: 999,
                }}
              />
            ) : (
              <div
                key={`guide-${i}`}
                style={{
                  position: 'absolute',
                  left: g.start,
                  top: g.position,
                  width: g.end - g.start,
                  height: 1,
                  background: '#3b82f6',
                  pointerEvents: 'none',
                  zIndex: 999,
                }}
              />
            )
          ))}
        </div>

        {editingText && (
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
                height: newScrollH / scale,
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
              left: editingText.x * scale,
              top: editingText.y * scale,
              width: editingText.width * scale,
              minHeight: 20,
              height: editingText.height * scale,
              fontSize: (editingText.fontSize || 16) * scale,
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
}
