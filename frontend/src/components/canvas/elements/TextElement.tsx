import { useRef, useCallback, useLayoutEffect } from 'react'
import type { TextElement as TextElementType } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'
import { getTextStyle, getPointerEvents, getElementCursor } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'

interface Props {
  element: TextElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
  onEditText?: (el: TextElementType) => void
}

export function TextElement({ element, listening = true, stageScale, onEditText }: Props) {
  const tool = useEditorStore((s) => s.tool)
  const { onPointerDown: onDragDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const lastClickRef = useRef(0)
  const editTriggeredRef = useRef(false)
  const pRef = useRef<HTMLParagraphElement>(null)
  const lastAutoHeight = useRef(0)
  const updateElement = useEditorStore((s) => s.updateElement)

  useLayoutEffect(() => {
    const p = pRef.current
    if (!p) return
    const sh = p.scrollHeight
    const ch = p.clientHeight
    if (sh > ch + 1 && Math.abs(sh - lastAutoHeight.current) > 2) {
      lastAutoHeight.current = sh
      updateElement(element.id, { height: sh })
    }
  }, [element.content, element.fontSize, element.fontFamily, element.fontWeight, element.lineHeight, element.letterSpacing, element.width, element.id, updateElement])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!listening) return
    if (e.button !== 0) return
    if (e.ctrlKey || e.metaKey) return

    if (tool === 'text') {
      if (!element.locked) onEditText?.(element)
      return
    }

    // Bloqueado: selecionável na ferramenta Seleção, mas não edita
    if (element.locked) {
      onDragDown(e)
      return
    }

    const now = Date.now()
    if (now - lastClickRef.current < 350) {
      lastClickRef.current = 0
      editTriggeredRef.current = true
      onEditText?.(element)
      return
    }
    lastClickRef.current = now

    onDragDown(e)
  }, [element, listening, onEditText, onDragDown, tool])

  const style = getTextStyle(element)
  const cursor = element.locked ? 'default' : getElementCursor(tool)

  return (
    <p
      ref={pRef}
      style={{
        ...style,
        cursor,
        pointerEvents: getPointerEvents(listening, element.locked, tool),
        userSelect: 'none',
      }}
      onPointerDown={handlePointerDown}
    >
      {element.content}
    </p>
  )
}
