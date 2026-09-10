import { useRef, useState } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { apiUpload } from '@/lib/api'
import { toast } from '@/lib/toast'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { AdvancedProperties } from './AdvancedProperties'
import { CodePanel } from './CodePanel'
import { ColorPicker } from '@/components/ui/color-picker'
import { isGradient, gradientFirstColor } from '@/lib/gradientUtils'
import { GradientEditor } from '@/components/ui/GradientEditor'
import { verticesToPathData, removeVertex, toggleVertexType, insertVertex } from '@/lib/pathUtils'
import { getElementTypeLabel } from '@/lib/elementLabels'
import type {
  TextElement,
  ImageElement,
  ShapeElement,
  ContainerElement,
  PastaElement,
  ButtonElement,
  GroupElement,
  PathElement,
  IconElement,
  Element,
  Vertex,
} from '@/types'
import { getIconPaths, ICON_NAMES } from '@/lib/iconData'
import { TEXT_PRESETS, BUTTON_PRESETS } from '@/data/presets'
import { SegmentedControl } from '@/components/ui/segmented'
import { PanelSection } from '@/components/ui/accordion'
import { FieldGrid, NumberField } from '@/components/ui/field'
import {
  Eye, EyeOff, Lock, Unlock, MousePointerClick,
  Type as TypeIcon, Image as ImageIcon, Square, Box, FolderOpen,
  Group as GroupIcon, PenTool, Shapes,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const TYPE_ICONS: Record<string, LucideIcon> = {
  text: TypeIcon,
  image: ImageIcon,
  shape: Square,
  container: Box,
  pasta: FolderOpen,
  button: MousePointerClick,
  group: GroupIcon,
  path: PenTool,
  icon: Shapes,
}

const CONTENT_TITLES: Record<string, string> = {
  text: 'Texto',
  image: 'Imagem',
  shape: 'Forma',
  container: 'Container',
  pasta: 'Pasta',
  button: 'Botão',
  group: 'Grupo',
  path: 'Caminho',
  icon: 'Ícone',
}

function VisualIcon({ element }: { element: IconElement }) {
  const { updateElement } = useEditorStore()
  const [search, setSearch] = useState('')
  const filtered = search
    ? ICON_NAMES.filter(n => n.toLowerCase().includes(search.toLowerCase()))
    : ICON_NAMES

  return (
    <div className="space-y-2">
      <div>
        <Label className="text-xs">Ícone</Label>
        <div className="relative">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ícone..."
            className="text-xs h-7 mb-1"
          />
          <div className="grid grid-cols-6 gap-1 max-h-32 overflow-y-auto border rounded p-1">
            {filtered.map((name) => {
              const data = getIconPaths(name)
              if (!data) return null
              const selected = element.iconName === name
              return (
                <button
                  key={name}
                  type="button"
                  title={name}
                  className={`flex items-center justify-center p-1 rounded cursor-pointer hover:bg-muted ${
                    selected ? 'bg-primary/20 ring-1 ring-primary' : ''
                  }`}
                  onClick={() => updateElement(element.id, { iconName: name })}
                >
                  <svg viewBox={data.viewBox} className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {data.paths.map((d, i) => <path key={i} d={d} />)}
                  </svg>
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <div>
        <Label className="text-xs">Tamanho</Label>
        <Input
          type="number"
          value={element.size}
          min={8}
          max={200}
          className="text-xs h-7"
          onChange={(e) => updateElement(element.id, { size: Number(e.target.value) })}
        />
      </div>
      <div>
        <Label className="text-xs">Cor</Label>
        <ColorPicker value={element.color} onChange={(v) => updateElement(element.id, { color: v })} />
      </div>
      <div>
        <Label className="text-xs">Espessura do Traço</Label>
        <Input
          type="number"
          value={element.strokeWidth}
          min={0.5}
          max={8}
          step={0.5}
          className="text-xs h-7"
          onChange={(e) => updateElement(element.id, { strokeWidth: Number(e.target.value) })}
        />
      </div>
    </div>
  )
}

function VisualPath({ element }: { element: PathElement }) {
  const { updateElement } = useEditorStore()
  const [selectedVertex, setSelectedVertex] = useState<number | null>(null)
  const vs = element.vertices ?? []

  return (
    <div className="space-y-2">
      <div>
        <Label className="text-xs">Preenchimento</Label>
        <ColorPicker value={element.fillColor} onChange={(v) => updateElement(element.id, { fillColor: v })} />
      </div>
      <div>
        <Label className="text-xs">Contorno</Label>
        <div className="flex gap-2">
          <ColorPicker value={element.strokeColor} onChange={(v) => updateElement(element.id, { strokeColor: v })} />
          <Input type="number" value={element.strokeWidth} className="w-16 text-xs" min={0} onChange={(e) => updateElement(element.id, { strokeWidth: Number(e.target.value) })} />
        </div>
      </div>
      <div className="pt-2 border-t">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Vértices ({vs.length})</Label>
          <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={() => {
            const vs = element.vertices
            let maxLenSq = -1, bestCx = 0, bestCy = 0
            for (let i = 0; i < vs.length; i++) {
              const next = (i + 1) % vs.length
              const dx = vs[next].x - vs[i].x
              const dy = vs[next].y - vs[i].y
              const lenSq = dx * dx + dy * dy
              if (lenSq > maxLenSq) {
                maxLenSq = lenSq
                bestCx = (vs[i].x + vs[next].x) / 2
                bestCy = (vs[i].y + vs[next].y) / 2
              }
            }
            const result = insertVertex(element.vertices, bestCx, bestCy)
            if (!result) return
            updateElement(element.id, { vertices: result.vertices, pathData: verticesToPathData(result.vertices), _newVertexIdx: result.index })
            setTimeout(() => {
              const el = useEditorStore.getState().getElement(element.id)
              if (el?.type === 'path') {
                useEditorStore.getState().updateElement(element.id, { _newVertexIdx: undefined })
              }
            }, 2000)
          }}>
            + Adicionar
          </Button>
        </div>
        <div className="max-h-40 overflow-y-auto space-y-1 mt-1">
          {vs.map((v, i) => (
            <div
              key={i}
              className={`flex items-center gap-1 text-xs p-1 rounded cursor-pointer ${selectedVertex === i ? 'bg-primary/20' : 'hover:bg-muted'}`}
              onClick={() => setSelectedVertex(selectedVertex === i ? null : i)}
            >
              <span className="text-muted-foreground w-4">#{i + 1}</span>
              <input
                type="number"
                value={Math.round(v.x)}
                className="w-14 h-6 text-xs bg-background border rounded px-1"
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const newVs = [...vs]
                  newVs[i] = { ...newVs[i], x: Number(e.target.value) }
                  updateElement(element.id, { vertices: newVs, pathData: verticesToPathData(newVs) })
                }}
              />
              <input
                type="number"
                value={Math.round(v.y)}
                className="w-14 h-6 text-xs bg-background border rounded px-1"
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const newVs = [...vs]
                  newVs[i] = { ...newVs[i], y: Number(e.target.value) }
                  updateElement(element.id, { vertices: newVs, pathData: verticesToPathData(newVs) })
                }}
              />
              <select
                value={v.type}
                className="h-6 text-xs bg-background border rounded px-1"
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const newVs = toggleVertexType(vs, i)
                  updateElement(element.id, { vertices: newVs, pathData: verticesToPathData(newVs) })
                }}
              >
                <option value="straight">Reta</option>
                <option value="mirrored">Curva</option>
                <option value="asymmetric">Assim.</option>
              </select>
              <button
                className="text-destructive hover:bg-destructive/10 rounded p-0.5"
                onClick={(e) => {
                  e.stopPropagation()
                  const newVs = removeVertex(vs, i)
                  updateElement(element.id, { vertices: newVs, pathData: verticesToPathData(newVs) })
                  setSelectedVertex(null)
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function VisualText({ element }: { element: TextElement }) {
  const { updateElement, applyTextPreset } = useEditorStore()
  return (
    <div className="space-y-2">
      <div>
        <Label className="text-xs mb-1 block">Presets de Texto</Label>
        <div className="grid grid-cols-2 gap-1">
          {TEXT_PRESETS.map((preset) => (
            <Button key={preset.id} variant="outline" size="sm" className="text-[10px] h-6 px-1" onClick={() => applyTextPreset(element.id, preset)}>
              {preset.name}
            </Button>
          ))}
        </div>
      </div>
      <div>
        <Label className="text-xs">Conteúdo</Label>
        <Textarea
          value={element.content}
          onChange={(e) => updateElement(element.id, { content: e.target.value })}
          rows={2}
        />
      </div>
      <div className="flex items-center justify-between">
        <Label className="text-xs">Quebra de linha automática</Label>
        <Switch checked={element.wrap !== 'none'} onCheckedChange={(v) => updateElement(element.id, { wrap: v ? 'word' : 'none' })} />
      </div>
    </div>
  )
}

function convertGoogleDriveUrl(url: string): string {
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /\/open\?id=([a-zA-Z0-9_-]+)/,
    /\/uc\?id=([a-zA-Z0-9_-]+)/,
    /\/uc\?export=download&id=([a-zA-Z0-9_-]+)/,
  ]
  for (const p of patterns) {
    const m = url.match(p)
    if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1920`
  }
  return url
}

function VisualImage({ element }: { element: ImageElement }) {
  const { updateElement } = useEditorStore()
  const [selectedVertex, setSelectedVertex] = useState<number | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const vs = element.vertices ?? []

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const data = await apiUpload('/api/upload/asset', formData)
      handleUrlChange(data.url)
    } catch {
      toast.error('Erro ao enviar a imagem local.')
    } finally {
      setUploading(false)
    }
  }

  const handleUrlChange = (raw: string) => {
    const converted = convertGoogleDriveUrl(raw)
    updateElement(element.id, { src: converted })
    if (!converted) return
    const img = new Image()
    img.onload = () => {
      updateElement(element.id, { width: img.naturalWidth, height: img.naturalHeight })
    }
    img.src = converted
  }

  return (
    <div className="space-y-2">
      <div>
        <Label className="text-xs">Imagem</Label>
        <div className="flex gap-2 mt-1">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
          />
          <Button
            size="sm"
            variant="outline"
            className="flex-1 text-xs"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? 'Enviando...' : 'Enviar imagem local'}
          </Button>
        </div>
      </div>
      <div>
        <Label className="text-xs">URL da Imagem</Label>
        <Input
          value={element.src}
          onChange={(e) => updateElement(element.id, { src: e.target.value })}
          onBlur={(e) => handleUrlChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleUrlChange((e.target as HTMLInputElement).value) }}
        />
      </div>
      <div className="pt-2 border-t">
        <div className="flex items-center justify-between mb-1">
          <Label className="text-xs">Clip Path ({vs.length} vértices)</Label>
          <Switch
            checked={vs.length >= 3}
            onCheckedChange={(v) => {
              if (v && vs.length < 3) {
                const w = element.width
                const h = element.height
                const margin = 10
                const newVs: Vertex[] = [
                  { x: margin, y: margin, type: 'straight' as const },
                  { x: w - margin, y: margin, type: 'straight' as const },
                  { x: w - margin, y: h - margin, type: 'straight' as const },
                  { x: margin, y: h - margin, type: 'straight' as const },
                ]
                updateElement(element.id, { vertices: newVs, pathData: verticesToPathData(newVs) })
              } else if (!v) {
                updateElement(element.id, { vertices: [], pathData: '' })
              }
            }}
          />
        </div>
        {vs.length >= 3 && (
          <>
            <div className="flex gap-1 mb-1">
              <Button variant="outline" size="sm" className="h-6 text-xs px-2" onClick={() => {
                let maxLenSq = -1, bestCx = 0, bestCy = 0
                for (let i = 0; i < vs.length; i++) {
                  const next = (i + 1) % vs.length
                  const dx = vs[next].x - vs[i].x
                  const dy = vs[next].y - vs[i].y
                  const lenSq = dx * dx + dy * dy
                  if (lenSq > maxLenSq) {
                    maxLenSq = lenSq
                    bestCx = (vs[i].x + vs[next].x) / 2
                    bestCy = (vs[i].y + vs[next].y) / 2
                  }
                }
                const result = insertVertex(vs, bestCx, bestCy)
                if (!result) return
                updateElement(element.id, { vertices: result.vertices, pathData: verticesToPathData(result.vertices) })
              }}>
                + Vértice
              </Button>
            </div>
            <div className="max-h-40 overflow-y-auto space-y-1">
              {vs.map((v, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-1 text-xs p-1 rounded cursor-pointer ${selectedVertex === i ? 'bg-primary/20' : 'hover:bg-muted'}`}
                  onClick={() => setSelectedVertex(selectedVertex === i ? null : i)}
                >
                  <span className="text-muted-foreground w-4">#{i + 1}</span>
                  <input
                    type="number"
                    value={Math.round(v.x)}
                    className="w-14 h-6 text-xs bg-background border rounded px-1"
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const newVs = [...vs]
                      newVs[i] = { ...newVs[i], x: Number(e.target.value) }
                      updateElement(element.id, { vertices: newVs, pathData: verticesToPathData(newVs) })
                    }}
                  />
                  <input
                    type="number"
                    value={Math.round(v.y)}
                    className="w-14 h-6 text-xs bg-background border rounded px-1"
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const newVs = [...vs]
                      newVs[i] = { ...newVs[i], y: Number(e.target.value) }
                      updateElement(element.id, { vertices: newVs, pathData: verticesToPathData(newVs) })
                    }}
                  />
                  <select
                    value={v.type}
                    className="h-6 text-xs bg-background border rounded px-1"
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const newVs = toggleVertexType(vs, i)
                      updateElement(element.id, { vertices: newVs, pathData: verticesToPathData(newVs) })
                    }}
                  >
                    <option value="straight">Reta</option>
                    <option value="mirrored">Curva</option>
                    <option value="asymmetric">Assim.</option>
                  </select>
                  <button
                    className="text-destructive hover:bg-destructive/10 rounded p-0.5"
                    onClick={(e) => {
                      e.stopPropagation()
                      const newVs = removeVertex(vs, i)
                      updateElement(element.id, { vertices: newVs, pathData: verticesToPathData(newVs) })
                      setSelectedVertex(null)
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function VisualShape({ element }: { element: ShapeElement }) {
  const { updateElement } = useEditorStore()
  const bg = element.backgroundColor || '#000000'
  const isGrad = isGradient(bg)
  return (
    <div className="space-y-2">
      <div>
        <Label className="text-xs">Tipo</Label>
        <Select
          value={element.shapeType}
          onValueChange={(v: string | null) => v && updateElement(element.id, { shapeType: v as ShapeElement['shapeType'] })}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="rect">Retângulo</SelectItem>
            <SelectItem value="circle">Círculo</SelectItem>
            <SelectItem value="triangle">Triângulo</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label className="text-xs">Preenchimento</Label>
        <SegmentedControl
          size="xs"
          items={[{ value: 'solid', label: 'Sólida' }, { value: 'gradient', label: 'Gradiente' }]}
          value={isGrad ? 'gradient' : 'solid'}
          onChange={(v) => updateElement(element.id, {
            backgroundColor: v === 'gradient' ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : gradientFirstColor(bg),
          })}
        />
      </div>
      {isGrad ? (
        <GradientEditor value={bg} onChange={(v) => updateElement(element.id, { backgroundColor: v })} />
      ) : (
        <div>
          <Label className="text-xs">Cor de Fundo</Label>
          <ColorPicker value={bg} onChange={(v) => updateElement(element.id, { backgroundColor: v })} />
        </div>
      )}

      <div className="pt-2 border-t">
        <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => { const { convertToPath } = useEditorStore.getState(); convertToPath(element.id) }}>
          Converter em Path
        </Button>
      </div>
    </div>
  )
}

function VisualContainer({ element }: { element: ContainerElement }) {
  const { updateElement, removeFromContainer, getElement } = useEditorStore()
  const bg = element.backgroundColor || '#000000'
  const isGrad = isGradient(bg)
  return (
    <div className="space-y-2">
<div>
        <Label className="text-xs">Preenchimento</Label>
        <SegmentedControl
          size="xs"
          items={[{ value: 'solid', label: 'Sólida' }, { value: 'gradient', label: 'Gradiente' }]}
          value={isGrad ? 'gradient' : 'solid'}
          onChange={(v) => updateElement(element.id, {
            backgroundColor: v === 'gradient' ? 'linear-gradient(135deg, #94a3b8, #64748b)' : '#94a3b8',
          })}
        />
      </div>
      {isGrad ? (
        <GradientEditor value={bg} onChange={(v) => updateElement(element.id, { backgroundColor: v })} />
      ) : (
        <div>
          <Label className="text-xs">Cor de Fundo</Label>
          <ColorPicker value={bg} onChange={(v) => updateElement(element.id, { backgroundColor: v })} />
        </div>
      )}
      <div className="flex items-center gap-2">
        <Switch checked={element.overflowHidden} onCheckedChange={(v) => updateElement(element.id, { overflowHidden: v })} />
        <Label className="text-xs">Overflow oculto</Label>
      </div>
      {element.children?.length > 0 && (
        <div className="text-xs text-muted-foreground space-y-1">
          <p className="font-medium text-foreground">Filhos ({element.children.length})</p>
          {element.children.map((childId) => {
            const child = getElement(childId)
            return (
              <div key={childId} className="flex items-center gap-2 pl-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
                <span>{child ? child.type : 'desconhecido'}</span>
              </div>
            )
          })}
        </div>
      )}
      {element.children?.length > 0 && (
        <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => removeFromContainer(element.id, element.children[element.children.length - 1])}>
          Remover último do Container
        </Button>
      )}
      <div className="pt-2 border-t">
        <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => { const { convertToPath } = useEditorStore.getState(); convertToPath(element.id) }}>
          Converter em Path
        </Button>
      </div>
    </div>
  )
}

