import { useRef, useState } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { API } from '@/lib/api'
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
import { shapeToPath, verticesToPathData, removeVertex, toggleVertexType, insertVertex } from '@/lib/pathUtils'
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
      const res = await fetch(`${API}/api/upload/asset`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error('Falha no upload')
      const data = await res.json()
      handleUrlChange(data.url)
    } catch {
      alert('Erro ao enviar a imagem local.')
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
  const { updateElement, getElement } = useEditorStore()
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
        <Label className="text-xs">Tipo de Preenchimento</Label>
        <div className="flex gap-1">
          <Button
            variant={!isGrad ? 'default' : 'outline'}
            size="sm"
            className="text-xs flex-1 h-7"
            onClick={() => updateElement(element.id, { backgroundColor: gradientFirstColor(bg) })}
          >
            Sólida
          </Button>
          <Button
            variant={isGrad ? 'default' : 'outline'}
            size="sm"
            className="text-xs flex-1 h-7"
            onClick={() => updateElement(element.id, { backgroundColor: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' })}
          >
            Gradiente
          </Button>
        </div>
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
        <Label className="text-xs">Tipo de Preenchimento</Label>
        <div className="flex gap-1">
          <Button
            variant={!isGrad ? 'default' : 'outline'}
            size="sm"
            className="text-xs flex-1 h-7"
            onClick={() => updateElement(element.id, { backgroundColor: gradientFirstColor(bg) })}
          >
            Sólida
          </Button>
          <Button
            variant={isGrad ? 'default' : 'outline'}
            size="sm"
            className="text-xs flex-1 h-7"
            onClick={() => updateElement(element.id, { backgroundColor: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' })}
          >
            Gradiente
          </Button>
        </div>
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
        <Label className="text-xs">Tipo de Preenchimento</Label>
        <div className="flex gap-1">
          <Button
            variant={!isGrad ? 'default' : 'outline'}
            size="sm"
            className="text-xs flex-1 h-7"
            onClick={() => updateElement(element.id, { backgroundColor: '#94a3b8' })}
          >
            Sólida
          </Button>
          <Button
            variant={isGrad ? 'default' : 'outline'}
            size="sm"
            className="text-xs flex-1 h-7"
            onClick={() => updateElement(element.id, { backgroundColor: 'linear-gradient(135deg, #94a3b8, #64748b)' })}
          >
            Gradiente
          </Button>
        </div>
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
        <Label className="text-xs">Tipo de Preenchimento</Label>
        <div className="flex gap-1">
          <Button
            variant={!isGrad ? 'default' : 'outline'}
            size="sm"
            className="text-xs flex-1 h-7"
            onClick={() => updateElement(element.id, { backgroundColor: gradientFirstColor(bg) })}
          >
            Sólida
          </Button>
          <Button
            variant={isGrad ? 'default' : 'outline'}
            size="sm"
            className="text-xs flex-1 h-7"
            onClick={() => updateElement(element.id, { backgroundColor: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' })}
          >
            Gradiente
          </Button>
        </div>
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
  const project = useEditorStore((s) => s.project)
  const [tab, setTab] = useState<Tab>('visual')
  const [open, setOpen] = useState(true)

  if (!selectedElement) {
    return (
      <div className="border-b">
        <div className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-foreground">
          Propriedades
        </div>
        <div className="px-3 pb-4">
          <p className="text-xs text-muted-foreground">
            Selecione um elemento para editar suas propriedades.
          </p>
        </div>
      </div>
    )
  }

  const isGroup = selectedElement.type === 'group'
  const typeLabel = {
    text: 'Texto',
    image: 'Imagem',
    shape: 'Forma',
    container: 'Container',
    pasta: 'Pasta',
    button: 'Botão',
    group: 'Grupo',
    icon: 'Ícone',
    path: 'Path',
  }[selectedElement.type]

  const tabs: { key: Tab; label: string }[] = isGroup
    ? [{ key: 'visual', label: 'Visual' }]
    : [
        { key: 'visual', label: 'Visual' },
        { key: 'codigo', label: 'Código' },
      ]

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
      >
        {typeLabel}
        <svg className={`h-4 w-4 transition-transform text-muted-foreground ${open ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <>
          <div className="flex gap-1 px-3 pb-2 border-b">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`px-2.5 py-1 text-xs rounded transition-colors ${
                  tab === t.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="px-3 pb-4 pt-2 space-y-4">
            {tab === 'visual' && (
              <>
                <div>
                  <Label className="text-xs">Descrição</Label>
                  <Textarea
                    value={selectedElement.description ?? ''}
                    onChange={(e) => updateElement(selectedElement.id, { description: e.target.value })}
                    rows={2}
                  />
                </div>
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
                  <>
                    <div className="border-t pt-3 space-y-2">
                      <p className="text-xs font-medium text-foreground">Moldura</p>
                      {selectedElement.clipSourceId ? (
                        <div className="space-y-1">
                          <p className="text-[10px] text-muted-foreground">
                            Clip ativo de: {project.elements.find((el) => el.id === selectedElement.clipSourceId)?.name || 'desconhecido'}
                          </p>
                          <Button variant="outline" size="sm" className="w-full text-xs h-7" onClick={() => useEditorStore.getState().removeClip(selectedElement.id)}>
                            Remover moldura
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <select
                            className="w-full h-7 rounded-md border border-input bg-transparent px-2 text-xs"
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
                    </div>
                    <div className="border-t pt-3" />
                    <AdvancedProperties element={selectedElement as Element} />
                  </>
                )}
              </>
            )}
            {tab === 'codigo' && !isGroup && (
              <CodePanel element={selectedElement as Element} />
            )}
          </div>
        </>
      )}
    </div>
  )
}
