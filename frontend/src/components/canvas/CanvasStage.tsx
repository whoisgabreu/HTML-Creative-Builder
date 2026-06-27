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
  } = useEditorStore()
  const containerRef = useRef<HTMLDivElement>(null)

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

  const scale = Math.min(
    800 / project.canvas.width,
    600 / project.canvas.height,
    1,
  )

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
    updateElement(editingText.id, { content: editingText.value })
    setEditingText(null)
  }, [editingText, updateElement])

  const handleCancelEdit = useCallback(() => {
    setEditingText(null)
  }, [])

  const handleBackgroundPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return
    if (!e.shiftKey) selectElement(null)

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const startX = (e.clientX - rect.left) / scale
    const startY = (e.clientY - rect.top) / scale

    setRubberBand({ startX, startY, currentX: startX, currentY: startY })

    const onMove = (ev: PointerEvent) => {
      const x = (ev.clientX - rect.left) / scale
      const y = (ev.clientY - rect.top) / scale
      setRubberBand((prev) => prev ? { ...prev, currentX: x, currentY: y } : null)
    }

    const onUp = () => {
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
  }, [scale, selectElement])

  const rb = rubberBand

  return (
    <div
      ref={containerRef}
      className="flex-1 flex items-center justify-center bg-gray-200 overflow-hidden"
    >
      <div
        className="relative"
        style={{
          width: stageW,
          height: stageH,
          background: '#ffffff',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          ...(snapToGrid ? {
            backgroundImage: [
              'linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px)',
              'linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px)',
            ].join(', '),
            backgroundSize: `${gridSize}px ${gridSize}px`,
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
          onPointerDown={handleBackgroundPointerDown}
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

          {/* Rubber-band selection rectangle */}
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

          {/* Alignment guides */}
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
            value={editingText.value}
            onChange={(e) => setEditingText({ ...editingText, value: e.target.value })}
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