function VisualPasta({ element }: { element: PastaElement }) {
  const { updateElement, getElement } = useEditorStore()
  const bg = element.backgroundColor || 'rgba(200, 200, 200, 0.15)'
  const isGrad = isGradient(bg)
  return (
    <div className="space-y-2">
<div>
        <Label className="text-xs">Preenchimento</Label>
        <SegmentedControl
          size="xs"
          items={[{ value: 'solid', label: 'Sólida' }, { value: 'gradient', label: 'Gradiente' }]}
          value={isGrad ? 'gradient' : 'solid'}
          onChange={(v) => updateElement(element.id, {
            backgroundColor: v === 'gradient' ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : gradientFirstColor(bg),
          })}
        />
      </div>
      {isGrad ? (
        <GradientEditor value={bg} onChange={(v) => updateElement(element.id, { backgroundColor: v })} />
      ) : (
        <div>
          <Label className="text-xs">Cor de Fundo</Label>
          <ColorPicker value={bg} onChange={(v) => updateElement(element.id, { backgroundColor: v })} />
        </div>
      )}
      <div className="flex items-center gap-2">
        <Switch checked={element.overflowHidden} onCheckedChange={(v) => updateElement(element.id, { overflowHidden: v })} />
        <Label className="text-xs">Overflow oculto</Label>
      </div>
      {element.children?.length > 0 && (
        <div className="text-xs text-muted-foreground space-y-1">
          <p className="font-medium text-foreground">Filhos ({element.children.length})</p>
          {element.children.map((childId) => {
            const child = getElement(childId)
            return (
              <div key={childId} className="flex items-center gap-2 pl-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
                <span>{child ? child.type : 'desconhecido'}</span>
              </div>
            )
          })}
        </div>
      )}
      <div className="pt-2 border-t">
        <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => { const { convertToPath } = useEditorStore.getState(); convertToPath(element.id) }}>
          Converter em Path
        </Button>
      </div>
    </div>
  )
}

