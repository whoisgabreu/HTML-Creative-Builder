import { useEditorStore } from '@/store/useEditorStore'
import { CANVAS_PRESETS, type CanvasPreset } from '@/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useEffect, useState } from 'react'

export function CanvasSizeSelector() {
  const { project, setCanvasSize } = useEditorStore()
  const [customW, setCustomW] = useState(project.canvas.width)
  const [customH, setCustomH] = useState(project.canvas.height)
  const [customMode, setCustomMode] = useState(false)

  useEffect(() => {
    setCustomW(project.canvas.width)
    setCustomH(project.canvas.height)
  }, [project.canvas.width, project.canvas.height])

  const currentPreset = CANVAS_PRESETS.filter((p) => p.value !== 'custom').find(
    (p) => p.width === project.canvas.width && p.height === project.canvas.height
  )

  const value = customMode || !currentPreset ? 'custom' : currentPreset.value

  const applyCustom = (w: number, h: number) => {
    if (w >= 1 && h >= 1) setCanvasSize('custom', w, h)
  }

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-white border-b">
      <Label className="text-xs font-medium whitespace-nowrap">Tamanho:</Label>
      <Select
        value={value}
        onValueChange={(v: string | null) => {
          if (v === 'custom') {
            setCustomMode(true)
            applyCustom(customW, customH)
          } else {
            setCustomMode(false)
            setCanvasSize(v as CanvasPreset)
          }
        }}
      >
        <SelectTrigger className="w-44 h-7 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CANVAS_PRESETS.map((preset) => (
            <SelectItem key={preset.value} value={preset.value} className="text-xs">
              {preset.label} ({preset.width}x{preset.height})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {value === 'custom' && (
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={1}
            className="w-16 h-7 text-xs"
            value={customW}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomW(Number(e.target.value))}
            onBlur={() => applyCustom(customW, customH)}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
          />
          <span className="text-xs text-muted-foreground">x</span>
          <Input
            type="number"
            min={1}
            className="w-16 h-7 text-xs"
            value={customH}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomH(Number(e.target.value))}
            onBlur={() => applyCustom(customW, customH)}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
          />
        </div>
      )}
      <span className="text-xs text-muted-foreground ml-auto">
        {project.canvas.width} × {project.canvas.height}px
      </span>
    </div>
  )
}
