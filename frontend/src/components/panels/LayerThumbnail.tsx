import type { Element, TextElement, ImageElement, ShapeElement, ContainerElement, ButtonElement, PathElement, IconElement } from '@/types'
import { getIconPaths } from '@/lib/iconData'

const DEFAULT_SIZE = 80

function TextThumb({ el, size }: { el: TextElement; size: number }) {
  return (
    <div
      className="flex items-center justify-center p-1"
      style={{ width: size, height: size }}
    >
      <span
        className="break-words leading-tight text-center"
        style={{
          fontFamily: `'${el.fontFamily ?? 'Inter'}', sans-serif`,
          fontSize: Math.min(11, (el.fontSize ?? 16) * 0.35),
          color: el.color ?? '#000',
          fontWeight: el.fontWeight ?? 400,
          fontStyle: el.fontStyle ?? 'normal',
          textAlign: el.textAlign ?? 'center',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          maxWidth: '100%',
        }}
      >
        {el.content || 'Texto'}
      </span>
    </div>
  )
}

function ImageThumb({ el, size }: { el: ImageElement; size: number }) {
  return (
    <div
      className="flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <div
        className="w-full h-full"
        style={{
          background: el.src ? `url(${el.src}) center / cover no-repeat` : '#e2e8f0',
        }}
      />
    </div>
  )
}

function ShapeThumb({ el, size }: { el: ShapeElement; size: number }) {
  const isCircle = el.shapeType === 'circle'
  const isTriangle = el.shapeType === 'triangle'
  return (
    <div
      className="flex items-center justify-center p-1"
      style={{ width: size, height: size }}
    >
      <div
        className="w-full h-full"
        style={{
          background: el.backgroundColor || '#ccc',
          borderRadius: isCircle ? '50%' : Math.min(8, (el.borderRadius ?? 0) * 0.3),
          border: `${Math.max(1, (el.borderWidth ?? 0) * 0.5)}px ${el.borderStyle || 'solid'} ${el.borderColor || 'transparent'}`,
          boxSizing: 'border-box',
          clipPath: isTriangle ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : undefined,
        }}
      />
    </div>
  )
}

function ContainerThumb({ el, size }: { el: ContainerElement; size: number }) {
  return (
    <div
      className="flex items-center justify-center p-1"
      style={{ width: size, height: size }}
    >
      <div
        className="w-full h-full"
        style={{
          background: el.backgroundColor || '#f8f8f8',
          borderRadius: Math.min(8, (el.borderRadius ?? 0) * 0.3),
          border: `${Math.max(1, (el.borderWidth ?? 0) * 0.5)}px ${el.borderStyle || 'solid'} ${el.borderColor || '#ccc'}`,
          boxSizing: 'border-box',
        }}
      />
    </div>
  )
}

function ButtonThumb({ el, size }: { el: ButtonElement; size: number }) {
  return (
    <div
      className="flex items-center justify-center p-1"
      style={{
        width: size,
        height: size,
        background: el.backgroundColor || '#e2e8f0',
        borderRadius: Math.min(8, (el.borderRadius ?? 0) * 0.3),
        border: `${Math.max(1, (el.borderWidth ?? 0) * 0.5)}px ${el.borderStyle || 'solid'} ${el.borderColor || 'transparent'}`,
        boxSizing: 'border-box',
      }}
    >
      <span
        className="break-words leading-tight text-center"
        style={{
          fontFamily: `'${el.fontFamily || 'Inter'}', sans-serif`,
          fontSize: Math.min(10, (el.fontSize ?? 16) * 0.3),
          color: el.color || '#000',
          fontWeight: el.fontWeight ?? 400,
          textAlign: el.textAlign ?? 'center',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          maxWidth: '100%',
        }}
      >
        {el.content || 'Botão'}
      </span>
    </div>
  )
}

function PathThumb({ el, size }: { el: PathElement; size: number }) {
  return (
    <div className="flex items-center justify-center p-1" style={{ width: size, height: size }}>
      <svg
        viewBox={`0 0 ${el.width} ${el.height}`}
        className="w-full h-full"
        style={{ overflow: 'visible' }}
      >
        <path
          d={el.pathData}
          fill={el.fillColor || 'none'}
          stroke={el.strokeColor || '#000'}
          strokeWidth={Math.max(0.5, (el.strokeWidth ?? 1) * 0.5)}
        />
      </svg>
    </div>
  )
}

function IconThumb({ el, size }: { el: IconElement; size: number }) {
  const iconData = getIconPaths(el.iconName)
  if (!iconData) {
    return <div className="flex items-center justify-center text-muted-foreground" style={{ width: size, height: size, fontSize: size * 0.35 }}>◆</div>
  }
  return (
    <div className="flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        viewBox={iconData.viewBox}
        className="w-[70%] h-[70%]"
        fill="none"
        stroke={el.color || '#000'}
        strokeWidth={Math.max(0.5, (el.strokeWidth ?? 1) * 0.5)}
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

function GroupThumb({ size }: { size: number }) {
  const outer = Math.round(size * 0.55)
  const inner = Math.round(outer * 0.5)
  return (
    <div className="flex items-center justify-center" style={{ width: size, height: size }}>
      <div
        className="flex items-center justify-center"
        style={{
          width: outer,
          height: outer,
          border: '2px dashed #94a3b8',
          borderRadius: Math.round(size * 0.06),
          boxSizing: 'border-box',
        }}
      >
        <div style={{ width: inner, height: inner, border: '2px dashed #94a3b8', borderRadius: Math.round(size * 0.04), boxSizing: 'border-box' }} />
      </div>
    </div>
  )
}

export function LayerThumbnail({ element, size = DEFAULT_SIZE, className }: { element: Element; size?: number; className?: string }) {
  return (
      <div
        className={className}
        style={{ width: size, height: size, flexShrink: 0, outline: '1px solid rgba(0,0,0,0.08)' }}
      >
      {element.type === 'text' && <TextThumb el={element as TextElement} size={size} />}
      {element.type === 'image' && <ImageThumb el={element as ImageElement} size={size} />}
      {element.type === 'shape' && <ShapeThumb el={element as ShapeElement} size={size} />}
      {element.type === 'container' && <ContainerThumb el={element as ContainerElement} size={size} />}
      {element.type === 'button' && <ButtonThumb el={element as ButtonElement} size={size} />}
      {element.type === 'path' && <PathThumb el={element as PathElement} size={size} />}
      {element.type === 'icon' && <IconThumb el={element as IconElement} size={size} />}
      {element.type === 'group' && <GroupThumb size={size} />}
    </div>
  )
}
