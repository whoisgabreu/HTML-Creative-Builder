import type { Element, TextElement, ImageElement, ShapeElement, ContainerElement, PastaElement, ButtonElement, PathElement, IconElement } from '@/types'
import { getIconPaths } from '@/lib/iconData'
import { isGradient } from '@/lib/gradientUtils'

const DEFAULT_SIZE = 80
const PAD = 4

function thumbnailEffects(el: Element): React.CSSProperties {
  const style: React.CSSProperties = {}
  style.opacity = el.opacity ?? 1
  const transforms: string[] = []
  if (el.rotation !== 0) transforms.push(`rotate(${el.rotation}deg)`)
  if (el.scale !== undefined && el.scale !== 1) transforms.push(`scale(${el.scale})`)
  if (el.skewX) transforms.push(`skewX(${el.skewX}deg)`)
  if (el.skewY) transforms.push(`skewY(${el.skewY}deg)`)
  if (transforms.length) style.transform = transforms.join(' ')

  const shadows = el.shadows?.filter((s) => s.color && s.blur && s.blur > 0) ?? []
  if (shadows.length > 0) {
    const parts = shadows.map((s) => {
      const inset = el.type !== 'text' && s.inset ? ' inset' : ''
      const spread = s.spread ?? 0
      return `${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${spread}px ${s.color}${inset}`
    })
    if (el.type === 'text') style.textShadow = parts.join(', ')
    else style.boxShadow = parts.join(', ')
  }

  const filterParts: string[] = []
  if (el.filter?.blur) filterParts.push(`blur(${el.filter.blur}px)`)
  if (el.filter?.brightness) filterParts.push(`brightness(${el.filter.brightness}%)`)
  if (el.filter?.contrast) filterParts.push(`contrast(${el.filter.contrast}%)`)
  if (el.filter?.grayscale) filterParts.push(`grayscale(${el.filter.grayscale}%)`)
  if (filterParts.length > 0) style.filter = filterParts.join(' ')

  if (el.blendMode && el.blendMode !== 'normal') style.mixBlendMode = el.blendMode
  return style
}

function bgCSS(backgroundColor: string): React.CSSProperties {
  if (isGradient(backgroundColor)) return { background: backgroundColor }
  return { backgroundColor }
}

function fitScale(w: number, h: number, size: number): number {
  return Math.min((size - PAD * 2) / Math.max(w, 1), (size - PAD * 2) / Math.max(h, 1))
}

const center: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center' }

function TextThumb({ el, size }: { el: TextElement; size: number }) {
  const scale = fitScale(el.width, el.height, size)
  return (
    <div style={{ width: size, height: size, ...center }}>
      <div style={{ width: el.width * scale, height: el.height * scale, overflow: 'hidden', ...center }}>
        <span
          style={{
            ...thumbnailEffects(el),
            fontFamily: `'${el.fontFamily ?? 'Inter'}', sans-serif`,
            fontSize: el.fontSize * scale,
            fontWeight: el.fontWeight ?? 400,
            fontStyle: el.fontStyle ?? 'normal',
            color: el.color ?? '#000',
            textAlign: el.textAlign ?? 'center',
            lineHeight: el.lineHeight ?? 1.2,
            letterSpacing: (el.letterSpacing ?? 0) * scale,
            display: '-webkit-box',
            WebkitLineClamp: 4,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            width: '100%',
            wordBreak: 'break-word',
          }}
        >
          {el.content || 'Texto'}
        </span>
      </div>
    </div>
  )
}

