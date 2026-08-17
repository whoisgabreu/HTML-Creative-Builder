import { useEditorStore } from '@/store/useEditorStore'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ColorPicker } from '@/components/ui/color-picker'
import { AccordionItem } from '@/components/ui/accordion'
import { Eye, EyeOff, Lock, Unlock, Plus, Trash2 } from 'lucide-react'
import type { Element, FilterProps, BlendMode, TextElement, ButtonElement, ContainerElement, ImageElement, ShapeElement, ShadowDef, DropShadowDef } from '@/types'
import { SHADOW_PRESETS } from '@/data/presets'
import { GOOGLE_FONTS, fontFamilyCSS, loadAllWebFonts } from '@/lib/googleFonts'
import { withAlpha, isOpaqueColor } from '@/lib/colorUtils'
import { isGradient } from '@/lib/gradientUtils'

const BLEND_MODES: { value: BlendMode; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'multiply', label: 'Multiplicar' },
  { value: 'screen', label: 'Tela' },
  { value: 'overlay', label: 'Sobreposição' },
  { value: 'darken', label: 'Escurecer' },
  { value: 'lighten', label: 'Clarear' },
  { value: 'color-dodge', label: 'Subexposição' },
  { value: 'color-burn', label: 'Superexposição' },
]

function FontPreview({ name }: { name: string }) {
  return (
    <span className="flex items-center gap-2.5 min-w-0">
      <span className="text-lg leading-none" style={{ fontFamily: fontFamilyCSS(name) }}>Ag</span>
      <span className="truncate" style={{ fontFamily: fontFamilyCSS(name) }}>{name}</span>
    </span>
  )
}

function FontFamilySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const customFonts = useEditorStore((s) => s.customFonts)

  return (
    <Select
      value={value}
      onValueChange={(v: string | null) => v && onChange(v)}
      onOpenChange={(open) => open && loadAllWebFonts()}
    >
      <SelectTrigger>
        <SelectValue>
          {(v: string | null) => (
            <span className="truncate" style={{ fontFamily: v ? fontFamilyCSS(v) : undefined }}>
              {v}
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {customFonts.length > 0 && (
          <>
            <div className="px-2 py-1 text-[10px] font-medium text-muted-foreground">Suas Fontes</div>
            {customFonts.map((font) => (
              <SelectItem key={font.id} value={font.name}>
                <FontPreview name={font.name} />
              </SelectItem>
            ))}
            <Separator className="my-1" />
          </>
        )}
        <div className="px-2 py-1 text-[10px] font-medium text-muted-foreground">Google Fonts</div>
        {GOOGLE_FONTS.map((font) => (
          <SelectItem key={font} value={font}>
            <FontPreview name={font} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function FilterControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
}) {
  return (
    <Slider
      label={label}
      value={value}
      onValueChange={(v: number) => onChange(v)}
      min={min}
      max={max}
      step={step}
    />
  )
}

export function AdvancedProperties({ element }: { element: Element }) {
  const { updateElement, removeElement, moveElement, resizeElement, applyShadowPreset } = useEditorStore()

  const filter = element.filter || {}
  const backdropFilter = element.backdropFilter || {}
  const scale = element.scale ?? 1
  const skewX = element.skewX ?? 0
  const skewY = element.skewY ?? 0
  const blendMode = element.blendMode || 'normal'
  const customCSS = element.customCSS || ''
  const visible = element.visible
  const locked = element.locked
  const hasFont = element.type === 'text' || element.type === 'button'
  const hasBorder = element.type === 'shape' || element.type === 'container' || element.type === 'pasta' || element.type === 'button' || element.type === 'image'
  const hasPadding = element.type === 'container' || element.type === 'pasta'

  const t = element as TextElement
  const b = element as ButtonElement
  const img = element as ImageElement
  const s = element as ShapeElement
  const c = element as ContainerElement
  const p = element.type === 'pasta' ? element as any : null

  const fontFamily = hasFont ? (element.type === 'text' ? t.fontFamily : b.fontFamily) : ''
  const fontSize = hasFont ? (element.type === 'text' ? t.fontSize : b.fontSize) : 16
  const fontWeight = hasFont ? (element.type === 'text' ? t.fontWeight : b.fontWeight) : 400
  const fontStyle = hasFont ? (element.type === 'text' ? t.fontStyle : 'normal') : 'normal'
  const colorVal = hasFont ? (element.type === 'text' ? t.color : b.color) : '#000000'
  const textAlign = hasFont ? (element.type === 'text' ? t.textAlign : b.textAlign) : 'center'
  const lineHeight = element.type === 'text' ? t.lineHeight : 1.2
  const letterSpacing = element.type === 'text' ? t.letterSpacing : 0
  const borderRadius = element.type === 'image' ? img.borderRadius : element.type === 'shape' ? s.borderRadius : element.type === 'container' ? c.borderRadius : p ? p.borderRadius : element.type === 'button' ? b.borderRadius : 0
  const borderWidth = hasBorder ? (element.type === 'image' ? 0 : element.type === 'shape' ? s.borderWidth : element.type === 'container' ? c.borderWidth : p ? p.borderWidth : b.borderWidth) : 0
  const borderColor = hasBorder ? (element.type === 'image' ? '#000000' : element.type === 'shape' ? s.borderColor : element.type === 'container' ? c.borderColor : p ? p.borderColor : b.borderColor) : '#000000'
  const borderStyle = hasBorder ? (element.type === 'image' ? 'solid' : element.type === 'shape' ? s.borderStyle : element.type === 'container' ? c.borderStyle : p ? p.borderStyle : b.borderStyle) : 'solid'
  const padding = hasPadding ? (p ? p.padding : c.padding) : 0
  const shadows = element.shadows ?? []

  const updateFilter = (key: keyof FilterProps, value: number | undefined) => {
    const newFilter = { ...filter }
    if (value === undefined || value === 0) {
      delete newFilter[key]
    } else {
      newFilter[key] = value
    }
    updateElement(element.id, {
      filter: Object.keys(newFilter).length > 0 ? newFilter : undefined,
    })
  }

  const updateBackdropFilter = (key: keyof FilterProps, value: number | undefined) => {
    const newFilter = { ...backdropFilter }
    if (value === undefined || value === 0) {
      delete newFilter[key]
    } else {
      newFilter[key] = value
    }

    // Vidro: ativar o blur com preenchimento opaco → torna o fundo translúcido automaticamente
    let translucentBg: string | undefined
    if (key === 'blur' && value && value > 0 && (element.type === 'shape' || element.type === 'container' || element.type === 'pasta' || element.type === 'button')) {
      const bg = (element as ShapeElement | ContainerElement | ButtonElement).backgroundColor
      if (bg && !isGradient(bg) && isOpaqueColor(bg)) {
        translucentBg = withAlpha(bg, 0.25)
      }
    }

    updateElement(element.id, {
      backdropFilter: Object.keys(newFilter).length > 0 ? newFilter : undefined,
      ...(translucentBg ? { backgroundColor: translucentBg } : {}),
    })
  }

  return (
    <div className="space-y-2">
      {/* ─── Posição ─── */}
      <AccordionItem title="Posição">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">X</Label>
            <Input type="number" value={Math.round(element.x)} onChange={(e) => moveElement(element.id, Number(e.target.value), element.y)} />
          </div>
          <div>
            <Label className="text-xs">Y</Label>
            <Input type="number" value={Math.round(element.y)} onChange={(e) => moveElement(element.id, element.x, Number(e.target.value))} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">Largura</Label>
            <Input type="number" value={Math.round(element.width)} onChange={(e) => resizeElement(element.id, Number(e.target.value), element.height)} />
          </div>
          <div>
            <Label className="text-xs">Altura</Label>
            <Input type="number" value={Math.round(element.height)} onChange={(e) => resizeElement(element.id, element.width, Number(e.target.value))} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">Rotação</Label>
            <Input type="number" value={Math.round(element.rotation)} onChange={(e) => updateElement(element.id, { rotation: Number(e.target.value) })} />
          </div>
          <div>
            <Label className="text-xs">Opacidade</Label>
            <Input type="number" min={0} max={1} step={0.05} value={element.opacity} onChange={(e) => updateElement(element.id, { opacity: Number(e.target.value) })} />
          </div>
        </div>
      </AccordionItem>

      {/* ─── Tipografia ─── */}
      {hasFont && (
        <AccordionItem title="Tipografia">
          <div className="col-span-2">
            <Label className="text-xs">Fonte</Label>
            <FontFamilySelect
              value={fontFamily}
              onChange={(v) => updateElement(element.id, { fontFamily: v })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Tamanho</Label>
              <Input type="number" value={fontSize} onChange={(e) => updateElement(element.id, { fontSize: Number(e.target.value) })} />
            </div>
            <div>
              <Label className="text-xs">Peso</Label>
              <Select
                value={String(fontWeight)}
                onValueChange={(v: string | null) => v && updateElement(element.id, { fontWeight: Number(v) })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="300">Light</SelectItem>
                  <SelectItem value="400">Regular</SelectItem>
                  <SelectItem value="500">Medium</SelectItem>
                  <SelectItem value="600">Semi Bold</SelectItem>
                  <SelectItem value="700">Bold</SelectItem>
                  <SelectItem value="800">Extra Bold</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Itálico</Label>
              <Button
                variant={fontStyle === 'italic' ? 'default' : 'outline'}
                size="sm"
                className="w-full text-xs h-8"
                onClick={() => updateElement(element.id, { fontStyle: fontStyle === 'italic' ? 'normal' : 'italic' })}
              >
                {fontStyle === 'italic' ? 'Ligado' : 'Desligado'}
              </Button>
            </div>
            <div>
              <Label className="text-xs">Cor</Label>
              <ColorPicker value={colorVal} onChange={(v) => updateElement(element.id, { color: v })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Alinhamento</Label>
              <Select
                value={textAlign}
                onValueChange={(v: string | null) => v && updateElement(element.id, { textAlign: v as TextElement['textAlign'] })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">Esquerda</SelectItem>
                  <SelectItem value="center">Centro</SelectItem>
                  <SelectItem value="right">Direita</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-xs">Line Height</Label>
              <Input type="number" step={0.1} value={lineHeight} onChange={(e) => updateElement(element.id, { lineHeight: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Letter Spacing</Label>
              <Input type="number" value={letterSpacing} onChange={(e) => updateElement(element.id, { letterSpacing: Number(e.target.value) })} />
            </div>
          </div>
        </AccordionItem>
      )}

      {/* ─── Aparência ─── */}
      {(hasBorder || hasPadding) && (
        <AccordionItem title="Aparência">
          {hasBorder && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Arredondamento</Label>
                  <Input type="number" value={borderRadius} onChange={(e) => updateElement(element.id, { borderRadius: Number(e.target.value) })} />
                </div>
                <div>
                  <Label className="text-xs">Borda (px)</Label>
                  <Input type="number" value={borderWidth} onChange={(e) => updateElement(element.id, { borderWidth: Number(e.target.value) })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Cor da Borda</Label>
                  <ColorPicker value={borderColor} onChange={(v) => updateElement(element.id, { borderColor: v })} />
                </div>
                <div>
                  <Label className="text-xs">Estilo</Label>
                  <Select
                    value={borderStyle}
                    onValueChange={(v: string | null) => v && updateElement(element.id, { borderStyle: v as 'solid' | 'dashed' | 'dotted' })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solid">Sólida</SelectItem>
                      <SelectItem value="dashed">Tracejada</SelectItem>
                      <SelectItem value="dotted">Pontilhada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}
          {hasPadding && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Padding</Label>
                <Input type="number" value={padding} onChange={(e) => updateElement(element.id, { padding: Number(e.target.value) })} />
              </div>
            </div>
          )}
        </AccordionItem>
      )}

      {/* ─── Sombra ─── */}
      <AccordionItem title={`Sombra${shadows.length > 0 ? ` (${shadows.length})` : ''}`} defaultOpen={false}>
        <div className="grid grid-cols-2 gap-1 mb-2">
          {SHADOW_PRESETS.map((preset) => (
            <Button
              key={preset.id}
              variant="outline"
              size="sm"
              className="text-[10px] h-6 px-1"
              onClick={() => applyShadowPreset(element.id, preset)}
            >
              {preset.name}
            </Button>
          ))}
        </div>
        <div className="space-y-3">
          {shadows.map((s, i) => (
            <div key={i} className="border rounded-md p-2 space-y-2 relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 size-5"
                onClick={() => {
                  const next = shadows.filter((_, j) => j !== i)
                  updateElement(element.id, { shadows: next })
                }}
              >
                <Trash2 className="size-3" />
              </Button>
              <div className="flex items-center gap-2">
                <Label className="text-xs">Inset</Label>
                <Switch
                  checked={!!s.inset}
                  onCheckedChange={(v: boolean) => {
                    const next = [...shadows]
                    next[i] = { ...next[i], inset: v }
                    updateElement(element.id, { shadows: next })
                  }}
                />
              </div>
              <div>
                <Label className="text-xs">Cor</Label>
                <ColorPicker
                  value={s.color || '#000000'}
                  onChange={(v) => {
                    const next = [...shadows]
                    next[i] = { ...next[i], color: v }
                    updateElement(element.id, { shadows: next })
                  }}
                />
              </div>
              <Slider
                label="Borrão"
                value={s.blur}
                onValueChange={(v: number) => {
                  const next = [...shadows]
                  next[i] = { ...next[i], blur: v }
                  updateElement(element.id, { shadows: next })
                }}
                min={0}
                max={50}
                step={1}
              />
              <Slider
                label="Área"
                value={s.spread ?? 0}
                onValueChange={(v: number) => {
                  const next = [...shadows]
                  next[i] = { ...next[i], spread: v }
                  updateElement(element.id, { shadows: next })
                }}
                min={-30}
                max={30}
                step={1}
              />
              <div className="grid grid-cols-2 gap-2">
                <Slider
                  label="Offset X"
                  value={s.offsetX}
                  onValueChange={(v: number) => {
                    const next = [...shadows]
                    next[i] = { ...next[i], offsetX: v }
                    updateElement(element.id, { shadows: next })
                  }}
                  min={-30}
                  max={30}
                  step={1}
                />
                <Slider
                  label="Offset Y"
                  value={s.offsetY}
                  onValueChange={(v: number) => {
                    const next = [...shadows]
                    next[i] = { ...next[i], offsetY: v }
                    updateElement(element.id, { shadows: next })
                  }}
                  min={-30}
                  max={30}
                  step={1}
                />
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs h-7"
            onClick={() => {
              const newShadow: ShadowDef = {
                color: '#000000',
                blur: 10,
                offsetX: 0,
                offsetY: 4,
              }
              updateElement(element.id, { shadows: [...shadows, newShadow] })
            }}
          >
            <Plus className="size-3 mr-1" />
            Adicionar Sombra
          </Button>
        </div>
      </AccordionItem>

      {/* ─── Drop Shadow (Filtro) ─── */}
      <AccordionItem title={`Drop Shadow${(element.dropShadow ?? []).length > 0 ? ` (${(element.dropShadow ?? []).length})` : ''}`} defaultOpen={false}>
        <p className="text-[10px] text-muted-foreground mb-2">Sombra que segue o contorno do elemento (incluindo clip-paths).</p>
        <div className="space-y-3">
          {(element.dropShadow ?? []).map((ds, i) => (
            <div key={i} className="border rounded-md p-2 space-y-2 relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 size-5"
                onClick={() => {
                  const next = (element.dropShadow ?? []).filter((_: DropShadowDef, j: number) => j !== i)
                  updateElement(element.id, { dropShadow: next })
                }}
              >
                <Trash2 className="size-3" />
              </Button>
              <div>
                <Label className="text-xs">Cor</Label>
                <ColorPicker
                  value={ds.color || '#000000'}
                  onChange={(v) => {
                    const next = [...(element.dropShadow ?? [])]
                    next[i] = { ...next[i], color: v }
                    updateElement(element.id, { dropShadow: next })
                  }}
                />
              </div>
              <Slider
                label="Borrão"
                value={ds.blur}
                onValueChange={(v: number) => {
                  const next = [...(element.dropShadow ?? [])]
                  next[i] = { ...next[i], blur: v }
                  updateElement(element.id, { dropShadow: next })
                }}
                min={0}
                max={50}
                step={1}
              />
              <div className="grid grid-cols-2 gap-2">
                <Slider
                  label="Offset X"
                  value={ds.offsetX}
                  onValueChange={(v: number) => {
                    const next = [...(element.dropShadow ?? [])]
                    next[i] = { ...next[i], offsetX: v }
                    updateElement(element.id, { dropShadow: next })
                  }}
                  min={-30}
                  max={30}
                  step={1}
                />
                <Slider
                  label="Offset Y"
                  value={ds.offsetY}
                  onValueChange={(v: number) => {
                    const next = [...(element.dropShadow ?? [])]
                    next[i] = { ...next[i], offsetY: v }
                    updateElement(element.id, { dropShadow: next })
                  }}
                  min={-30}
                  max={30}
                  step={1}
                />
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs h-7"
            onClick={() => {
              const newDs: DropShadowDef = {
                color: '#000000',
                blur: 10,
                offsetX: 0,
                offsetY: 4,
              }
              updateElement(element.id, { dropShadow: [...(element.dropShadow ?? []), newDs] })
            }}
          >
            <Plus className="size-3 mr-1" />
            Adicionar Drop Shadow
          </Button>
        </div>
      </AccordionItem>

      {/* ─── Vidro (Glassmorphism) ─── */}
      <AccordionItem title="Vidro">
        <p className="text-[10px] text-muted-foreground mb-2">O efeito só aparece com preenchimento semitransparente — ao ativar o Blur isso é feito automaticamente.</p>
        <FilterControl label="Blur" value={backdropFilter.blur ?? 0} min={0} max={50} step={1} onChange={(v) => updateBackdropFilter('blur', v)} />
        <FilterControl label="Brilho" value={backdropFilter.brightness ?? 100} min={0} max={200} step={5} onChange={(v) => updateBackdropFilter('brightness', v !== 100 ? v : undefined)} />
        <FilterControl label="Contraste" value={backdropFilter.contrast ?? 100} min={0} max={200} step={5} onChange={(v) => updateBackdropFilter('contrast', v !== 100 ? v : undefined)} />
        <FilterControl label="Escala de Cinza" value={backdropFilter.grayscale ?? 0} min={0} max={100} step={5} onChange={(v) => updateBackdropFilter('grayscale', v)} />
      </AccordionItem>

      {/* ─── Filtros ─── */}
      <AccordionItem title="Filtros">
        <FilterControl label="Blur" value={filter.blur ?? 0} min={0} max={100} step={1} onChange={(v) => updateFilter('blur', v)} />
        <FilterControl label="Brilho" value={filter.brightness ?? 100} min={0} max={200} step={5} onChange={(v) => updateFilter('brightness', v !== 100 ? v : undefined)} />
        <FilterControl label="Contraste" value={filter.contrast ?? 100} min={0} max={200} step={5} onChange={(v) => updateFilter('contrast', v !== 100 ? v : undefined)} />
        <FilterControl label="Escala de Cinza" value={filter.grayscale ?? 0} min={0} max={100} step={5} onChange={(v) => updateFilter('grayscale', v)} />
      </AccordionItem>

      {/* ─── Transformar ─── */}
      <AccordionItem title="Transformar">
        <Slider label="Escala" value={scale} onValueChange={(v: number) => updateElement(element.id, { scale: v })} min={0.1} max={3} step={0.1} />
        <Slider label="Distorcer X" value={skewX} onValueChange={(v: number) => updateElement(element.id, { skewX: v })} min={-45} max={45} step={1} />
        <Slider label="Distorcer Y" value={skewY} onValueChange={(v: number) => updateElement(element.id, { skewY: v })} min={-45} max={45} step={1} />
      </AccordionItem>

      {/* ─── Mesclagem ─── */}
      <AccordionItem title="Mesclagem">
        <div>
          <Label className="text-xs">Modo de Mesclagem</Label>
          <Select value={blendMode} onValueChange={(v: string | null) => v && updateElement(element.id, { blendMode: v as BlendMode })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {BLEND_MODES.map((mode) => (
                <SelectItem key={mode.value} value={mode.value}>{mode.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </AccordionItem>

      {/* ─── Geral ─── */}
      <AccordionItem title="Geral">
        <div>
          <Label className="text-xs">Z-Index</Label>
          <Input type="number" value={element.zIndex} onChange={(e) => updateElement(element.id, { zIndex: Number(e.target.value) })} />
        </div>
        <div className="flex gap-2 pt-1">
          <Button variant="outline" size="sm" className="flex-1 text-xs h-7" onClick={() => updateElement(element.id, { visible: !visible })}>
            {visible ? <Eye className="size-3.5 mr-1" /> : <EyeOff className="size-3.5 mr-1" />}
            {visible ? 'Visível' : 'Oculto'}
          </Button>
          <Button variant="outline" size="sm" className="flex-1 text-xs h-7" onClick={() => updateElement(element.id, { locked: !locked })}>
            {locked ? <Lock className="size-3.5 mr-1" /> : <Unlock className="size-3.5 mr-1" />}
            {locked ? 'Bloqueado' : 'Liberado'}
          </Button>
        </div>
      </AccordionItem>

      {/* ─── CSS Customizado ─── */}
      <AccordionItem title="CSS Customizado">
        <div>
          <Label className="text-xs">Propriedades CSS (uma por linha)</Label>
          <Textarea
            value={customCSS}
            onChange={(e) => updateElement(element.id, { customCSS: e.target.value })}
            rows={3}
            placeholder="border-radius: 50px;"
            className="font-mono text-xs"
          />
          <p className="text-[10px] text-muted-foreground mt-1">
            Para propriedades sem controle visual acima.
          </p>
        </div>
      </AccordionItem>

      {/* ─── Ações ─── */}
      <AccordionItem title="Ações">
        <Button variant="destructive" size="sm" className="w-full text-xs" onClick={() => removeElement(element.id)}>
          Remover Elemento
        </Button>
      </AccordionItem>
    </div>
  )
}
