import type { ButtonElement as ButtonElementType } from '@/types'
import { getButtonStyle } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'

interface Props {
  element: ButtonElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function ButtonElement({ element, listening = true, stageScale }: Props) {
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const style = getButtonStyle(element)

  return (
    <button
      style={{
        ...style,
        cursor: element.locked ? 'default' : 'move',
        pointerEvents: listening && !element.locked ? 'auto' : 'none',
        userSelect: 'none',
      }}
      onPointerDown={onPointerDown}
    >
      {element.content}
    </button>
  )
}
