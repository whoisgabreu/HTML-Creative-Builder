import { useCallback } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { findAlignment, getElementEdges } from '@/lib/utils'
import type { Element } from '@/types'
import type { ElementEdges } from '@/lib/utils'

interface UseElementInteractionOptions {
  element: Element
  scale: number
  disabled?: boolean
}

function isContainerOrGroup(el: Element): boolean {
  return el.type === 'container' || el.type === 'group'
}

function getAllChildIds(elements: Element[]): Set<string> {
  const ids = new Set<string>()
  for (const el of elements) {
    if (isContainerOrGroup(el)) {
      const children = (el as any).children ?? []
      for (const cid of children) ids.add(cid)
    }
  }
  return ids
}

export function useElementInteraction({ element, scale, disabled }: UseElementInteractionOptions) {
  const selectElement = useEditorStore((s) => s.selectElement)
  const toggleMultiSelect = useEditorStore((s) => s.toggleMultiSelect)
  const moveElement = useEditorStore((s) => s.moveElement)

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (disabled || element.locked) return
    if (e.button !== 0) return
    if (e.ctrlKey || e.metaKey) return
    e.stopPropagation()

    if (e.shiftKey) {
      toggleMultiSelect(element.id)
      return
    }

    selectElement(element.id)

    const startX = e.clientX
    const startY = e.clientY
    const elX = element.x
    const elY = element.y

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale
      const dy = (ev.clientY - startY) / scale
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return

      let newX = elX + dx
      let newY = elY + dy

      const state = useEditorStore.getState()

      if (state.snapToGrid) {
        newX = Math.round(newX / state.gridSize) * state.gridSize
        newY = Math.round(newY / state.gridSize) * state.gridSize
      }

      if (ev.ctrlKey || ev.metaKey) {
        const allEls = state.project.elements
        const childIds = getAllChildIds(allEls)
        const topLevel = allEls.filter((el) => !childIds.has(el.id))

        const currentEdges: ElementEdges = {
          id: element.id,
          left: newX,
          right: newX + element.width,
          centerX: newX + element.width / 2,
          top: newY,
          bottom: newY + element.height,
          centerY: newY + element.height / 2,
        }

        const otherEdges: ElementEdges[] = []
        for (const el of topLevel) {
          if (el.id === element.id) continue
          const edges = getElementEdges(el)
          if (edges) otherEdges.push(edges)
        }

        const result = findAlignment(currentEdges, otherEdges)
        if (result) {
          newX = result.x
          newY = result.y
          state.setAlignmentGuides(result.guides)
        } else {
          state.setAlignmentGuides([])
        }
      } else {
        state.setAlignmentGuides([])
      }

      moveElement(element.id, newX, newY)
    }

    const onUp = () => {
      useEditorStore.getState().setAlignmentGuides([])
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
    }

    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
  }, [element, scale, disabled, selectElement, toggleMultiSelect, moveElement])

  return { onPointerDown }
}
