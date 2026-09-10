import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export function PanelSection({
  title,
  badge,
  defaultOpen = true,
  className,
  children,
}: {
  title: string
  badge?: string | number
  defaultOpen?: boolean
  className?: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section className={cn('border-b border-border/60 last:border-b-0', className)}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="group flex w-full items-center justify-between gap-2 py-2.5 pl-3 pr-2 text-left transition-colors hover:bg-muted/40"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground truncate">
            {title}
          </span>
          {badge !== undefined && badge !== '' && (
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
              {badge}
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            'size-3.5 shrink-0 text-muted-foreground transition-transform duration-200',
            open ? 'rotate-180' : '',
          )}
        />
      </button>
      <div
        className={cn(
          'grid transition-[grid-template-rows] duration-200 ease-out',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="px-3 pb-3 pt-1 space-y-2.5">{children}</div>
        </div>
      </div>
    </section>
  )
}