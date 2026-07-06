import { useRef, useCallback } from 'react'
import type { TextElement as TextElementType } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'
import { getTextStyle } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'

interface Props {
  element: TextElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
  onEditText?: (el: TextElementType) => void
}

export function TextElement({ element, listening = true, stageScale, onEditText }: Props) {
  const { onPointerDown: onDragDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const lastClickRef = useRef(0)
  const editTriggeredRef = useRef(false)

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (element.locked || !listening) return
    if (e.button !== 0) return
    if (e.ctrlKey || e.metaKey) return

    const now = Date.now()
    if (now - lastClickRef.current < 350) {
      lastClickRef.current = 0
      editTriggeredRef.current = true
      onEditText?.(element)
      return
    }
    lastClickRef.current = now

    onDragDown(e)
  }, [element, listening, onEditText, onDragDown])

  const style = getTextStyle(element)

  return (
    <p
      style={{
        ...style,
        cursor: element.locked ? 'default' : 'move',
        pointerEvents: listening && !element.locked ? 'auto' : 'none',
        userSelect: 'none',
      }}
      onPointerDown={handlePointerDown}
    >
      {element.content}
    </p>
  )
}
