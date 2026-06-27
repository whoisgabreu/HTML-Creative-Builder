import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cn } from "@/lib/utils"

function Slider({
  className,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  ...props
}: Omit<SliderPrimitive.Root.Props, 'onValueChange'> & {
  label?: string
  onValueChange?: (value: number) => void
}) {
  return (
    <SliderPrimitive.Root
      value={value as number}
      onValueChange={(v) => {
        if (typeof v === 'number') onValueChange?.(v)
      }}
      min={min}
      max={max}
      step={step}
      className={cn("flex flex-col gap-1", className)}
      {...props}
    >
      {label && (
        <div className="flex items-center justify-between">
          <SliderPrimitive.Label className="text-xs text-muted-foreground">
            {label}
          </SliderPrimitive.Label>
          <div className="flex items-center gap-1.5">
            <SliderPrimitive.Value className="text-xs font-mono tabular-nums text-foreground" />
            <input
              type="number"
              value={String(value)}
              onChange={(e) => {
                const v = parseFloat(e.target.value)
                if (!isNaN(v)) {
                  onValueChange?.(Math.min(max, Math.max(min, v)))
                }
              }}
              min={min}
              max={max}
              step={step}
              className="w-14 h-6 text-[11px] text-center border rounded px-1 font-mono tabular-nums bg-background [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
        </div>
      )}
      <SliderPrimitive.Control className="flex items-center py-1">
        <SliderPrimitive.Track className="relative h-1.5 w-full rounded-full bg-muted">
          <SliderPrimitive.Indicator className="absolute h-full rounded-full bg-primary" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb className="hidden" />
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
