import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import JSZip from 'jszip'
import { v4 as uuidv4 } from 'uuid'
import { Header } from './Header'
import { BottomBar } from './BottomBar'
import { FloatingModal } from '@/components/ui/FloatingModal'
import { LayersPanel } from '@/components/panels/LayersPanel'
import { PropertiesPanel } from '@/components/panels/PropertiesPanel'
import { FontUploader } from '@/components/panels/FontUploader'
import { ComponentLibrary } from '@/components/panels/ComponentLibrary'
import { CanvasSizeSelector } from '@/components/canvas/CanvasSizeSelector'
import { CanvasSettingsDialog } from '@/components/canvas/CanvasSettingsDialog'
import { FontStyleInjector } from '@/components/FontStyleInjector'
import { GoogleFontsLoader } from '@/components/GoogleFontsLoader'
import { CanvasStage } from '@/components/canvas/CanvasStage'
import { FrameBar } from '@/components/canvas/FrameBar'
import { LivePreview } from '@/components/panels/LivePreview'
import { useEditorStore } from '@/store/useEditorStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { TOOL_META } from '@/lib/tools'
import { normalizeCombo } from '@/lib/shortcutUtils'
import { generateHTML, projectForFrame } from '@/exporters/htmlExporter'
import { apiFetchBlob } from '@/lib/api'
import { toast } from '@/lib/toast'
import { GuideLayoutPanel } from '@/components/panels/GuideLayoutPanel'
import { Layers, SlidersHorizontal, Boxes, Type, Frame, Ruler } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

function LayerActionsBar({ elementId }: { elementId: string }) {
  const bringToFront = useEditorStore((s) => s.bringToFront)
  const sendToBack = useEditorStore((s) => s.sendToBack)
  const removeElement = useEditorStore((s) => s.removeElement)
  return (
    <div className="fixed z-50 flex items-center gap-1 px-2 py-1.5 bg-white/80 dark:bg-background/80 backdrop-blur-md border border-border rounded-lg shadow-lg"
      style={{ left: 20, bottom: 80 }}>
      <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => bringToFront(elementId)}>
        Frente
      </Button>
      <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => sendToBack(elementId)}>
        Fundo
      </Button>
      <Button variant="destructive" size="sm" className="text-xs h-7 px-2" onClick={() => removeElement(elementId)}>
        X
      </Button>
    </div>
  )
}

