import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

export interface SegmentedItem {
  value: string
  label?: string
  icon?: ReactNode
}

export function SegmentedControl({
  items,
  value,
  onChange,
  className,
  size = 'sm',
}: {
  items: SegmentedItem[]
  value: string
  onChange: (value: string) => void
  className?: string
  size?: 'sm' | 'xs'
}) {
  return (
    <div
      role="radiogroup"
      className={cn(
        'flex w-full gap-0.5 rounded-lg bg-muted p-0.5',
        size === 'xs' ? 'h-7' : 'h-8',
        className,
      )}
    >
      {items.map((item) => {
        const active = value === item.value
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-all',
              size === 'xs' ? 'text-[11px]' : 'text-xs',
              active
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {item.icon}
            {item.label && <span className="truncate">{item.label}</span>}
          </button>
        )
      })}
    </div>
  )
}