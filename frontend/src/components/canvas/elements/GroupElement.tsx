import { useCallback, type ReactNode } from 'react'
import type { GroupElement as GroupElementType } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'
import { getPointerEvents, getElementCursor } from './elementStyles'

interface Props {
  element: GroupElementType
  children?: ReactNode
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function GroupElement({ element, children, listening = true, stageScale }: Props) {
  const project = useEditorStore((s) => s.project)
  const tool = useEditorStore((s) => s.tool)
  const isSelected = useEditorStore((s) => s.selectedElementId === element.id || s.selectedElementIds.includes(element.id))

  const storeChildren = project.elements.filter((el) => element.children.includes(el.id))

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!listening) return
    if (e.button !== 0) return
    e.stopPropagation()

    const st = useEditorStore.getState()

    const targetFrame = element.frameId ?? null
    if (st.activeFrameId !== targetFrame) st.setActiveFrame(targetFrame)

    // Seleção: seleciona apenas (não move)
    if (tool === 'select') {
      if (e.shiftKey) {
        st.toggleMultiSelect(element.id)
        return
      }
      if (!useEditorStore.getState().selectedElementIds.includes(element.id)) {
        st.selectElement(element.id)
      }
      return
    }

    // Mover: move apenas (não seleciona)
    if (tool === 'move') {
      if (e.shiftKey) return

      const startX = e.clientX
      const startY = e.clientY
      const elX = element.x
      const elY = element.y

      const onMove = (ev: PointerEvent) => {
        const dx = (ev.clientX - startX) / stageScale
        const dy = (ev.clientY - startY) / stageScale
        let newX = elX + dx
        let newY = elY + dy

        const cur = useEditorStore.getState()
        if (cur.snapToGrid) {
          newX = Math.round(newX / cur.gridSize) * cur.gridSize
          newY = Math.round(newY / cur.gridSize) * cur.gridSize
        }

        cur.moveElements([element.id], element.id, newX, newY)
      }

      const onUp = () => {
        document.removeEventListener('pointermove', onMove)
        document.removeEventListener('pointerup', onUp)
      }

      document.addEventListener('pointermove', onMove)
      document.addEventListener('pointerup', onUp)
    }
  }, [element, listening, stageScale, tool])

  if (storeChildren.length === 0) return null

  const minX = Math.min(...storeChildren.map((c) => c.x))
  const minY = Math.min(...storeChildren.map((c) => c.y))
  const maxX = Math.max(...storeChildren.map((c) => c.x + c.width))
  const maxY = Math.max(...storeChildren.map((c) => c.y + c.height))

  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, pointerEvents: 'none' }}>
      {/* Clickable bounding box */}
      <div
        style={{
          position: 'absolute',
          left: minX - 10,
          top: minY - 10,
          width: Math.max(1, maxX - minX + 20),
          height: Math.max(1, maxY - minY + 20),
          border: isSelected ? '2px dashed #3b82f6' : '1px dashed #94a3b8',
          borderRadius: 4,
          background: 'transparent',
          pointerEvents: getPointerEvents(listening, element.locked, tool),
          cursor: element.locked ? 'default' : getElementCursor(tool),
        }}
        onPointerDown={handlePointerDown}
      />
      {children}
    </div>
  )
}