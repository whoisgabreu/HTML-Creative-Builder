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
  const hoverContainerId = useEditorStore((s) => s.hoverContainerId)
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const style = getContainerStyle(element)

  return (
    <div
      data-container-id={element.id}
      style={{
        ...style,
        ...(hoverContainerId === element.id
          ? { outline: '2px dashed #3b82f6', outlineOffset: 2 }
          : {}),
        cursor: element.locked ? 'default' : getElementCursor(tool),
        pointerEvents: getPointerEvents(listening, element.locked, tool),
      }}
      onPointerDown={onPointerDown}
    />
  )
}
