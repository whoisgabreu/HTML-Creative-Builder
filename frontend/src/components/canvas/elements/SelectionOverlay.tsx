import type { Element } from '@/types'
import { useResize } from '../hooks/useResize'
import { useRotate } from '../hooks/useRotate'

interface Props {
  element: Element
  scale: number
}

export function SelectionOverlay({ element, scale }: Props) {
  const { handles } = useResize({ element, scale })
  const { onPointerDown: onRotateDown } = useRotate({ element, scale })

  const handleS = Math.max(6, 8 / scale)

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    >
      {/* Outline */}
      <div
        style={{
          position: 'absolute',
          left: element.x ?? 0,
          top: element.y ?? 0,
          width: element.width ?? 0,
          height: element.height ?? 0,
          border: '1.5px solid #3b82f6',
          transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
          transformOrigin: '50% 50%',
          pointerEvents: 'none',
          boxSizing: 'border-box',
        }}
      />

      {/* Rotation line + handle */}
      {(() => {
        const rotDist = (element.height ?? 0) / 2 + 26
        const cx = element.x + (element.width ?? 0) / 2
        const cy = element.y + (element.height ?? 0) / 2
        return (
          <div
            style={{
              position: 'absolute',
              left: cx,
              top: cy,
              transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
              transformOrigin: '0 0',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -0.5,
                top: -rotDist,
                width: 1,
                height: rotDist,
                background: '#3b82f6',
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: -handleS / 2,
                top: -rotDist - handleS / 2,
                width: handleS,
                height: handleS,
                background: '#ffffff',
                border: '1.5px solid #3b82f6',
                borderRadius: '50%',
                cursor: 'grab',
                pointerEvents: 'auto',
                boxSizing: 'border-box',
              }}
              onPointerDown={onRotateDown}
            />
          </div>
        )
      })()}

      {/* Resize handles */}
      {(() => {
        const cw = element.width ?? 0
        const ch = element.height ?? 0
        const cx = element.x + cw / 2
        const cy = element.y + ch / 2
        const angleRad = ((element.rotation ?? 0) * Math.PI) / 180
        const cosA = Math.cos(angleRad)
        const sinA = Math.sin(angleRad)
        const hs = Math.max(6, 8 / scale)

        return handles.map((h) => {
          let rx: number
          let ry: number
          switch (h.id) {
            case 'nw': rx = -cw / 2; ry = -ch / 2; break
            case 'n':  rx = 0;       ry = -ch / 2; break
            case 'ne': rx = cw / 2;  ry = -ch / 2; break
            case 'e':  rx = cw / 2;  ry = 0;       break
            case 'se': rx = cw / 2;  ry = ch / 2;  break
            case 's':  rx = 0;       ry = ch / 2;  break
            case 'sw': rx = -cw / 2; ry = ch / 2;  break
            case 'w':  rx = -cw / 2; ry = 0;       break
          }
          const sx = cx + rx * cosA - ry * sinA - hs / 2
          const sy = cy + rx * sinA + ry * cosA - hs / 2
          return (
            <div
              key={h.id}
              style={{
                position: 'absolute',
                left: sx,
                top: sy,
                width: hs,
                height: hs,
                background: '#ffffff',
                border: '1.5px solid #3b82f6',
                borderRadius: 1,
                cursor: h.cursor,
                pointerEvents: 'auto',
                boxSizing: 'border-box',
              }}
              onPointerDown={h.onPointerDown}
            />
          )
        })
      })()}
    </div>
  )
}
