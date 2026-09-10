import { useCallback } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import type { Element } from '@/types'

export type ResizeHandleId = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

const HANDLE_CURSORS: Record<ResizeHandleId, string> = {
  nw: 'nwse-resize',
  n: 'ns-resize',
  ne: 'nesw-resize',
  e: 'ew-resize',
  se: 'nwse-resize',
  s: 'ns-resize',
  sw: 'nesw-resize',
  w: 'ew-resize',
}

export const HANDLE_IDS: ResizeHandleId[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

interface UseResizeOptions {
  element: Element
  scale: number
  disabled?: boolean
}

interface HandleResult {
  id: ResizeHandleId
  cursor: string
  onPointerDown: (e: React.PointerEvent) => void
}

export function useResize({ element, scale, disabled }: UseResizeOptions): { handles: HandleResult[] } {
  const updateElement = useEditorStore((s) => s.updateElement)

  const makeHandler = useCallback((handleId: ResizeHandleId): HandleResult => {
    const onPointerDown = (e: React.PointerEvent) => {
      if (disabled || element.locked) return
      if (e.button !== 0 || e.ctrlKey || e.metaKey) return
      e.stopPropagation()
      e.preventDefault()

      const startX = e.clientX
      const startY = e.clientY
      const elX = element.x
      const elY = element.y
      const elW = element.width
      const elH = element.height

      const onPointerMove = (ev: PointerEvent) => {
        const dx = (ev.clientX - startX) / scale
        const dy = (ev.clientY - startY) / scale

        let newX = elX
        let newY = elY
        let newW = elW
        let newH = elH

        switch (handleId) {
          case 'se':
            newW = Math.max(10, elW + dx)
            newH = Math.max(10, elH + dy)
            break
          case 'e':
            newW = Math.max(10, elW + dx)
            break
          case 's':
            newH = Math.max(10, elH + dy)
            break
          case 'nw':
            newX = elX + dx
            newY = elY + dy
            newW = Math.max(10, elW - dx)
            newH = Math.max(10, elH - dy)
            break
          case 'n':
            newY = elY + dy
            newH = Math.max(10, elH - dy)
            break
          case 'ne':
            newY = elY + dy
            newW = Math.max(10, elW + dx)
            newH = Math.max(10, elH - dy)
            break
          case 'sw':
            newX = elX + dx
            newW = Math.max(10, elW - dx)
            newH = Math.max(10, elH + dy)
            break
          case 'w':
            newX = elX + dx
            newW = Math.max(10, elW - dx)
            break
        }

        const store = useEditorStore.getState()
        if (store.snapToGrid) {
          newX = Math.round(newX / store.gridSize) * store.gridSize
          newY = Math.round(newY / store.gridSize) * store.gridSize
          newW = Math.max(10, Math.round(newW / store.gridSize) * store.gridSize)
          newH = Math.max(10, Math.round(newH / store.gridSize) * store.gridSize)
        }

        updateElement(element.id, { x: newX, y: newY, width: newW, height: newH } as Partial<Element>)
      }

      const onPointerUp = () => {
        document.removeEventListener('pointermove', onPointerMove)
        document.removeEventListener('pointerup', onPointerUp)
      }

      document.addEventListener('pointermove', onPointerMove)
      document.addEventListener('pointerup', onPointerUp)
    }

    return { id: handleId, cursor: HANDLE_CURSORS[handleId], onPointerDown }
  }, [element, scale, disabled, updateElement])

  return {
    handles: HANDLE_IDS.map(makeHandler),
  }
}
