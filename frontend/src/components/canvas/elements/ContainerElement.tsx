import type { ContainerElement as ContainerElementType } from '@/types'
import { getContainerStyle } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'

interface Props {
  element: ContainerElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function ContainerElement({ element, listening = true, stageScale }: Props) {
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const style = getContainerStyle(element)

  return (
    <div
      style={{
        ...style,
        cursor: element.locked ? 'default' : 'move',
        pointerEvents: listening && !element.locked ? 'auto' : 'none',
      }}
      onPointerDown={onPointerDown}
    />
  )
}
