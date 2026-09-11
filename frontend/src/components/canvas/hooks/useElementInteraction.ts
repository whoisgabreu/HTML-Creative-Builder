import { useCallback } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { findAlignment, getElementEdges, measureTextBounds } from '@/lib/utils'
import type { Element, TextElement } from '@/types'
import type { ElementEdges } from '@/lib/utils'

interface UseElementInteractionOptions {
  element: Element
  scale: number
  disabled?: boolean
}

function isContainerOrGroup(el: Element): boolean {
  return el.type === 'container' || el.type === 'group' || el.type === 'pasta'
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

function getTextBounds(el: TextElement): { width: number; height: number } {
  return measureTextBounds(
    el.content,
    el.fontFamily,
    el.fontSize,
    el.fontWeight,
    el.fontStyle,
    el.lineHeight,
  )
}

function getEdgesForElement(el: Element, overrideX?: number, overrideY?: number): ElementEdges | null {
  if (el.type === 'text') {
    const bounds = getTextBounds(el as TextElement)
    return getElementEdges({ ...el, x: overrideX ?? el.x, y: overrideY ?? el.y }, bounds)
  }
  return getElementEdges({ ...el, x: overrideX ?? el.x, y: overrideY ?? el.y })
}

export function useElementInteraction({ element, scale, disabled }: UseElementInteractionOptions) {
  const selectElement = useEditorStore((s) => s.selectElement)
  const toggleMultiSelect = useEditorStore((s) => s.toggleMultiSelect)
  const moveElements = useEditorStore((s) => s.moveElements)
  const tool = useEditorStore((s) => s.tool)

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (disabled) return
    if (e.button !== 0) return
    if (e.ctrlKey || e.metaKey) return

    // Elemento bloqueado: só é selecionável na ferramenta Seleção
    if (element.locked && tool !== 'select') return

    // O elemento só "captura" o clique em ferramentas que ele manipula.
    // Na régua e na mão, deixa o evento borbulhar até o artboard.
    const ownedTool = tool === 'select' || tool === 'move' || tool === 'path' || tool === 'text'
    if (ownedTool) e.stopPropagation()

    const state = useEditorStore.getState()

    // Clicar num elemento ativa o artboard dele (evita highlight no artboard errado).
    // Apenas nas ferramentas que o elemento captura — a mão não deve trocar o artboard ativo.
    if (ownedTool) {
      const targetFrame = element.frameId ?? null
      if (state.activeFrameId !== targetFrame) {
        state.setActiveFrame(targetFrame)
      }
    }

    // Ferramenta Path: apenas seleciona o elemento (edição de vértices acontece no PathEditor)
    if (tool === 'path') {
      if (!useEditorStore.getState().selectedElementIds.includes(element.id)) {
        selectElement(element.id)
      }
      return
    }

    // Seleção: seleciona apenas (não move)
    if (tool === 'select') {
      if (e.shiftKey) {
        toggleMultiSelect(element.id)
        return
      }
      if (!useEditorStore.getState().selectedElementIds.includes(element.id)) {
        selectElement(element.id)
      }
      return
    }

    // Mover: move apenas (não seleciona)
    if (tool === 'move') {
      if (e.shiftKey) return

      const currentSelected = useEditorStore.getState().selectedElementIds
      const idsToMove = currentSelected.includes(element.id)
        ? currentSelected
        : [element.id]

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

        const st = useEditorStore.getState()

        if (st.snapToGrid) {
          newX = Math.round(newX / st.gridSize) * st.gridSize
          newY = Math.round(newY / st.gridSize) * st.gridSize
        }

        // Alinhamento (Ctrl+drag) apenas para elemento único
        if ((ev.ctrlKey || ev.metaKey) && idsToMove.length === 1) {
          const allEls = st.project.elements
          const childIds = getAllChildIds(allEls)
          const topLevel = allEls.filter((el) => !childIds.has(el.id))

          const currentEdges = getEdgesForElement(element, newX, newY)

          const otherEdges: ElementEdges[] = []
          for (const el of topLevel) {
            if (el.id === element.id) continue
            const edges = getEdgesForElement(el)
            if (edges) otherEdges.push(edges)
          }

          // Canvas edges
          const cw = st.project.canvas.width
          const ch = st.project.canvas.height
          otherEdges.push(
            { id: '__canvas__', left: 0, right: cw, centerX: cw / 2, top: 0, bottom: ch, centerY: ch / 2 },
          )

          if (currentEdges) {
            const result = findAlignment(currentEdges, otherEdges)
            if (result) {
              newX = result.x
              newY = result.y
              st.setAlignmentGuides(result.guides)
            } else {
              st.setAlignmentGuides([])
            }
          }
        } else {
          st.setAlignmentGuides([])
        }

        moveElements(idsToMove, element.id, newX, newY)
      }

      const onUp = () => {
        useEditorStore.getState().setAlignmentGuides([])
        document.removeEventListener('pointermove', onMove)
        document.removeEventListener('pointerup', onUp)
      }

      document.addEventListener('pointermove', onMove)
      document.addEventListener('pointerup', onUp)
      return
    }
  }, [element, scale, disabled, selectElement, toggleMultiSelect, moveElements, tool])

  return { onPointerDown }
}
