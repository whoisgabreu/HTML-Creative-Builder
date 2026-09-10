import { useState, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Element, Vertex } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'
import { updateHandle, toggleVertexType, removeVertex, insertVertex, verticesToPathData } from '@/lib/pathUtils'

interface Props {
  element: Element & { vertices: Vertex[]; pathData: string }
  scale: number
}

export function PathEditor({ element, scale }: Props) {
  const updateElement = useEditorStore((s) => s.updateElement)
  const [contextMenu, setContextMenu] = useState<{ index: number; x: number; y: number } | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const handleR = Math.max(5, 8 / scale)

  const vertexColor = (v: Vertex, idx: number) => {
    if (idx === (element as any)._newVertexIdx) return '#22c55e'
    return v.type === 'straight' ? '#ffffff' : '#3b82f6'
  }
  const vertexStroke = (v: Vertex, idx: number) => {
    if (idx === (element as any)._newVertexIdx) return '#16a34a'
    return '#1d4ed8'
  }

  const onVertexDragStart = useCallback((e: React.PointerEvent, idx: number) => {
    e.stopPropagation()
    const svg = svgRef.current
    if (!svg) return
    const startClientX = e.clientX
    const startClientY = e.clientY
    const rotRad = ((element as any).rotation ?? 0) * (Math.PI / 180)
    const cosA = Math.cos(rotRad)
    const sinA = Math.sin(rotRad)
    const origV = element.vertices[idx]

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / scale
      const dy = (ev.clientY - startClientY) / scale
      const localDx = dx * cosA + dy * sinA
      const localDy = -dx * sinA + dy * cosA
      const newVertices = [...element.vertices]
      newVertices[idx] = { ...newVertices[idx], x: origV.x + localDx, y: origV.y + localDy }
      const pathData = verticesToPathData(newVertices)
      updateElement(element.id, { vertices: newVertices, pathData })
    }

    const onUp = () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
    }
    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
  }, [element, scale, updateElement])

  const onHandleDragStart = useCallback((e: React.PointerEvent, idx: number, handle: 'handleIn' | 'handleOut') => {
    e.stopPropagation()
    const svg = svgRef.current
    if (!svg) return
    const startClientX = e.clientX
    const startClientY = e.clientY
    const rotRad = ((element as any).rotation ?? 0) * (Math.PI / 180)
    const cosA = Math.cos(rotRad)
    const sinA = Math.sin(rotRad)
    const origV = element.vertices[idx]
    const origHandle = origV[handle]
    if (!origHandle) return

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / scale
      const dy = (ev.clientY - startClientY) / scale
      const localDx = dx * cosA + dy * sinA
      const localDy = -dx * sinA + dy * cosA
      const mirror = origV.type === 'mirrored' || origV.type === 'asymmetric'
      const newVertices = updateHandle(element.vertices, idx, handle, origHandle.x + localDx, origHandle.y + localDy, mirror)
      const pathData = verticesToPathData(newVertices)
      updateElement(element.id, { vertices: newVertices, pathData })
    }

    const onUp = () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
    }
    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
  }, [element, scale, updateElement])

  const onDblClick = useCallback((e: React.MouseEvent) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const cw = element.width
    const ch = element.height
    const centerScreenX = rect.left + rect.width / 2
    const centerScreenY = rect.top + rect.height / 2
    const centerCanvasX = element.x + cw / 2
    const centerCanvasY = element.y + ch / 2
    const canvasOriginX = centerScreenX - centerCanvasX * scale
    const canvasOriginY = centerScreenY - centerCanvasY * scale

    const canvasX = (e.clientX - canvasOriginX) / scale
    const canvasY = (e.clientY - canvasOriginY) / scale

    const rotRad = ((element as any).rotation ?? 0) * (Math.PI / 180)
    const cosA = Math.cos(rotRad)
    const sinA = Math.sin(rotRad)
    const relCanvasX = canvasX - centerCanvasX
    const relCanvasY = canvasY - centerCanvasY
    const px = cw / 2 + relCanvasX * cosA + relCanvasY * sinA
    const py = ch / 2 - relCanvasX * sinA + relCanvasY * cosA

    const result = insertVertex(element.vertices, px, py)
    if (result) {
      const pathData = verticesToPathData(result.vertices)
      updateElement(element.id, { vertices: result.vertices, pathData, _newVertexIdx: result.index })
      setTimeout(() => {
        const el = useEditorStore.getState().getElement(element.id)
        if (el) {
          updateElement(element.id, { _newVertexIdx: undefined } as any)
        }
      }, 800)
    }
  }, [element, scale, updateElement])

  const onContextMenu = useCallback((e: React.MouseEvent, idx: number) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({ index: idx, x: e.clientX, y: e.clientY })
  }, [])

  const closeContextMenu = useCallback(() => setContextMenu(null), [])

  const removeVertexAction = useCallback(() => {
    if (!contextMenu) return
    const newVertices = removeVertex(element.vertices, contextMenu.index)
    const pathData = verticesToPathData(newVertices)
    updateElement(element.id, { vertices: newVertices, pathData })
    closeContextMenu()
  }, [contextMenu, element.vertices, updateElement, closeContextMenu])

  const toggleCurveAction = useCallback(() => {
    if (!contextMenu) return
    const newVertices = toggleVertexType(element.vertices, contextMenu.index)
    const pathData = verticesToPathData(newVertices)
    updateElement(element.id, { vertices: newVertices, pathData })
    closeContextMenu()
  }, [contextMenu, element.vertices, updateElement, closeContextMenu])

  const vs = element.vertices
  if (vs.length < 3) return null

  return (
    <>
      <svg
        ref={svgRef}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'auto',
          cursor: 'crosshair',
          overflow: 'visible',
          zIndex: 10,
        }}
        onDoubleClick={onDblClick}
        onClick={closeContextMenu}
      >
        {vs.map((v, i) => (
          <g key={i}>
            {/* Handle lines */}
            {v.type !== 'straight' && v.handleOut && (
              <line
                x1={v.x} y1={v.y}
                x2={v.handleOut.x} y2={v.handleOut.y}
                stroke="#3b82f6" strokeWidth={2 / scale}
                pointerEvents="none"
              />
            )}
            {v.type !== 'straight' && v.handleIn && (
              <line
                x1={v.x} y1={v.y}
                x2={v.handleIn.x} y2={v.handleIn.y}
                stroke="#3b82f6" strokeWidth={2 / scale}
                pointerEvents="none"
              />
            )}
            {/* Handle out circle */}
            {v.type !== 'straight' && v.handleOut && (
              <circle
                cx={v.handleOut.x} cy={v.handleOut.y}
                r={handleR * 0.7}
                fill="#ffffff"
                stroke="#3b82f6" strokeWidth={2 / scale}
                style={{ cursor: 'pointer' }}
                onPointerDown={(e) => onHandleDragStart(e, i, 'handleOut')}
              />
            )}
            {/* Handle in circle */}
            {v.type !== 'straight' && v.handleIn && (
              <circle
                cx={v.handleIn.x} cy={v.handleIn.y}
                r={handleR * 0.7}
                fill="#ffffff"
                stroke="#3b82f6" strokeWidth={2 / scale}
                style={{ cursor: 'pointer' }}
                onPointerDown={(e) => onHandleDragStart(e, i, 'handleIn')}
              />
            )}
            {/* Main vertex circle */}
            <circle
              cx={v.x} cy={v.y}
              r={handleR}
              fill={vertexColor(v, i)}
              stroke={vertexStroke(v, i)}
              strokeWidth={i === (element as any)._newVertexIdx ? 3 / scale : 2.5 / scale}
              style={{ cursor: 'move' }}
              onPointerDown={(e) => onVertexDragStart(e, i)}
              onContextMenu={(e) => onContextMenu(e, i)}
            />
          </g>
        ))}
      </svg>

      {/* Context menu */}
      {contextMenu && createPortal(
        <div
          style={{
            position: 'fixed',
            left: contextMenu.x - 60,
            top: contextMenu.y - 5,
            width: 120,
            padding: '4px',
            background: 'var(--popover)',
            color: 'var(--popover-foreground)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            zIndex: 100000,
            boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
            pointerEvents: 'auto',
            fontFamily: 'var(--font-sans)',
          }}
          onClick={closeContextMenu}
        >
          <div
            style={{ padding: '5px 8px', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}
            className="hover:bg-muted"
            onClick={removeVertexAction}
          >Remover vértice</div>
          <div
            style={{ padding: '5px 8px', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}
            className="hover:bg-muted"
            onClick={toggleCurveAction}
          >
            {vs[contextMenu.index]?.type === 'straight' ? 'Tornar curva' : 'Tornar reto'}
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
