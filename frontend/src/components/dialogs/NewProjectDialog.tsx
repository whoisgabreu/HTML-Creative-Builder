import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/useEditorStore'
import { CANVAS_PRESETS } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from '@/lib/toast'
import { LayoutTemplate, Square } from 'lucide-react'
import { API } from '@/lib/api'

interface NewProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type Tab = 'blank' | 'templates'

export function NewProjectDialog({ open, onOpenChange }: NewProjectDialogProps) {
  const navigate = useNavigate()
  const { templates, loadTemplates, createProject, applyTemplate } = useEditorStore()
  const [tab, setTab] = useState<Tab>('blank')
  const [size, setSize] = useState<string>('1080x1080')
  const [customW, setCustomW] = useState(1080)
  const [customH, setCustomH] = useState(1080)
  const [creating, setCreating] = useState(false)
  const [loadingTemplates, setLoadingTemplates] = useState(false)

  useEffect(() => {
    if (open && tab === 'templates' && templates.length === 0) {
      setLoadingTemplates(true)
      loadTemplates()
        .catch(() => toast.error('Não foi possível carregar os templates.'))
        .finally(() => setLoadingTemplates(false))
    }
  }, [open, tab, templates.length, loadTemplates])

  const reset = () => {
    setTab('blank')
    setSize('1080x1080')
    setCustomW(1080)
    setCustomH(1080)
    setCreating(false)
  }

  const handleCreateBlank = async () => {
    setCreating(true)
    try {
      const preset = CANVAS_PRESETS.find((p) => p.value === size)
      const canvas =
        preset && preset.value !== 'custom'
          ? { width: preset.width, height: preset.height }
          : { width: customW, height: customH }
      const id = await createProject(canvas)
      onOpenChange(false)
      reset()
      navigate(`/editor/${id}`)
    } catch {
      toast.error('Não foi possível criar o projeto.')
    } finally {
      setCreating(false)
    }
  }

  const handleUseTemplate = async (templateId: string) => {
    const template = templates.find((t) => t.id === templateId)
    if (!template) return
    setCreating(true)
    try {
      const id = await applyTemplate(template)
      onOpenChange(false)
      reset()
      navigate(`/editor/${id}`)
    } catch {
      toast.error('Não foi possível aplicar o template.')
    } finally {
      setCreating(false)
    }
  }

  const handleSetCustom = (w: number, h: number) => {
    const cw = Math.max(16, Math.min(w || 16, 8192))
    const ch = Math.max(16, Math.min(h || 16, 8192))
    setCustomW(cw)
    setCustomH(ch)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset() }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-base">Novo Projeto</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2">
          <Button
            variant={tab === 'blank' ? 'default' : 'outline'}
            size="sm"
            className="gap-2"
            onClick={() => setTab('blank')}
          >
            <Square className="size-4" /> Canvas em branco
          </Button>
          <Button
            variant={tab === 'templates' ? 'default' : 'outline'}
            size="sm"
            className="gap-2"
            onClick={() => setTab('templates')}
          >
            <LayoutTemplate className="size-4" /> Templates
          </Button>
        </div>

        {tab === 'blank' ? (
          <div className="space-y-4">
            <div>
              <Label className="text-xs">Tamanho do canvas</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                {CANVAS_PRESETS.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setSize(p.value)}
                    className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                      size === p.value
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'border-border hover:border-muted-foreground/50'
                    }`}
                  >
                    <span className="font-medium block">{p.label}</span>
                    <span className="text-muted-foreground">{p.width}×{p.height}px</span>
                  </button>
                ))}
              </div>
            </div>

            {size === 'custom' && (
              <div className="flex items-end gap-2">
                <div>
                  <Label className="text-xs">Largura (px)</Label>
                  <Input
                    type="number"
                    min={16}
                    max={8192}
                    className="mt-1 w-28 h-9"
                    value={customW}
                    onChange={(e) => handleSetCustom(Number(e.target.value), customH)}
                  />
                </div>
                <span className="text-xs text-muted-foreground pb-2">×</span>
                <div>
                  <Label className="text-xs">Altura (px)</Label>
                  <Input
                    type="number"
                    min={16}
                    max={8192}
                    className="mt-1 w-28 h-9"
                    value={customH}
                    onChange={(e) => handleSetCustom(customW, Number(e.target.value))}
                  />
                </div>
              </div>
            )}

            <Button className="w-full" onClick={handleCreateBlank} disabled={creating}>
              {creating ? 'Criando...' : 'Criar projeto'}
            </Button>
          </div>
        ) : (
          <div className="min-h-64">
            {loadingTemplates ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-lg bg-muted animate-pulse" />
                ))}
              </div>
            ) : templates.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-sm text-muted-foreground mb-2">Nenhum template disponível ainda.</p>
                <p className="text-xs text-muted-foreground">
                  Crie um projeto e salve como template pelo editor.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    disabled={creating}
                    onClick={() => handleUseTemplate(t.id)}
                    className="group rounded-lg border border-border hover:border-primary/60 hover:shadow-md transition-all overflow-hidden text-left"
                  >
                    {t.thumbnail ? (
                      <img
                        src={`${API}${t.thumbnail}`}
                        alt={t.name}
                        className="w-full aspect-square object-cover"
                      />
                    ) : (
                      <div className="w-full aspect-square bg-muted flex items-center justify-center text-muted-foreground">
                        <LayoutTemplate className="size-6" />
                      </div>
                    )}
                    <div className="px-3 py-2">
                      <p className="text-xs font-medium truncate">{t.name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {t.projectData.canvas.width}×{t.projectData.canvas.height}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}