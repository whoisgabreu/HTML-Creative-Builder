import type { Element, TextElement as TextElementType, ContainerElement as ContainerElementType, GroupElement as GroupElementType } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'
import { TextElement } from './TextElement'
import { ImageElement } from './ImageElement'
import { ShapeElement } from './ShapeElement'
import { ButtonElement } from './ButtonElement'
import { PathElement } from './PathElement'
import { ContainerElement } from './ContainerElement'
import { GroupElement } from './GroupElement'
import { IconElement } from './IconElement'

interface Props {
  element: Element
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
  baseX?: number
  baseY?: number
  onEditText?: (el: TextElementType) => void
}

export function RenderElement({ element, dragDisabled, listening = true, stageScale, baseX = 0, baseY = 0, onEditText }: Props) {
  const project = useEditorStore((s) => s.project)

  if (element.type !== 'group' && element.type !== 'container' && element.visible === false) return null

  switch (element.type) {
    case 'text':
      return <TextElement element={{ ...(element as TextElementType), x: element.x - baseX, y: element.y - baseY } as TextElementType} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} onEditText={onEditText ? (el) => onEditText({ ...el, x: el.x + baseX, y: el.y + baseY }) : undefined} />
    case 'image':
      return <ImageElement element={{ ...(element as import('@/types').ImageElement), x: element.x - baseX, y: element.y - baseY } as import('@/types').ImageElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'shape':
      return <ShapeElement element={{ ...(element as import('@/types').ShapeElement), x: element.x - baseX, y: element.y - baseY } as import('@/types').ShapeElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'container': {
      const container = element as ContainerElementType
      const childBaseX = baseX + container.x + (container.borderWidth || 0)
      const childBaseY = baseY + container.y + (container.borderWidth || 0)
      const children = project.elements
        .filter((el) => (container.children ?? []).includes(el.id))
        .sort((a, b) => a.zIndex - b.zIndex)
      return (
        <>
          <ContainerElement
            element={{ ...container, x: container.x - baseX, y: container.y - baseY }}
            dragDisabled={dragDisabled}
            listening={listening}
            stageScale={stageScale}
          />
          {children.map((child) => (
            <RenderElement key={child.id} element={child} dragDisabled={dragDisabled} baseX={childBaseX} baseY={childBaseY} stageScale={stageScale} onEditText={onEditText} />
          ))}
        </>
      )
    }
    case 'button':
      return <ButtonElement element={{ ...(element as import('@/types').ButtonElement), x: element.x - baseX, y: element.y - baseY } as import('@/types').ButtonElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'path':
      return <PathElement element={{ ...(element as import('@/types').PathElement), x: element.x - baseX, y: element.y - baseY } as import('@/types').PathElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'icon':
      return <IconElement element={{ ...(element as import('@/types').IconElement), x: element.x - baseX, y: element.y - baseY } as import('@/types').IconElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'group': {
      const group = element as GroupElementType
      const childElements = project.elements
        .filter((el) => group.children.includes(el.id))
        .sort((a, b) => a.zIndex - b.zIndex)
      return (
        <GroupElement
          element={group}
          dragDisabled={dragDisabled}
          listening={listening}
          stageScale={stageScale}
          childElements={childElements.map((c) => ({ ...c, x: c.x - baseX, y: c.y - baseY }))}
        >
          {childElements.map((child) => (
            <RenderElement key={child.id} element={child} dragDisabled={dragDisabled} baseX={baseX} baseY={baseY} stageScale={stageScale} onEditText={onEditText} />
          ))}
        </GroupElement>
      )
    }
    default:
      return null
  }
}
