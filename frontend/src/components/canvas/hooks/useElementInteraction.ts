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

function getChildIds(el: Element): string[] {
  return isContainerOrGroup(el) ? ((el as any).children ?? []) : []
}

function getDescendantIds(elements: Element[], id: string): Set<string> {
  const result = new Set<string>()
  const stack = [id]
  while (stack.length > 0) {
    const cur = stack.pop()!
    const el = elements.find((e) => e.id === cur)
    if (!el || !isContainerOrGroup(el)) continue
    for (const cid of getChildIds(el)) {
      if (!result.has(cid)) {
        result.add(cid)
        stack.push(cid)
      }
    }
  }
  return result
}

function getAncestorIds(elements: Element[], id: string): Set<string> {
  const result = new Set<string>()
  let current = id
  for (;;) {
    const parent = elements.find(
      (el) => isContainerOrGroup(el) && getChildIds(el).includes(current)
    )
    if (!parent) break
    result.add(parent.id)
    current = parent.id
  }
  return result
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
  const tool = useEditorStore((s) => s.tool)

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

    if (tool !== 'move') return

    const startX = e.clientX
    const startY = e.clientY
    const storeEl = useEditorStore.getState().project.elements.find((el) => el.id === element.id)
    const elX = storeEl?.x ?? element.x
    const elY = storeEl?.y ?? element.y
    let moved = false

    const findHoverTarget = (clientX: number, clientY: number): string | null => {
      const state = useEditorStore.getState()
      const elements = state.project.elements
      const skipIds = new Set<string>([
        element.id,
        ...getDescendantIds(elements, element.id),
        ...getAncestorIds(elements, element.id),
      ])
      const stack = document.elementsFromPoint(clientX, clientY)
      for (const node of stack) {
        if (!(node instanceof HTMLElement)) continue
        const cid = node.dataset.containerId
        if (cid && !skipIds.has(cid)) return cid
      }
      return null
    }

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scale
      const dy = (ev.clientY - startY) / scale
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return
      moved = true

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

      const hover = findHoverTarget(ev.clientX, ev.clientY)
      state.setHoverContainer(hover)
    }

    const onUp = () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)

      const state = useEditorStore.getState()
      state.setAlignmentGuides([])
      if (!moved) {
        state.setHoverContainer(null)
        return
      }

      const target = state.hoverContainerId
      const elements = state.project.elements
      const currentParent = elements.find(
        (el) => isContainerOrGroup(el) && getChildIds(el).includes(element.id)
      )

      if (target && target !== currentParent?.id) {
        const containerEl = elements.find((el) => el.id === target)
        const current = elements.find((el) => el.id === element.id)
        let nx = current?.x
        let ny = current?.y
        if (containerEl && containerEl.type === 'container' && current) {
          const bw = (containerEl as any).borderWidth || 0
          const pad = (containerEl as any).padding ?? 0
          const inside =
            current.x >= containerEl.x &&
            current.y >= containerEl.y &&
            current.x + element.width <= containerEl.x + containerEl.width &&
            current.y + element.height <= containerEl.y + containerEl.height
          if (!inside) {
            const count = ((containerEl as any).children ?? []).length
            nx = containerEl.x + bw + pad + 10 + count * 20
            ny = containerEl.y + bw + pad + 10 + count * 20
          }
        }
        state.nestElement(target, element.id, nx, ny)
      } else if (!target && currentParent) {
        const current = elements.find((el) => el.id === element.id)
        if (current && currentParent.type === 'container') {
          const centerX = current.x + element.width / 2
          const centerY = current.y + element.height / 2
          const outside =
            centerX < currentParent.x ||
            centerX > currentParent.x + currentParent.width ||
            centerY < currentParent.y ||
            centerY > currentParent.y + currentParent.height
          if (outside) {
            state.removeFromAnyParent(element.id)
          }
        }
      }

      state.setHoverContainer(null)
    }

    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onUp)
  }, [element, scale, disabled, selectElement, toggleMultiSelect, moveElement, tool])

  return { onPointerDown }
}
