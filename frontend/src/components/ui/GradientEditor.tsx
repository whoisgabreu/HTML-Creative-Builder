import { useMemo } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { ColorPicker } from '@/components/ui/color-picker'
import { parseGradient, serializeGradient, type ParsedGradient } from '@/lib/gradientUtils'

const DEFAULT_GRADIENT: ParsedGradient = {
  type: 'linear',
  angle: 135,
  stops: [
    { color: '#3b82f6', position: 0 },
    { color: '#8b5cf6', position: 100 },
  ],
}

interface GradientEditorProps {
  value: string
  onChange: (value: string) => void
}

export function GradientEditor({ value, onChange }: GradientEditorProps) {
  const gradient = useMemo(() => parseGradient(value) ?? DEFAULT_GRADIENT, [value])

  const emit = (next: ParsedGradient) => onChange(serializeGradient(next))

  const updateStop = (index: number, patch: Partial<{ color: string; position: number }>) => {
    const stops = gradient.stops.map((s, i) => (i === index ? { ...s, ...patch } : s))
    emit({ ...gradient, stops })
  }

  const removeStop = (index: number) => {
    if (gradient.stops.length <= 1) return
    emit({ ...gradient, stops: gradient.stops.filter((_, i) => i !== index) })
  }

  const addStop = () => {
    const stops = [...gradient.stops]
    if (stops.length === 1) {
      stops.push({
        color: stops[0].color,
        position: stops[0].position < 50 ? 100 : 0,
      })
    } else {
      let bestIdx = 0
      let bestGap = -1
      for (let i = 0; i < stops.length - 1; i++) {
        const gap = stops[i + 1].position - stops[i].position
        if (gap > bestGap) {
          bestGap = gap
          bestIdx = i
        }
      }
      const position = stops[bestIdx].position + bestGap / 2
      stops.splice(bestIdx + 1, 0, { color: stops[bestIdx].color, position })
    }
    emit({ ...gradient, stops })
  }

  return (
    <div className="space-y-2">
      <div
        className="h-6 rounded-md border border-border"
        style={{ background: serializeGradient(gradient) }}
      />
      {gradient.type === 'linear' && (
        <Slider
          label="Ângulo"
          min={0}
          max={360}
          step={1}
          value={gradient.angle}
          onValueChange={(angle) => emit({ ...gradient, angle })}
        />
      )}
      <div className="space-y-1.5">
        {gradient.stops.map((stop, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <ColorPicker
                value={stop.color}
                onChange={(color) => updateStop(i, { color })}
              />
            </div>
            <div className="flex items-center gap-1 w-[72px] shrink-0">
              <Input
                type="number"
                min={0}
                max={100}
                value={Math.round(stop.position)}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  if (!Number.isNaN(v)) updateStop(i, { position: Math.max(0, Math.min(100, v)) })
                }}
                className="h-7 text-xs text-center"
              />
              <span className="text-xs text-muted-foreground">%</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 px-0 text-muted-foreground hover:text-destructive shrink-0"
              disabled={gradient.stops.length <= 1}
              onClick={() => removeStop(i)}
              title="Remover cor"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        ))}
      </div>
      <Button variant="outline" size="sm" className="w-full text-xs h-7" onClick={addStop}>
        <Plus className="size-3 mr-1" />
        Adicionar cor
      </Button>
    </div>
  )
}
