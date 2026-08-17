import { useState, useMemo } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { validateGuideConfig } from '@/lib/guideCalculator'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { ColorPicker } from '@/components/ui/color-picker'
import { Slider } from '@/components/ui/slider'
import { AlertTriangle } from 'lucide-react'
import type { GuideConfig } from '@/types'

const GUIDE_COLORS = [
  { label: 'Ciano', value: '#00ffff' },
  { label: 'Vermelho', value: '#ff0000' },
  { label: 'Azul', value: '#0000ff' },
  { label: 'Verde', value: '#00ff00' },
  { label: 'Amarelo', value: '#ffff00' },
  { label: 'Magenta', value: '#ff00ff' },
  { label: 'Personalizado', value: '' },
]

const PRESETS: Record<string, Partial<GuideConfig>> = {
  'Personalizado': {},
  'Instagram Post': {
    columns: { enabled: true, count: 3, width: 0, gutter: 20, centered: false },
    rows: { enabled: true, count: 3, height: 0, gutter: 20 },
    margins: { enabled: true, top: 40, left: 40, bottom: 40, right: 40 },
  },
  'Instagram Story': {
    columns: { enabled: true, count: 3, width: 0, gutter: 20, centered: false },
    rows: { enabled: true, count: 6, height: 0, gutter: 20 },
    margins: { enabled: true, top: 40, left: 40, bottom: 40, right: 40 },
  },
  'Banner': {
    columns: { enabled: true, count: 4, width: 0, gutter: 20, centered: false },
    rows: { enabled: true, count: 2, height: 0, gutter: 20 },
    margins: { enabled: true, top: 40, left: 40, bottom: 40, right: 40 },
  },
  'YouTube Thumbnail': {
    columns: { enabled: true, count: 4, width: 0, gutter: 20, centered: false },
    rows: { enabled: true, count: 3, height: 0, gutter: 20 },
    margins: { enabled: true, top: 40, left: 40, bottom: 40, right: 40 },
  },
  '3 Colunas': {
    columns: { enabled: true, count: 3, width: 0, gutter: 0, centered: false },
    rows: { enabled: false, count: 0, height: 0, gutter: 0 },
    margins: { enabled: false, top: 0, left: 0, bottom: 0, right: 0 },
  },
  '4 Colunas': {
    columns: { enabled: true, count: 4, width: 0, gutter: 0, centered: false },
    rows: { enabled: false, count: 0, height: 0, gutter: 0 },
    margins: { enabled: false, top: 0, left: 0, bottom: 0, right: 0 },
  },
  '6 Colunas': {
    columns: { enabled: true, count: 6, width: 0, gutter: 0, centered: false },
    rows: { enabled: false, count: 0, height: 0, gutter: 0 },
    margins: { enabled: false, top: 0, left: 0, bottom: 0, right: 0 },
  },
  '12 Colunas': {
    columns: { enabled: true, count: 12, width: 0, gutter: 0, centered: false },
    rows: { enabled: false, count: 0, height: 0, gutter: 0 },
    margins: { enabled: false, top: 0, left: 0, bottom: 0, right: 0 },
  },
}

function NumberInput({ label, value, onChange, min = 0, max = 9999, suffix = 'px' }: {
  label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; suffix?: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <Label className="text-[10px] text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-1">
        <Input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const v = Number(e.target.value)
            if (!Number.isNaN(v)) onChange(Math.max(min, Math.min(max, v)))
          }}
          className="h-7 text-xs"
        />
        <span className="text-[10px] text-muted-foreground w-6">{suffix}</span>
      </div>
    </div>
  )
}

