import type { ButtonElement as ButtonElementType } from '@/types'
import { getButtonStyle, getPointerEvents, getElementCursor } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'
import { useEditorStore } from '@/store/useEditorStore'

interface Props {
  element: ButtonElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function ButtonElement({ element, listening = true, stageScale }: Props) {
  const tool = useEditorStore((s) => s.tool)
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const style = getButtonStyle(element)

  return (
    <button
      style={{
        ...style,
        cursor: element.locked ? 'default' : getElementCursor(tool),
        pointerEvents: getPointerEvents(listening, element.locked, tool),
        userSelect: 'none',
      }}
      onPointerDown={onPointerDown}
    >
      {element.content}
    </button>
  )
}
