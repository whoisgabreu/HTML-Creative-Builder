import type { PathElement as PathElementType } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'
import { getPathStyle } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'
import { PathEditor } from './PathEditor'

interface Props {
  element: PathElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function PathElement({ element, listening = true, stageScale }: Props) {
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const isSelected = useEditorStore((s) => s.selectedElementId === element.id || s.selectedElementIds.includes(element.id))
  const style = getPathStyle(element)

  return (
    <div
      style={{
        ...style,
        cursor: element.locked ? 'default' : 'move',
        pointerEvents: listening && !element.locked ? 'auto' : 'none',
      }}
      onPointerDown={onPointerDown}
    >
      <svg
        viewBox={`0 0 ${element.width} ${element.height}`}
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d={element.pathData}
          fill={element.fillColor}
          stroke={element.strokeColor}
          strokeWidth={element.strokeWidth}
        />
      </svg>
      {isSelected && element.vertices.length >= 3 && (
        <PathEditor element={element} scale={stageScale} />
      )}
    </div>
  )
}