function VisualButton({ element }: { element: ButtonElement }) {
  const { updateElement, applyButtonPreset } = useEditorStore()
  const bg = element.backgroundColor || '#000000'
  const isGrad = isGradient(bg)
  return (
    <div className="space-y-2">
      <div>
        <Label className="text-xs mb-1 block">Presets de Botão</Label>
        <div className="grid grid-cols-2 gap-1">
          {BUTTON_PRESETS.map((preset) => (
            <Button key={preset.id} variant="outline" size="sm" className="text-[10px] h-6 px-1" onClick={() => applyButtonPreset(element.id, preset)}>
              {preset.name}
            </Button>
          ))}
        </div>
      </div>
      <div>
        <Label className="text-xs">Texto</Label>
        <Input value={element.content} onChange={(e) => updateElement(element.id, { content: e.target.value })} />
      </div>
      <div>
        <Label className="text-xs">Preenchimento</Label>
        <SegmentedControl
          size="xs"
          items={[{ value: 'solid', label: 'Sólida' }, { value: 'gradient', label: 'Gradiente' }]}
          value={isGrad ? 'gradient' : 'solid'}
          onChange={(v) => updateElement(element.id, {
            backgroundColor: v === 'gradient' ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : gradientFirstColor(bg),
          })}
        />
      </div>
      {isGrad ? (
        <GradientEditor value={bg} onChange={(v) => updateElement(element.id, { backgroundColor: v })} />
      ) : (
        <div>
          <Label className="text-xs">Cor de Fundo</Label>
          <ColorPicker value={bg} onChange={(v) => updateElement(element.id, { backgroundColor: v })} />
        </div>
      )}
    </div>
  )
}