export function EditorLayout() {
  const { id } = useParams()
  const loadProject = useEditorStore((s) => s.loadProject)
  const saveProject = useEditorStore((s) => s.saveProject)
  const selectedElementId = useEditorStore((s) => s.selectedElementId)
  const project = useEditorStore((s) => s.project)
  const setProject = useEditorStore((s) => s.setProject)
  const saveAsTemplate = useEditorStore((s) => s.saveAsTemplate)
  const loadTemplates = useEditorStore((s) => s.loadTemplates)
  const isDirty = useEditorStore((s) => s.isDirty)
  const activeFrameId = useEditorStore((s) => s.activeFrameId)

  // Modal states
  const [layersOpen, setLayersOpen] = useState(false)
  const [propertiesOpen, setPropertiesOpen] = useState(false)
  const [componentsOpen, setComponentsOpen] = useState(false)
  const [fontsOpen, setFontsOpen] = useState(false)
  const [canvasOpen, setCanvasOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [guidesOpen, setGuidesOpen] = useState(false)

  // Export dialog states
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)
  const [previewFullscreen, setPreviewFullscreen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [previewHtml, setPreviewHtml] = useState('')
  const [jsonDialogOpen, setJsonDialogOpen] = useState(false)
  const [previewJson, setPreviewJson] = useState('')
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [templateCategory, setTemplateCategory] = useState('social')
  const [pngDialogOpen, setPngDialogOpen] = useState(false)
  const [htmlCopied, setHtmlCopied] = useState(false)
  const [jsonCopied, setJsonCopied] = useState(false)
  const jsonInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (id) loadProject(id)
  }, [id])

  useEffect(() => {
    let cancelled = false
    void useSettingsStore.getState().load().then(() => {
      if (cancelled) return
      const { canvas } = useSettingsStore.getState()
      useEditorStore.setState({ snapToGrid: canvas.snapToGrid, gridSize: canvas.gridSize })
    })
    return () => { cancelled = true }
  }, [])

  // Warn before closing/leaving with unsaved changes
  useEffect(() => {
    if (!isDirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  // Autosave (debounced)
  useEffect(() => {
    if (!isDirty) return
    const timer = setTimeout(() => {
      void saveProject().catch(() => toast.error('Falha no salvamento automático.'))
    }, 3000)
    return () => clearTimeout(timer)
  }, [isDirty, saveProject, project])

  // Auto-open/close properties following selection
  useEffect(() => {
    if (selectedElementId) setPropertiesOpen(true)
    else setPropertiesOpen(false)
  }, [selectedElementId])

  // Keyboard shortcuts
  useEffect(() => {
    const isEditableTarget = (target: EventTarget | null) => {
      const el = target as HTMLElement | null
      if (!el) return false
      return el.isContentEditable || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT'
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return
      const combo = normalizeCombo(e)
      if (!combo) return

      const shortcuts = useSettingsStore.getState().shortcuts
      const state = useEditorStore.getState()

      // Arrow keys: nudge (Shift = 10px)
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(combo.replace(/^shift\+/, '')) && state.selectedElementIds.length > 0) {
        e.preventDefault()
        const step = e.shiftKey ? 10 : 1
        const dir = combo.replace(/^shift\+/, '')
        state.nudgeSelected(
          dir === 'arrowleft' ? -step : dir === 'arrowright' ? step : 0,
          dir === 'arrowup' ? -step : dir === 'arrowdown' ? step : 0,
        )
        return
      }

      const toolMeta = TOOL_META.find((t) => shortcuts[`tool.${t.id}`] === combo)
      if (toolMeta) { e.preventDefault(); state.setTool(toolMeta.id); return }

      if (shortcuts['action.save'] === combo) { e.preventDefault(); void saveProject().catch(() => toast.error('Falha ao salvar.')); return }
      if (shortcuts['action.undo'] === combo) { e.preventDefault(); state.undo(); return }
      if (shortcuts['action.redo'] === combo) { e.preventDefault(); state.redo(); return }
      if (shortcuts['action.deselect'] === combo) { e.preventDefault(); state.selectElement(null); return }
      if (shortcuts['action.copy'] === combo) { e.preventDefault(); state.copySelection(); return }
      if (shortcuts['action.paste'] === combo) { e.preventDefault(); state.pasteClipboard(); return }
      if (shortcuts['action.cut'] === combo) {
        e.preventDefault()
        if (state.selectedElementIds.length > 0) {
          state.copySelection()
          state.selectedElementIds.forEach((id) => state.removeElement(id))
        }
        return
      }
      if (shortcuts['action.duplicate'] === combo) { e.preventDefault(); state.duplicateSelection(); return }
      if (shortcuts['action.selectAll'] === combo) { e.preventDefault(); state.selectAll(); return }
      if (shortcuts['action.toggleLock'] === combo) { e.preventDefault(); state.toggleLockSelected(); return }
      if (shortcuts['action.delete'] === combo) {
        if (state.selectedElementIds.length > 1) {
          e.preventDefault()
          state.selectedElementIds.forEach((id) => state.removeElement(id))
          return
        }
        if (state.selectedElementId) {
          e.preventDefault(); state.removeElement(state.selectedElementId); return
        }
      }
      if (shortcuts['action.group'] === combo && state.selectedElementIds.length > 1) {
        e.preventDefault(); state.groupElements(state.selectedElementIds); return
      }
      if (shortcuts['action.ungroup'] === combo) {
        const el = state.selectedElementId ? state.getElement(state.selectedElementId) : null
        if (el?.type === 'group') { e.preventDefault(); state.ungroupElements(el.id); return }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [saveProject])

  // Export handlers
  const handleExport = useCallback(() => {
    try {
      const html = generateHTML(projectForFrame(project, activeFrameId))
      setPreviewHtml(html)
      setDialogOpen(true)
    } catch { toast.error('Erro ao gerar preview HTML.') }
  }, [project, activeFrameId])

  const handleDownload = useCallback(() => {
    try {
      const html = generateHTML(projectForFrame(project, activeFrameId))
      const blob = new Blob([html], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${(activeFrameId ? project.frames?.find((f) => f.id === activeFrameId)?.name ?? project.name : project.name).replace(/\s+/g, '_')}.html`
      a.click()
      URL.revokeObjectURL(url)
    } catch { toast.error('Erro ao exportar HTML.') }
  }, [project, activeFrameId])

  const handleCopy = useCallback(async (text: string, setter: (v: boolean) => void) => {
    await navigator.clipboard.writeText(text)
    setter(true)
    setTimeout(() => setter(false), 1500)
  }, [])

  const handleExportJSON = useCallback(() => {
    const json = JSON.stringify(project, null, 2)
    setPreviewJson(json)
    setJsonDialogOpen(true)
  }, [project])

  const handleDownloadJSON = useCallback(() => {
    const blob = new Blob([previewJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${project.name.replace(/\s+/g, '_')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [previewJson, project.name])

  const handleImportJSON = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string)
        if (!data.id) data.id = uuidv4()
        if (!data.name) data.name = project.name
        if (!data.elements) data.elements = []
        if (!data.canvas) data.canvas = project.canvas
        setProject(data)
        toast.success('Projeto importado com sucesso.')
      } catch { toast.error('Erro ao importar JSON: arquivo inválido.') }
    }
    reader.readAsText(file)
    e.target.value = ''
  }, [project, setProject])

  const handleSaveTemplate = useCallback(async () => {
    if (!templateName.trim()) return
    await saveAsTemplate(templateName.trim(), templateCategory)
    await loadTemplates()
    setTemplateDialogOpen(false)
    setTemplateName('')
  }, [templateName, templateCategory, saveAsTemplate, loadTemplates])

  const handleExportPNG = useCallback(async () => {
    try {
      const frameId = useEditorStore.getState().activeFrameId
      const query = frameId ? `?frame_id=${encodeURIComponent(frameId)}` : ''
      const blob = await apiFetchBlob(`/api/projects/${project.id}/export-png${query}`, { method: 'POST' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const baseName = frameId
        ? (project.frames?.find((f) => f.id === frameId)?.name ?? 'painel')
        : project.name
      a.href = url
      a.download = `${baseName.replace(/\s+/g, '_')}.png`
      a.click()
      URL.revokeObjectURL(url)
      setPngDialogOpen(false)
    } catch (err) {
      console.error('PNG export failed:', err)
      toast.error('Erro ao exportar PNG.')
    }
  }, [project.id, project.name, project.frames])

  const handleExportAllPNG = useCallback(async () => {
    try {
      const frames = project.frames ?? []
      const items: { name: string; id: string | null }[] = [
        { name: project.name, id: null },
        ...frames.map((f) => ({ name: f.name, id: f.id })),
      ]
      const zip = new JSZip()
      for (const item of items) {
        const query = item.id ? `?frame_id=${encodeURIComponent(item.id)}` : ''
        try {
          const pngBlob = await apiFetchBlob(`/api/projects/${project.id}/export-png${query}`, { method: 'POST' })
          zip.file(`${item.name.replace(/\s+/g, '_')}.png`, pngBlob)
        } catch {
          /* pula frame com erro */
        }
      }
      const blob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${project.name.replace(/\s+/g, '_')}_painels.zip`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`${items.length} PNG${items.length !== 1 ? 's' : ''} exportado(s).`)
      setPngDialogOpen(false)
    } catch {
      toast.error('Erro ao exportar todos os painéis.')
    }
  }, [project.id, project.name, project.frames])

  const handleExportZIP = useCallback(async () => {
    try {
      const zip = new JSZip()
      const frameProject = projectForFrame(project, activeFrameId)
      zip.file('index.html', generateHTML(frameProject))
      try {
        const frameId = activeFrameId
        const query = frameId ? `?frame_id=${encodeURIComponent(frameId)}` : ''
        const pngBlob = await apiFetchBlob(`/api/projects/${project.id}/export-png${query}`, { method: 'POST' })
        zip.file('preview.png', pngBlob)
      } catch { /* skip */ }
      const blob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const baseName = activeFrameId
        ? (project.frames?.find((f) => f.id === activeFrameId)?.name ?? project.name)
        : project.name
      a.href = url
      a.download = `${baseName.replace(/\s+/g, '_')}.zip`
      a.click()
      URL.revokeObjectURL(url)
    } catch { toast.error('Erro ao exportar ZIP.') }
  }, [project, activeFrameId])

  const focusModal = useCallback(() => {}, [])

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-background overflow-hidden select-none">
      <FontStyleInjector />
      <GoogleFontsLoader />
      <Header />
      <FrameBar />
      <CanvasStage />
      <BottomBar
        onOpenLayers={() => setLayersOpen((v) => !v)}
        onOpenComponents={() => setComponentsOpen((v) => !v)}
        onOpenFonts={() => setFontsOpen((v) => !v)}
        onOpenCanvasSettings={() => setCanvasOpen((v) => !v)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenGuides={() => setGuidesOpen((v) => !v)}
        onPreview={() => { setPreviewDialogOpen(true); setPreviewFullscreen(false) }}
        onExportHTML={handleExport}
        onExportPNG={() => setPngDialogOpen(true)}
        onExportZIP={handleExportZIP}
        onExportJSON={handleExportJSON}
        onImportJSON={() => jsonInputRef.current?.click()}
        onSaveTemplate={() => setTemplateDialogOpen(true)}
      />

      {/* Hidden file input for JSON import */}
      <input type="file" accept=".json" hidden ref={jsonInputRef} onChange={handleImportJSON} />

      {/* Floating layer action bar */}
      {layersOpen && selectedElementId && (
        <LayerActionsBar elementId={selectedElementId} />
      )}

      {/* Floating modals */}
      <FloatingModal id="layers" title="Camadas" icon={<Layers className="size-3.5" />} open={layersOpen} onClose={() => setLayersOpen(false)} onFocus={focusModal} defaultPosition={{ x: 20, y: 80 }} defaultSize={{ width: 300, height: 500 }}>
        <LayersPanel />
      </FloatingModal>

      <FloatingModal id="properties" title="Propriedades" icon={<SlidersHorizontal className="size-3.5" />} open={propertiesOpen} onClose={() => setPropertiesOpen(false)} onFocus={focusModal} defaultPosition={{ x: window.innerWidth - 360, y: 80 }} defaultSize={{ width: 320, height: 520 }}>
        <PropertiesPanel />
      </FloatingModal>

      <FloatingModal id="components" title="Componentes" icon={<Boxes className="size-3.5" />} open={componentsOpen} onClose={() => setComponentsOpen(false)} onFocus={focusModal} defaultPosition={{ x: window.innerWidth - 360, y: 200 }} defaultSize={{ width: 300, height: 400 }}>
        <ComponentLibrary />
      </FloatingModal>

      <FloatingModal id="fonts" title="Fontes" icon={<Type className="size-3.5" />} open={fontsOpen} onClose={() => setFontsOpen(false)} onFocus={focusModal} defaultPosition={{ x: window.innerWidth - 360, y: 300 }} defaultSize={{ width: 300, height: 350 }}>
        <FontUploader />
      </FloatingModal>

      <FloatingModal id="canvas-settings" title="Tamanho do Canvas" icon={<Frame className="size-3.5" />} open={canvasOpen} onClose={() => setCanvasOpen(false)} onFocus={focusModal} defaultPosition={{ x: window.innerWidth - 360, y: 150 }} defaultSize={{ width: 300, height: 250 }}>
        <CanvasSizeSelector />
      </FloatingModal>

      <FloatingModal id="guide-layout" title="Layout de Guias" icon={<Ruler className="size-3.5" />} open={guidesOpen} onClose={() => setGuidesOpen(false)} onFocus={focusModal} defaultPosition={{ x: window.innerWidth - 380, y: 100 }} defaultSize={{ width: 340, height: 520 }}>
        <GuideLayoutPanel />
      </FloatingModal>

      {/* CanvasSettingsDialog (atalhos) */}
      <CanvasSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />

      {/* Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={(v) => { setPreviewDialogOpen(v); if (!v) setPreviewFullscreen(false) }}>
        <DialogContent className={previewFullscreen ? '!w-screen !h-screen !max-w-none !max-h-none !rounded-none' : ''}
          style={!previewFullscreen ? {
            maxWidth: `min(${project.canvas.width + 40}px, calc(100vw - 2rem))`,
            maxHeight: `min(${project.canvas.height + 100}px, calc(100vh - 2rem))`,
          } : undefined}
        >
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-sm">Preview</DialogTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setPreviewFullscreen(!previewFullscreen)}>
                {previewFullscreen ? 'Janela' : 'Tela Cheia'}
              </Button>
              <Button size="sm" variant="outline" onClick={() => { setPreviewDialogOpen(false); setPreviewFullscreen(false) }}>
                Fechar
              </Button>
            </div>
          </DialogHeader>
          <div className="overflow-auto" style={{ height: previewFullscreen ? 'calc(100vh - 80px)' : `min(${project.canvas.height}px, calc(100vh - 120px))` }}>
            <LivePreview />
          </div>
        </DialogContent>
      </Dialog>

      {/* HTML Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-sm">HTML Exportado</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[60vh]">
            <pre className="text-xs bg-muted p-4 rounded overflow-x-auto whitespace-pre-wrap break-all">{previewHtml}</pre>
          </ScrollArea>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => handleCopy(previewHtml, setHtmlCopied)}>
              {htmlCopied ? 'Copiado!' : 'Copiar'}
            </Button>
            <Button size="sm" variant="outline" onClick={handleExportZIP}>Download ZIP</Button>
            <Button size="sm" onClick={handleDownload}>Download index.html</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* JSON Dialog */}
      <Dialog open={jsonDialogOpen} onOpenChange={setJsonDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-sm">JSON do Projeto</DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[60vh]">
            <pre className="text-xs bg-muted p-4 rounded overflow-x-auto whitespace-pre-wrap break-all">{previewJson}</pre>
          </ScrollArea>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => handleCopy(previewJson, setJsonCopied)}>
              {jsonCopied ? 'Copiado!' : 'Copiar'}
            </Button>
            <Button size="sm" onClick={handleDownloadJSON}>Download JSON</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Save Template Dialog */}
      <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">Salvar como Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Nome do Template</Label>
              <Input value={templateName} onChange={(e) => setTemplateName(e.target.value)} placeholder="Meu Template" />
            </div>
            <div>
              <Label className="text-xs">Categoria</Label>
              <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 text-xs" value={templateCategory} onChange={(e) => setTemplateCategory(e.target.value)}>
                <option value="social">Social Media</option>
                <option value="banner">Banner</option>
                <option value="hero">Hero</option>
                <option value="story">Story</option>
                <option value="general">Geral</option>
              </select>
            </div>
            <Button size="sm" className="w-full" onClick={handleSaveTemplate}>Salvar</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Export PNG Dialog */}
      <Dialog open={pngDialogOpen} onOpenChange={setPngDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">Exportar PNG</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">
            Exporta o painel ativo ou todos os painéis como PNG.
            {useEditorStore.getState().activeFrameId !== null && ' O painel ativo é exportado individualmente.'}
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={() => setPngDialogOpen(false)}>Cancelar</Button>
            <Button variant="outline" size="sm" onClick={handleExportAllPNG}>
              Exportar todos ({1 + (project.frames?.length ?? 0)})
            </Button>
            <Button size="sm" onClick={handleExportPNG}>Exportar PNG</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
