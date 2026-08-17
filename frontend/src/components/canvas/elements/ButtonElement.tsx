import type { ButtonElement as ButtonElementType } from '@/types'
import { getButtonStyle, getPointerEvents, getElementCursor } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'
import { useEditorStore } from '@/store/useEditorStore'
import { PathEditor } from './PathEditor'

interface Props {
  element: ButtonElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function ButtonElement({ element, listening = true, stageScale }: Props) {
  const tool = useEditorStore((s) => s.tool)
  const isSelected = useEditorStore((s) => s.selectedElementId === element.id)
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const style = getButtonStyle(element)
  const hasClipPath = (element.vertices?.length ?? 0) >= 3 && !!element.pathData

  if (hasClipPath) {
    return (
      <div
        style={{
          ...style,
          cursor: element.locked ? 'default' : getElementCursor(tool),
          pointerEvents: getPointerEvents(listening, element.locked, tool),
        }}
        onPointerDown={onPointerDown}
      >
        <div style={{
          width: '100%',
          height: '100%',
          clipPath: `path('${element.pathData}')`,
          WebkitClipPath: `path('${element.pathData}')`,
        }}>
          {element.content}
        </div>
        {isSelected && tool === 'path' && (
          <PathEditor element={element as any} scale={stageScale} />
        )}
      </div>
    )
  }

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
