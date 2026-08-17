import type { ContainerElement as ContainerElementType } from '@/types'
import { getContainerStyle, getPointerEvents, getElementCursor } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'
import { useEditorStore } from '@/store/useEditorStore'

interface Props {
  element: ContainerElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function ContainerElement({ element, listening = true, stageScale }: Props) {
  const tool = useEditorStore((s) => s.tool)
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const style = getContainerStyle(element)
  const hasClipPath = (element.vertices?.length ?? 0) >= 3 && !!element.pathData

  return (
    <div
      style={{
        ...style,
        ...(hasClipPath ? {
          clipPath: `path('${element.pathData}')`,
          WebkitClipPath: `path('${element.pathData}')`,
        } : {}),
        cursor: element.locked ? 'default' : getElementCursor(tool),
        pointerEvents: getPointerEvents(listening, element.locked, tool),
      }}
      onPointerDown={onPointerDown}
    />
  )
}