export function GuideLayoutPanel() {
  const { guideConfig, setGuideConfig, project } = useEditorStore()
  const [config, setConfig] = useState<GuideConfig>({ ...guideConfig })
  const [preset, setPreset] = useState('Personalizado')
  const [customColor, setCustomColor] = useState(config.color)

  const errors = useMemo(() => validateGuideConfig(config, project.canvas.width, project.canvas.height), [config, project.canvas])

  const update = (patch: Partial<GuideConfig>) => {
    const next = { ...config, ...patch }
    setConfig(next)
    if (config.preview) setGuideConfig(next)
  }

  const applyPreset = (name: string) => {
    setPreset(name)
    const presetData = PRESETS[name]
    if (!presetData) return
    const next: GuideConfig = {
      ...config,
      columns: { ...config.columns, ...presetData.columns },
      rows: { ...config.rows, ...presetData.rows },
      margins: { ...config.margins, ...presetData.margins },
    }
    setConfig(next)
    if (config.preview) setGuideConfig(next)
  }

  const handleOK = () => {
    setGuideConfig({ ...config, enabled: true })
  }

  const handleCancel = () => {
    setConfig({ ...guideConfig })
    setGuideConfig({ enabled: false })
    setPreset('Personalizado')
  }

  const isColorPreset = GUIDE_COLORS.some((c) => c.value === config.color && c.label !== 'Personalizado')

  return (
    <div className="p-3 space-y-4">
      {/* Preset */}
      <div>
        <Label className="text-xs mb-1 block">Predefinição</Label>
        <select
          className="w-full h-7 rounded-md border border-input bg-transparent px-2 text-xs"
          value={preset}
          onChange={(e) => applyPreset(e.target.value)}
        >
          {Object.keys(PRESETS).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      {/* Color */}
      <div>
        <Label className="text-xs mb-1 block">Cor</Label>
        <div className="flex items-center gap-2">
          <select
            className="h-7 rounded-md border border-input bg-transparent px-2 text-xs flex-1"
            value={isColorPreset ? config.color : 'custom'}
            onChange={(e) => {
              if (e.target.value !== 'custom') {
                update({ color: e.target.value })
              }
            }}
          >
            {GUIDE_COLORS.map((c) => (
              <option key={c.value || 'custom'} value={c.value || 'custom'}>{c.label}</option>
            ))}
          </select>
          {(!isColorPreset || config.color === customColor) && (
            <div className="w-7 h-7">
              <ColorPicker value={config.color} onChange={(v) => { setCustomColor(v); update({ color: v }) }} />
            </div>
          )}
        </div>
      </div>

      {/* Columns */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Switch checked={config.columns.enabled} onCheckedChange={(v) => update({ columns: { ...config.columns, enabled: v } })} />
          <Label className="text-xs">Colunas</Label>
        </div>
        {config.columns.enabled && (
          <div className="grid grid-cols-3 gap-2 pl-6">
            <NumberInput label="Número" value={config.columns.count} min={1} onChange={(v) => update({ columns: { ...config.columns, count: v } })} suffix="" />
            <NumberInput label="Largura" value={config.columns.width} onChange={(v) => update({ columns: { ...config.columns, width: v } })} />
            <NumberInput label="Medianiz" value={config.columns.gutter} onChange={(v) => update({ columns: { ...config.columns, gutter: v } })} />
          </div>
        )}
        {config.columns.enabled && (
          <div className="flex items-center gap-2 pl-6">
            <Switch checked={config.columns.centered} onCheckedChange={(v) => update({ columns: { ...config.columns, centered: v } })} />
            <Label className="text-[10px]">Colunas centrais</Label>
          </div>
        )}
      </div>

      {/* Rows */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Switch checked={config.rows.enabled} onCheckedChange={(v) => update({ rows: { ...config.rows, enabled: v } })} />
          <Label className="text-xs">Linhas</Label>
        </div>
        {config.rows.enabled && (
          <div className="grid grid-cols-3 gap-2 pl-6">
            <NumberInput label="Número" value={config.rows.count} min={1} onChange={(v) => update({ rows: { ...config.rows, count: v } })} suffix="" />
            <NumberInput label="Altura" value={config.rows.height} onChange={(v) => update({ rows: { ...config.rows, height: v } })} />
            <NumberInput label="Medianiz" value={config.rows.gutter} onChange={(v) => update({ rows: { ...config.rows, gutter: v } })} />
          </div>
        )}
      </div>

      {/* Margins */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Switch checked={config.margins.enabled} onCheckedChange={(v) => update({ margins: { ...config.margins, enabled: v } })} />
          <Label className="text-xs">Margem</Label>
        </div>
        {config.margins.enabled && (
          <div className="grid grid-cols-2 gap-2 pl-6">
            <NumberInput label="Acima" value={config.margins.top} onChange={(v) => update({ margins: { ...config.margins, top: v } })} />
            <NumberInput label="À Esquerda" value={config.margins.left} onChange={(v) => update({ margins: { ...config.margins, left: v } })} />
            <NumberInput label="Abaixo" value={config.margins.bottom} onChange={(v) => update({ margins: { ...config.margins, bottom: v } })} />
            <NumberInput label="À Direita" value={config.margins.right} onChange={(v) => update({ margins: { ...config.margins, right: v } })} />
          </div>
        )}
      </div>

      {/* Options */}
      <div className="flex items-center gap-2">
        <Switch checked={config.clearExisting} onCheckedChange={(v) => update({ clearExisting: v })} />
        <Label className="text-[10px]">Limpar guias existentes</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch checked={config.preview} onCheckedChange={(v) => update({ preview: v })} />
        <Label className="text-[10px]">Visualizar</Label>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-md p-2 space-y-1">
          {errors.map((err, i) => (
            <div key={i} className="flex items-start gap-1 text-[10px] text-destructive">
              <AlertTriangle className="size-3 mt-0.5 shrink-0" />
              <span>{err}</span>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-2 border-t">
        <Button variant="outline" size="sm" className="flex-1 text-xs h-7" onClick={handleCancel}>
          Cancelar
        </Button>
        <Button
          size="sm"
          className="flex-1 text-xs h-7"
          onClick={handleOK}
          disabled={errors.length > 0}
        >
          Aplicar
        </Button>
      </div>
    </div>
  )
}