function ImageThumb({ el, size }: { el: ImageElement; size: number }) {
  const scale = fitScale(el.width, el.height, size)
  const w = el.width * scale
  const h = el.height * scale
  const hasClipPath = (el.vertices?.length ?? 0) >= 3 && !!el.pathData
  return (
    <div style={{ width: size, height: size, ...center }}>
      <div
        style={{
          ...thumbnailEffects(el),
          width: w,
          height: h,
          borderRadius: el.borderRadius ?? 0,
          overflow: 'hidden',
          clipPath: hasClipPath ? `path('${el.pathData}')` : undefined,
          WebkitClipPath: hasClipPath ? `path('${el.pathData}')` : undefined,
        }}
      >
        {el.src ? (
          <img src={el.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div className="w-full h-full bg-muted" />
        )}
      </div>
    </div>
  )
}

function ShapeThumb({ el, size }: { el: ShapeElement; size: number }) {
  const scale = fitScale(el.width, el.height, size)
  const w = el.width * scale
  const h = el.height * scale
  const isCircle = el.shapeType === 'circle'
  const isTriangle = el.shapeType === 'triangle'
  const hasClipPath = (el.vertices?.length ?? 0) >= 3 && !!el.pathData
  const borderW = Math.max(0.5, (el.borderWidth ?? 0) * scale)
  return (
    <div style={{ width: size, height: size, ...center }}>
      <div
        style={{
          ...thumbnailEffects(el),
          ...bgCSS(el.backgroundColor || '#ccc'),
          width: w,
          height: h,
          borderRadius: isCircle ? '50%' : `${Math.max(1, (el.borderRadius ?? 0) * scale)}px`,
          border: `${borderW}px ${el.borderStyle || 'solid'} ${el.borderColor || 'transparent'}`,
          boxSizing: 'border-box',
          clipPath: isTriangle
            ? 'polygon(50% 0%, 0% 100%, 100% 100%)'
            : hasClipPath ? `path('${el.pathData}')` : undefined,
          WebkitClipPath: hasClipPath && !isTriangle ? `path('${el.pathData}')` : undefined,
        }}
      />
    </div>
  )
}

function ContainerThumb({ el, size }: { el: ContainerElement; size: number }) {
  const scale = fitScale(el.width, el.height, size)
  const w = el.width * scale
  const h = el.height * scale
  const hasClipPath = (el.vertices?.length ?? 0) >= 3 && !!el.pathData
  const borderW = Math.max(0.5, (el.borderWidth ?? 0) * scale)
  return (
    <div style={{ width: size, height: size, ...center }}>
      <div
        style={{
          ...thumbnailEffects(el),
          ...bgCSS(el.backgroundColor || '#f8f8f8'),
          width: w,
          height: h,
          borderRadius: `${Math.max(1, (el.borderRadius ?? 0) * scale)}px`,
          border: `${borderW}px ${el.borderStyle || 'solid'} ${el.borderColor || '#ccc'}`,
          boxSizing: 'border-box',
          overflow: el.overflowHidden ? 'hidden' : undefined,
          clipPath: hasClipPath ? `path('${el.pathData}')` : undefined,
          WebkitClipPath: hasClipPath ? `path('${el.pathData}')` : undefined,
        }}
      />
    </div>
  )
}

function PastaThumb({ el, size }: { el: PastaElement; size: number }) {
  const scale = fitScale(el.width, el.height, size)
  const w = el.width * scale
  const h = el.height * scale
  const hasClipPath = (el.vertices?.length ?? 0) >= 3 && !!el.pathData
  const borderW = Math.max(0.5, (el.borderWidth ?? 0) * scale)
  return (
    <div style={{ width: size, height: size, ...center }}>
      <div
        style={{
          ...thumbnailEffects(el),
          backgroundColor: el.backgroundColor || 'rgba(200, 200, 200, 0.15)',
          width: w,
          height: h,
          borderRadius: `${Math.max(1, (el.borderRadius ?? 0) * scale)}px`,
          border: `${borderW}px ${el.borderStyle || 'dashed'} ${el.borderColor || '#94a3b8'}`,
          boxSizing: 'border-box',
          overflow: el.overflowHidden ? 'hidden' : undefined,
          clipPath: hasClipPath ? `path('${el.pathData}')` : undefined,
          WebkitClipPath: hasClipPath ? `path('${el.pathData}')` : undefined,
        }}
      />
    </div>
  )
}

function ButtonThumb({ el, size }: { el: ButtonElement; size: number }) {
  const scale = fitScale(el.width, el.height, size)
  const w = el.width * scale
  const h = el.height * scale
  const hasClipPath = (el.vertices?.length ?? 0) >= 3 && !!el.pathData
  const borderW = Math.max(0.5, (el.borderWidth ?? 0) * scale)
  return (
    <div style={{ width: size, height: size, ...center }}>
      <div
        style={{
          ...thumbnailEffects(el),
          ...bgCSS(el.backgroundColor || '#e2e8f0'),
          width: w,
          height: h,
          borderRadius: `${Math.max(1, (el.borderRadius ?? 0) * scale)}px`,
          border: `${borderW}px ${el.borderStyle || 'solid'} ${el.borderColor || 'transparent'}`,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          clipPath: hasClipPath ? `path('${el.pathData}')` : undefined,
          WebkitClipPath: hasClipPath ? `path('${el.pathData}')` : undefined,
        }}
      >
        <span
          style={{
            fontFamily: `'${el.fontFamily || 'Inter'}', sans-serif`,
            fontSize: (el.fontSize ?? 16) * scale,
            color: el.color || '#000',
            fontWeight: el.fontWeight ?? 400,
            textAlign: el.textAlign ?? 'center',
            lineHeight: 1.2,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            maxWidth: '100%',
            wordBreak: 'break-word',
          }}
        >
          {el.content || 'Botão'}
        </span>
      </div>
    </div>
  )
}

function PathThumb({ el, size }: { el: PathElement; size: number }) {
  const scale = fitScale(el.width, el.height, size)
  const w = el.width * scale
  const h = el.height * scale
  const hasGradient = isGradient(el.fillColor)
  const nonInset = el.shadows?.filter((s) => s.color && s.blur && s.blur > 0 && !s.inset) ?? []
  const dropShadows = nonInset.map((s) => `drop-shadow(${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${s.color})`).join(' ')
  return (
    <div style={{ width: size, height: size, ...center }}>
      <svg
        viewBox={`0 0 ${el.width} ${el.height}`}
        width={w}
        height={h}
        style={{
          overflow: 'visible',
          ...thumbnailEffects(el),
          ...(dropShadows ? { filter: dropShadows } : {}),
        }}
      >
        {hasGradient && (
          <defs>
            {el.fillColor.startsWith('linear') ? (() => {
              const m = el.fillColor.match(/linear-gradient\((\d+)deg/)
              const angle = m ? parseInt(m[1]) : 135
              const rad = (angle * Math.PI) / 180
              const x2 = 50 + 50 * Math.cos(rad + Math.PI)
              const y2 = 50 + 50 * Math.sin(rad + Math.PI)
              return (
                <linearGradient id={`grad-${el.id}`} x1="50%" y1="50%" x2={`${x2}%`} y2={`${y2}%`}>
                  {el.fillColor.match(/#[0-9a-fA-F]{3,8}/g)?.map((c, i, arr) => (
                    <stop key={i} offset={`${(i / (arr.length - 1)) * 100}%`} stopColor={c} />
                  ))}
                </linearGradient>
              )
            })() : null}
          </defs>
        )}
        <path
          d={el.pathData}
          fill={hasGradient ? `url(#grad-${el.id})` : (el.fillColor || 'none')}
          stroke={el.strokeColor || '#000'}
          strokeWidth={Math.max(0.5, (el.strokeWidth ?? 1) * scale)}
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
  const nonInset = el.shadows?.filter((s) => s.color && s.blur && s.blur > 0 && !s.inset) ?? []
  const dropShadows = nonInset.map((s) => `drop-shadow(${s.offsetX || 0}px ${s.offsetY || 0}px ${s.blur}px ${s.color})`).join(' ')
  const baseSize = el.size || 48
  const iconScale = fitScale(baseSize, baseSize, size)
  const iconSize = baseSize * iconScale
  return (
    <div className="flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        viewBox={iconData.viewBox}
        width={iconSize}
        height={iconSize}
        style={{
          ...thumbnailEffects(el),
          ...(dropShadows ? { filter: dropShadows } : {}),
        }}
        fill="none"
        stroke={el.color || '#000'}
        strokeWidth={Math.max(0.5, (el.strokeWidth ?? 1) * iconScale)}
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
      {element.type === 'pasta' && <PastaThumb el={element as PastaElement} size={size} />}
      {element.type === 'button' && <ButtonThumb el={element as ButtonElement} size={size} />}
      {element.type === 'path' && <PathThumb el={element as PathElement} size={size} />}
      {element.type === 'icon' && <IconThumb el={element as IconElement} size={size} />}
      {element.type === 'group' && <GroupThumb size={size} />}
    </div>
  )
}
