import { useState, useEffect } from 'react'
import type { ImageElement as ImageElementType } from '@/types'
import { useEditorStore } from '@/store/useEditorStore'
import { getImageStyle, getPointerEvents, getElementCursor } from './elementStyles'
import { useElementInteraction } from '../hooks/useElementInteraction'
import { PathEditor } from './PathEditor'
import { sanitizeImageUrl } from '@/lib/utils'

interface Props {
  element: ImageElementType
  dragDisabled?: boolean
  listening?: boolean
  stageScale: number
}

export function ImageElement({ element, listening = true, stageScale }: Props) {
  const [loaded, setLoaded] = useState(false)
  const tool = useEditorStore((s) => s.tool)
  const { onPointerDown } = useElementInteraction({ element, scale: stageScale, disabled: !listening })
  const isSelected = useEditorStore((s) => s.selectedElementId === element.id || s.selectedElementIds.includes(element.id))
  const sanitizedSrc = sanitizeImageUrl(element.src)

  useEffect(() => {
    let cancelled = false
    const load = (crossOrigin: string | null) => {
      const img = new window.Image()
      if (crossOrigin) img.crossOrigin = crossOrigin
      img.onload = () => { if (!cancelled) setLoaded(true) }
      img.onerror = () => { if (!cancelled && crossOrigin) load(null) }
      img.src = sanitizedSrc
    }
    load('anonymous')
    return () => { cancelled = true }
  }, [sanitizedSrc])

  const hasClipPath = (element.vertices?.length ?? 0) >= 3
  const style = getImageStyle(element)

  const imgTag = (
    <img
      src={sanitizedSrc}
      alt=""
      draggable={false}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        display: 'block',
        borderRadius: element.borderRadius ?? 0,
        opacity: loaded ? 1 : 0,
        transition: 'opacity 0.2s',
      }}
    />
  )

  return (
    <div
      style={{
        ...style,
        cursor: element.locked ? 'default' : getElementCursor(tool),
        pointerEvents: getPointerEvents(listening, element.locked, tool),
      }}
      onPointerDown={onPointerDown}
    >
      {hasClipPath ? (
        <div style={{ width: '100%', height: '100%', clipPath: `path('${element.pathData}')`, WebkitClipPath: `path('${element.pathData}')` }}>
          {imgTag}
        </div>
      ) : imgTag}

      {isSelected && hasClipPath && tool === 'path' && (
        <PathEditor element={element} scale={stageScale} />
      )}
    </div>
  )
}
