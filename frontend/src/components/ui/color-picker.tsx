import { Popover } from '@base-ui/react/popover'
import { HexAlphaColorPicker } from 'react-colorful'
import { toHexAlpha, fromHexAlpha } from '@/lib/colorUtils'

interface ColorPickerProps {
  value: string
  onChange: (value: string) => void
}

const CHECKERBOARD = 'repeating-conic-gradient(#e5e7eb 0% 25%, transparent 0% 50%) 50% / 8px 8px'

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const hex = toHexAlpha(value)

  return (
    <Popover.Root>
      <Popover.Trigger
        className="flex items-center gap-2 w-full h-8 rounded-md border border-input bg-transparent px-2 text-xs hover:bg-accent cursor-pointer"
      >
        <span
          className="inline-block size-5 rounded border border-border shrink-0"
          style={{ background: `${CHECKERBOARD}, ${hex}` }}
        />
        <span className="font-mono tabular-nums">{value}</span>
      </Popover.Trigger>
      <Popover.Portal container={document.body}>
        <Popover.Positioner side="bottom" align="start" sideOffset={4} className="z-[99999]">
          <Popover.Popup className="rounded-lg border bg-popover p-3 shadow-md outline-none">
            <HexAlphaColorPicker
              color={hex}
              onChange={(c) => onChange(fromHexAlpha(c))}
            />
            <div className="mt-2">
              <input
                className="w-full h-7 text-[11px] font-mono text-center border rounded px-1 bg-background"
                value={hex}
                onChange={(e) => {
                  const v = e.target.value
                  if (/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(v)) {
                    onChange(fromHexAlpha(v))
                  }
                }}
              />
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
