import type { PathElement as PathElementType } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'
import { getPathStyle, getPointerEvents, getElementCursor } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'
import { PathEditor } from './PathEditor'
import { isGradient, parseGradient, linearGradientVector } from '@/lib/gradientUtils'

interface Props {
  element: PathElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function PathElement({ element, listening = true, stageScale }: Props) {
  const tool = useEditorStore((s) => s.tool)
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const isSelected = useEditorStore((s) => s.selectedElementId === element.id || s.selectedElementIds.includes(element.id))
  const style = getPathStyle(element)
  const gradient = isGradient(element.fillColor) ? parseGradient(element.fillColor) : null
  const gradId = `grad-${element.id}`
  const gradientSupported = !!gradient && gradient.type !== 'conic'
  const vector = gradientSupported && gradient!.type === 'linear' ? linearGradientVector(gradient!.angle) : null
  const fill = gradient ? (gradientSupported ? `url(#${gradId})` : gradient.stops[0].color) : element.fillColor

  return (
    <div
      style={{
        ...style,
        cursor: element.locked ? 'default' : getElementCursor(tool),
        pointerEvents: getPointerEvents(listening, element.locked, tool),
      }}
      onPointerDown={onPointerDown}
    >
      <svg
        viewBox={`0 0 ${element.width} ${element.height}`}
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        {gradientSupported && (
          <defs>
            {gradient!.type === 'radial' ? (
              <radialGradient id={gradId} gradientUnits="objectBoundingBox" cx="0.5" cy="0.5" r="0.5">
                {gradient!.stops.map((s, i) => (
                  <stop key={i} offset={`${Math.round(s.position)}%`} stopColor={s.color} />
                ))}
              </radialGradient>
            ) : (
              <linearGradient id={gradId} gradientUnits="objectBoundingBox" x1={vector!.x1} y1={vector!.y1} x2={vector!.x2} y2={vector!.y2}>
                {gradient!.stops.map((s, i) => (
                  <stop key={i} offset={`${Math.round(s.position)}%`} stopColor={s.color} />
                ))}
              </linearGradient>
            )}
          </defs>
        )}
        <path
          d={element.pathData}
          fill={fill}
          stroke={element.strokeColor}
          strokeWidth={element.strokeWidth}
        />
      </svg>
      {isSelected && element.vertices.length >= 3 && tool === 'path' && (
        <PathEditor element={element} scale={stageScale} />
      )}
    </div>
  )
}
