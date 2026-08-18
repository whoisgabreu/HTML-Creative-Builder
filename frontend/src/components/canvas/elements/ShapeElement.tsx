import type { ShapeElement as ShapeElementType } from '@/types'
import { getShapeStyle, getPointerEvents, getElementCursor } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'
import { useEditorStore } from '@/store/useEditorStore'
import { PathEditor } from './PathEditor'

interface Props {
  element: ShapeElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function ShapeElement({ element, listening = true, stageScale }: Props) {
  const tool = useEditorStore((s) => s.tool)
  const isSelected = useEditorStore((s) => s.selectedElementId === element.id)
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const style = getShapeStyle(element)
  const isTriangle = element.shapeType === 'triangle'
  const hasClipPath = (element.vertices?.length ?? 0) >= 3 && !!element.pathData

  return (
    <div
      style={{
        ...style,
        ...(isTriangle ? { clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' } : {}),
        ...(hasClipPath ? {
          clipPath: `path('${element.pathData}')`,
          WebkitClipPath: `path('${element.pathData}')`,
        } : {}),
        cursor: element.locked ? 'default' : getElementCursor(tool),
        pointerEvents: getPointerEvents(listening, element.locked, tool),
      }}
      onPointerDown={onPointerDown}
    >
      {isSelected && tool === 'path' && hasClipPath && (
        <PathEditor element={element as any} scale={stageScale} />
      )}
    </div>
  )
}
