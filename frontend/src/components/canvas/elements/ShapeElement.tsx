import type { ShapeElement as ShapeElementType } from '@/types'
import { getShapeStyle } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'

interface Props {
  element: ShapeElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function ShapeElement({ element, listening = true, stageScale }: Props) {
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const style = getShapeStyle(element)
  const isTriangle = element.shapeType === 'triangle'

  return (
    <div
      style={{
        ...style,
        ...(isTriangle ? { clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' } : {}),
        cursor: element.locked ? 'default' : 'move',
        pointerEvents: listening && !element.locked ? 'auto' : 'none',
      }}
      onPointerDown={onPointerDown}
    />
  )
}