function VisualGroup({ element }: { element: GroupElement }) {
  const { ungroupElements } = useEditorStore()
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Grupo com {element.children.length} elemento{element.children.length !== 1 ? 's' : ''}
      </p>
      <div className="text-xs text-muted-foreground space-y-1">
        {element.children.map((childId) => {
          const child = useEditorStore.getState().getElement(childId)
          return (
            <div key={childId} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
              <span>{child ? child.type : 'desconhecido'}</span>
            </div>
          )
        })}
      </div>
      <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => ungroupElements(element.id)}>
        Desagrupar
      </Button>
    </div>
  )
}

type Tab = 'visual' | 'codigo'

export function PropertiesPanel() {
  const selectedElement = useEditorStore((s) => s.getSelectedElement())
  const updateElement = useEditorStore((s) => s.updateElement)
  const moveElement = useEditorStore((s) => s.moveElement)
  const resizeElement = useEditorStore((s) => s.resizeElement)
  const project = useEditorStore((s) => s.project)
  const [tab, setTab] = useState<Tab>('visual')

  if (!selectedElement) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
        <span className="grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground">
          <MousePointerClick className="size-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-foreground">Nenhum elemento selecionado</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Clique em um elemento no canvas para editar suas propriedades.
          </p>
        </div>
      </div>
    )
  }

  const isGroup = selectedElement.type === 'group'
  const typeLabel = getElementTypeLabel(selectedElement.type)
  const TypeIcon = TYPE_ICONS[selectedElement.type] ?? MousePointerClick
  const contentTitle = CONTENT_TITLES[selectedElement.type] ?? 'Conteúdo'

  const handleToggleVisible = () =>
    updateElement(selectedElement.id, { visible: !selectedElement.visible })
  const handleToggleLocked = () =>
    updateElement(selectedElement.id, { locked: !selectedElement.locked })

  return (
    <div className="flex flex-col">
      {/* Barra contextual */}
      <div className="flex items-center gap-2.5 border-b border-border/60 bg-muted/20 px-3 py-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-background text-foreground ring-1 ring-border/60">
          <TypeIcon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-foreground">{typeLabel}</p>
          <p className="truncate text-[10px] text-muted-foreground">{selectedElement.name || 'Sem nome'}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleToggleVisible}
            title={selectedElement.visible ? 'Ocultar' : 'Mostrar'}
            aria-label={selectedElement.visible ? 'Ocultar elemento' : 'Mostrar elemento'}
            className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            {selectedElement.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleToggleLocked}
            title={selectedElement.locked ? 'Liberar' : 'Bloquear'}
            aria-label={selectedElement.locked ? 'Liberar elemento' : 'Bloquear elemento'}
            className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            {selectedElement.locked ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          </button>
        </div>
      </div>

      {/* Abas */}
      <div className="border-b border-border/60 px-3 py-2">
        <SegmentedControl
          size="xs"
          items={[
            { value: 'visual', label: 'Visual' },
            ...(!isGroup ? [{ value: 'codigo', label: 'Código' }] : []),
          ]}
          value={tab}
          onChange={(v) => setTab(v as Tab)}
        />
      </div>

      {tab === 'visual' ? (
        <div className="pb-2">
          <PanelSection title={contentTitle}>
            {selectedElement.type === 'text' && <VisualText element={selectedElement as TextElement} />}
            {selectedElement.type === 'image' && <VisualImage element={selectedElement as ImageElement} />}
            {selectedElement.type === 'shape' && <VisualShape element={selectedElement as ShapeElement} />}
            {selectedElement.type === 'container' && <VisualContainer element={selectedElement as ContainerElement} />}
            {selectedElement.type === 'pasta' && <VisualPasta element={selectedElement as PastaElement} />}
            {selectedElement.type === 'button' && <VisualButton element={selectedElement as ButtonElement} />}
            {selectedElement.type === 'group' && <VisualGroup element={selectedElement as GroupElement} />}
            {selectedElement.type === 'path' && <VisualPath element={selectedElement as PathElement} />}
            {selectedElement.type === 'icon' && <VisualIcon element={selectedElement as IconElement} />}
            {!isGroup && (
              <div className="pt-1">
                <Label className="text-[11px] font-medium text-muted-foreground">Descrição</Label>
                <Textarea
                  value={selectedElement.description ?? ''}
                  onChange={(e) => updateElement(selectedElement.id, { description: e.target.value })}
                  rows={2}
                  placeholder="Opcional"
                />
              </div>
            )}
          </PanelSection>

          {!isGroup && (
            <>
              <PanelSection title="Posição">
                <FieldGrid>
                  <NumberField label="X" value={selectedElement.x} onChange={(v) => moveElement(selectedElement.id, v, selectedElement.y)} />
                  <NumberField label="Y" value={selectedElement.y} onChange={(v) => moveElement(selectedElement.id, selectedElement.x, v)} />
                </FieldGrid>
                <FieldGrid>
                  <NumberField label="Largura" value={selectedElement.width} onChange={(v) => resizeElement(selectedElement.id, v, selectedElement.height)} />
                  <NumberField label="Altura" value={selectedElement.height} onChange={(v) => resizeElement(selectedElement.id, selectedElement.width, v)} />
                </FieldGrid>
                <FieldGrid>
                  <NumberField label="Rotação" value={selectedElement.rotation} onChange={(v) => updateElement(selectedElement.id, { rotation: v })} />
                  <NumberField label="Opacidade" value={selectedElement.opacity} min={0} max={1} step={0.05} onChange={(v) => updateElement(selectedElement.id, { opacity: v })} />
                </FieldGrid>
              </PanelSection>

              <PanelSection title="Moldura">
                {selectedElement.clipSourceId ? (
                  <div className="space-y-2">
                    <p className="text-[11px] text-muted-foreground">
                      Clip ativo de:{' '}
                      <span className="font-medium text-foreground">
                        {project.elements.find((el) => el.id === selectedElement.clipSourceId)?.name || 'desconhecido'}
                      </span>
                    </p>
                    <Button variant="outline" size="sm" className="w-full text-xs h-7" onClick={() => useEditorStore.getState().removeClip(selectedElement.id)}>
                      Remover moldura
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <select
                      className="w-full h-8 rounded-md border border-input bg-transparent px-2 text-xs"
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          useEditorStore.getState().applyClipSource(selectedElement.id, e.target.value)
                        }
                      }}
                    >
                      <option value="">Usar como moldura...</option>
                      {project.elements
                        .filter((el) => el.id !== selectedElement.id)
                        .map((el) => (
                          <option key={el.id} value={el.id}>
                            {el.name || el.type} (z{el.zIndex})
                          </option>
                        ))}
                    </select>
                    <Button variant="outline" size="sm" className="w-full text-xs h-7" onClick={() => useEditorStore.getState().createClipShape(selectedElement.id)}>
                      Criar forma para moldura
                    </Button>
                  </div>
                )}
              </PanelSection>
            </>
          )}

          <AdvancedProperties element={selectedElement as Element} />
        </div>
      ) : (
        <div className="px-3 py-3">
          <CodePanel element={selectedElement as Element} />
        </div>
      )}
    </div>
  )
}
