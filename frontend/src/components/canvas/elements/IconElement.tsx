import type { IconElement as IconElementType } from '@/types'
import { getBaseStyle, getPointerEvents, getElementCursor } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'
import { getIconPaths } from '@/lib/iconData'
import { useEditorStore } from '@/store/useEditorStore'

interface Props {
  element: IconElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function IconElement({ element, listening = true, stageScale }: Props) {
  const tool = useEditorStore((s) => s.tool)
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const iconData = getIconPaths(element.iconName)
  if (!iconData) return null

  const style: React.CSSProperties = {
    ...getBaseStyle(element),
    cursor: element.locked ? 'default' : getElementCursor(tool),
    pointerEvents: getPointerEvents(listening, element.locked, tool),
    userSelect: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }

  return (
    <div style={style} onPointerDown={onPointerDown}>
      <svg
        viewBox={iconData.viewBox}
        width={element.size}
        height={element.size}
        fill="none"
        stroke={element.color}
        strokeWidth={element.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {iconData.paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
    </div>
  )
}
