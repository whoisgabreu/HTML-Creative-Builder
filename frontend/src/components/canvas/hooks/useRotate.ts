import { useCallback } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import type { Element } from '@/types'

const HANDLE_DISTANCE = 26

interface UseRotateOptions {
  element: Element
  scale: number
  disabled?: boolean
}

export function useRotate({ element, scale, disabled }: UseRotateOptions) {
  const updateElement = useEditorStore((s) => s.updateElement)
  const selectElement = useEditorStore((s) => s.selectElement)

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (disabled || element.locked) return
    if (e.button !== 0 || e.ctrlKey || e.metaKey) return
    e.stopPropagation()
    e.preventDefault()
    selectElement(element.id)

    const el = e.currentTarget as HTMLElement
    const r = el.getBoundingClientRect()
    const handleScreenCX = r.left + r.width / 2
    const handleScreenCY = r.top + r.height / 2

    const angleRad = (element.rotation * Math.PI) / 180
    const sinA = Math.sin(angleRad)
    const cosA = Math.cos(angleRad)
    const D = element.height / 2 + HANDLE_DISTANCE
    const elCenterScreenX = handleScreenCX - D * sinA * scale
    const elCenterScreenY = handleScreenCY + D * cosA * scale

    const startAngle = Math.atan2(e.clientY - elCenterScreenY, e.clientX - elCenterScreenX)
    const startRotation = element.rotation

    const onPointerMove = (ev: PointerEvent) => {
      const currentAngle = Math.atan2(ev.clientY - elCenterScreenY, ev.clientX - elCenterScreenX)
      const deltaDeg = (currentAngle - startAngle) * (180 / Math.PI)
      const newRotation = ((startRotation + deltaDeg) % 360 + 360) % 360
      updateElement(element.id, { rotation: newRotation })
    }

    const onPointerUp = () => {
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerup', onPointerUp)
    }

    document.addEventListener('pointermove', onPointerMove)
    document.addEventListener('pointerup', onPointerUp)
  }, [element, scale, disabled, updateElement, selectElement])

  return { onPointerDown }
}
