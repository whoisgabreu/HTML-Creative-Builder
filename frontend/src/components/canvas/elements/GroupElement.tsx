import { useCallback, type ReactNode } from 'react'
import type { GroupElement as GroupElementType, Element } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'

interface Props {
  element: GroupElementType
  children?: ReactNode
  childElements?: Element[]
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function GroupElement({ element, children, childElements, listening = true, stageScale }: Props) {
  const { moveElement, selectElement, project } = useEditorStore()
  const tool = useEditorStore((s) => s.tool)
  const isSelected = useEditorStore((s) => s.selectedElementId === element.id || s.selectedElementIds.includes(element.id))

  const storeChildren = project.elements.filter((el) => element.children.includes(el.id))
  const displayChildren = childElements ?? storeChildren

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!listening) return
    if (e.button !== 0) return
    e.stopPropagation()

    if (e.shiftKey) {
      useEditorStore.getState().toggleMultiSelect(element.id)
      return
    }

    selectElement(element.id)

    if (tool !== 'move') return

    const startX = e.clientX
    const startY = e.clientY

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / stageScale
      const dy = (ev.clientY - startY) / stageScale
      storeChildren.forEach((child) => {
        moveElement(child.id, child.x + dx, child.y + dy)
      })
    }

    const onUp = () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
    }

    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
  }, [element, listening, stageScale, selectElement, moveElement, storeChildren, tool])

  if (displayChildren.length === 0) return null

  const minX = Math.min(...displayChildren.map((c) => c.x))
  const minY = Math.min(...displayChildren.map((c) => c.y))
  const maxX = Math.max(...displayChildren.map((c) => c.x + c.width))
  const maxY = Math.max(...displayChildren.map((c) => c.y + c.height))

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
          pointerEvents: listening && tool !== 'hand' ? 'auto' : 'none',
          cursor: tool === 'move' ? 'move' : 'default',
        }}
        onPointerDown={handlePointerDown}
      />
      {children}
    </div>
  )
}
