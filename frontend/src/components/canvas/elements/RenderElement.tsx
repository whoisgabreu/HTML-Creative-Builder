import type { Element, TextElement as TextElementType, ContainerElement as ContainerElementType, PastaElement as PastaElementType, GroupElement as GroupElementType } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'
import { TextElement } from './TextElement'
import { ImageElement } from './ImageElement'
import { ShapeElement } from './ShapeElement'
import { ButtonElement } from './ButtonElement'
import { PathElement } from './PathElement'
import { ContainerElement } from './ContainerElement'
import { GroupElement } from './GroupElement'
import { PastaElement } from './PastaElement'
import { IconElement } from './IconElement'

interface Props {
  element: Element
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
  onEditText?: (el: TextElementType) => void
}

export function RenderElement({ element, dragDisabled, listening = true, stageScale, onEditText }: Props) {
  const project = useEditorStore((s) => s.project)

  if (element.type !== 'group' && element.type !== 'container' && element.visible === false) return null

  switch (element.type) {
    case 'text':
      return <TextElement element={element as TextElementType} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} onEditText={onEditText} />
    case 'image':
      return <ImageElement element={element as import('@/types').ImageElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'shape':
      return <ShapeElement element={element as import('@/types').ShapeElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'container': {
      const container = element as ContainerElementType
      const children = project.elements
        .filter((el) => (container.children ?? []).includes(el.id))
        .sort((a, b) => a.zIndex - b.zIndex)
      return (
        <>
          <ContainerElement element={container} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
          {children.map((child) => (
            <RenderElement key={child.id} element={child} dragDisabled={dragDisabled} stageScale={stageScale} onEditText={onEditText} />
          ))}
        </>
      )
    }
    case 'pasta': {
      const pasta = element as PastaElementType
      const pastaChildren = project.elements
        .filter((el) => (pasta.children ?? []).includes(el.id))
        .sort((a, b) => a.zIndex - b.zIndex)
      return (
        <PastaElement element={pasta} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale}>
          {pastaChildren.map((child) => (
            <RenderElement key={child.id} element={child} dragDisabled={dragDisabled} stageScale={stageScale} onEditText={onEditText} />
          ))}
        </PastaElement>
      )
    }
    case 'button':
      return <ButtonElement element={element as import('@/types').ButtonElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'path':
      return <PathElement element={element as import('@/types').PathElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'icon':
      return <IconElement element={element as import('@/types').IconElement} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale} />
    case 'group': {
      const group = element as GroupElementType
      const childElements = project.elements
        .filter((el) => group.children.includes(el.id))
        .sort((a, b) => a.zIndex - b.zIndex)
      return (
        <GroupElement element={group} dragDisabled={dragDisabled} listening={listening} stageScale={stageScale}>
          {childElements.map((child) => (
            <RenderElement key={child.id} element={child} dragDisabled={dragDisabled} stageScale={stageScale} onEditText={onEditText} />
          ))}
        </GroupElement>
      )
    }
    default:
      return null
  }
}
