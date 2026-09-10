import { useEffect, useRef } from 'react'
import { Rnd } from 'react-rnd'
import { X } from 'lucide-react'

interface FloatingModalProps {
  id: string
  title: string
  open: boolean
  onClose: () => void
  onFocus?: () => void
  children: React.ReactNode
  defaultPosition?: { x: number; y: number }
  defaultSize?: { width: number; height: number }
  minWidth?: number
  minHeight?: number
}

export function FloatingModal({
  title,
  open,
  onClose,
  onFocus,
  children,
  defaultPosition,
  defaultSize,
  minWidth = 280,
  minHeight = 200,
}: FloatingModalProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    containerRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const container = containerRef.current
      if (!container) return
      const focusables = container.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    containerRef.current?.addEventListener('keydown', handleKeyDown)
    return () => containerRef.current?.removeEventListener('keydown', handleKeyDown)
  }, [open])

  if (!open) return null

  return (
    <Rnd
      default={{
        x: defaultPosition?.x ?? window.innerWidth - (defaultSize?.width ?? 320) - 20,
        y: defaultPosition?.y ?? 80,
        width: defaultSize?.width ?? 320,
        height: defaultSize?.height ?? 480,
      }}
      minWidth={minWidth}
      minHeight={minHeight}
      bounds="parent"
      dragHandleClassName="modal-drag-handle"
      onMouseDown={() => onFocus?.()}
      className="z-50"
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-label={title}
        tabIndex={-1}
        className="flex flex-col h-full bg-white dark:bg-background border border-border rounded-lg shadow-xl overflow-hidden focus:outline-none"
      >
        {/* Title bar — drag handle */}
        <div className="modal-drag-handle flex items-center justify-between px-3 py-2 bg-muted/50 border-b cursor-move select-none shrink-0">
          <span className="text-xs font-medium text-foreground truncate">{title}</span>
          <button
            type="button"
            aria-label={`Fechar ${title}`}
            onClick={onClose}
            className="rounded p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="size-3.5" />
          </button>
        </div>
        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </Rnd>
  )
}