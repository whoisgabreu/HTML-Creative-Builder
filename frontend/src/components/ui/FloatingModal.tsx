import { useEffect, useRef, type ReactNode } from 'react'
import { Rnd } from 'react-rnd'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FloatingModalProps {
  id: string
  title: string
  icon?: ReactNode
  open: boolean
  onClose: () => void
  onFocus?: () => void
  children: ReactNode
  defaultPosition?: { x: number; y: number }
  defaultSize?: { width: number; height: number }
  minWidth?: number
  minHeight?: number
}

export function FloatingModal({
  title,
  icon,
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
        className="flex flex-col h-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-background shadow-[0_10px_50px_-12px_rgba(0,0,0,0.35)] overflow-hidden select-none focus:outline-none"
      >
        {/* Title bar — drag handle */}
        <div className="modal-drag-handle flex items-center gap-2 border-b border-border/60 bg-gradient-to-b from-muted/50 to-muted/20 px-3 py-2 cursor-move select-none shrink-0">
          {icon && (
            <span className="flex size-6 items-center justify-center rounded-md bg-background/80 text-muted-foreground ring-1 ring-border/60">
              {icon}
            </span>
          )}
          <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">{title}</span>
          <button
            type="button"
            aria-label={`Fechar ${title}`}
            onClick={onClose}
            className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
        {/* Content */}
        <div className={cn('flex-1 overflow-y-auto')}>{children}</div>
      </div>
    </Rnd>
  )
}