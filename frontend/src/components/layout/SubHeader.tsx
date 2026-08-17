import { useState, useRef, useEffect } from 'react'
import html2canvas from 'html2canvas'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { generateHTML } from '@/exporters/htmlExporter'
import JSZip from 'jszip'
import { v4 as uuidv4 } from 'uuid'
import type { TextElement, ImageElement, ShapeElement, ContainerElement, ButtonElement, PathElement, IconElement, Element } from '@/types'
import { rectToPath, curveToPath } from '@/lib/pathUtils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { LivePreview } from '@/components/panels/LivePreview'
import { ToolSwitcher } from '@/components/canvas/ToolSwitcher'
import { CanvasSettingsDialog } from '@/components/canvas/CanvasSettingsDialog'
import { API } from '@/lib/api'
import { ChevronDown, Eye, FileCode, Image, Archive, FileJson, Upload, Save, Plus, Type, Square, Box, Pointer, Sparkles, PenTool, Undo2, Redo2, Camera, Keyboard, Folder } from 'lucide-react'

export function SubHeader() {
  const { project, setProject, setProjectName, saveProject, saveAsTemplate, loadTemplates, saveCover } = useEditorStore()
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)
  const canUndo = useEditorStore((s) => s.undoStack.length > 0)
  const canRedo = useEditorStore((s) => s.redoStack.length > 0)
  const isSaving = useEditorStore((s) => s.isSaving)
  const [coverError, setCoverError] = useState<string | null>(null)
  const addElement = useEditorStore((s) => s.addElement)
  const addToContainer = useEditorStore((s) => s.addToContainer)
  const getElement = useEditorStore((s) => s.getElement)
  const selectedElementId = useEditorStore((s) => s.selectedElementId)
  const [previewHtml, setPreviewHtml] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [templateCategory, setTemplateCategory] = useState('social')
  const [pngDialogOpen, setPngDialogOpen] = useState(false)
  const [previewJson, setPreviewJson] = useState('')
  const [jsonDialogOpen, setJsonDialogOpen] = useState(false)
  const [htmlCopied, setHtmlCopied] = useState(false)
  const [jsonCopied, setJsonCopied] = useState(false)
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)
  const [previewFullscreen, setPreviewFullscreen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const exportRef = useRef<HTMLDivElement>(null)
  const [addOpen, setAddOpen] = useState(false)
  const addRef = useRef<HTMLDivElement>(null)
  const jsonInputRef = useRef<HTMLInputElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const [imageUploading, setImageUploading] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false)
      }
    }
    if (exportOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [exportOpen])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (addRef.current && !addRef.current.contains(e.target as Node)) {
        setAddOpen(false)
      }
    }
    if (addOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [addOpen])

  const addInContainer = (el: Element) => {
    const container = selectedElementId ? getElement(selectedElementId) : null
    if (container?.type === 'container') {
      const c = container as ContainerElement
      el.x = c.x + c.padding + 10
      el.y = c.y + c.padding + 10
    }
    addElement(el)
    if (container?.type === 'container') {
      addToContainer(container.id, el.id)
    }
  }

  const addText = () => {
    const el: TextElement = {
      id: uuidv4(),
      type: 'text',
      x: 100,
      y: 100,
      width: 400,
      height: 80,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      content: 'Digite seu texto',
      fontFamily: 'Inter',
      fontSize: 48,
      fontWeight: 700,
      fontStyle: 'normal',
      color: '#000000',
      textAlign: 'center',
      lineHeight: 1.2,
      letterSpacing: 0,
    }
    addInContainer(el)
  }

  const addImageWithSrc = (src: string) => {
    const el: ImageElement = {
      id: uuidv4(),
      type: 'image',
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      src,
      borderRadius: 0,
      vertices: [],
      pathData: '',
    }
    addInContainer(el)
  }

  const addImage = () => {
    imageInputRef.current?.click()
  }

  const handleImageInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setImageUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch(`${API}/api/upload/asset`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error('Falha no upload')
      const data = await res.json()
      addImageWithSrc(data.url)
    } catch {
      alert('Erro ao enviar a imagem local.')
    } finally {
      setImageUploading(false)
    }
  }

  const addShape = () => {
    const el: ShapeElement = {
      id: uuidv4(),
      type: 'shape',
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      shapeType: 'rect',
      backgroundColor: '#3b82f6',
      borderRadius: 0,
      borderWidth: 0,
      borderColor: '#000000',
      borderStyle: 'solid',
    }
    addInContainer(el)
  }

  const addContainer = () => {
    const el: ContainerElement = {
      id: uuidv4(),
      type: 'container',
      x: 50,
      y: 50,
      width: 500,
      height: 500,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      children: [],
      overflowHidden: false,
      backgroundColor: '#f8fafc',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#e2e8f0',
      borderStyle: 'solid',
      padding: 20,
    }
    addInContainer(el)
  }

  const addIcon = () => {
    const el: IconElement = {
      id: uuidv4(),
      type: 'icon',
      x: 100,
      y: 100,
      width: 80,
      height: 80,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      iconName: 'Zap',
      size: 48,
      color: '#3b82f6',
      strokeWidth: 2,
    }
    addInContainer(el)
  }

  const addCurve = () => {
    const c = curveToPath(200, 150)
    const el: PathElement = {
      id: uuidv4(),
      type: 'path',
      x: 100,
      y: 100,
      width: 200,
      height: 150,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      pathData: c.pathData,
      vertices: c.vertices,
      fillColor: 'transparent',
      strokeColor: '#3b82f6',
      strokeWidth: 3,
    }
    addInContainer(el)
  }

  const addPath = () => {
    const r = rectToPath(200, 200)
    const el: PathElement = {
      id: uuidv4(),
      type: 'path',
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      pathData: r.pathData,
      vertices: r.vertices,
      fillColor: '#3b82f6',
      strokeColor: '#000000',
      strokeWidth: 0,
    }
    addInContainer(el)
  }

  const addButton = () => {
    const el: ButtonElement = {
      id: uuidv4(),
      type: 'button',
      x: 100,
      y: 100,
      width: 200,
      height: 60,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      content: 'Clique aqui',
      fontFamily: 'Inter',
      fontSize: 18,
      fontWeight: 600,
      color: '#ffffff',
      backgroundColor: '#3b82f6',
      borderRadius: 8,
      borderWidth: 0,
      borderColor: '#000000',
      borderStyle: 'solid',
      textAlign: 'center',
    }
    addInContainer(el)
  }

  const addPasta = () => {
    const el = {
      id: uuidv4(),
      type: 'pasta' as const,
      x: 50,
      y: 50,
      width: 400,
      height: 300,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      children: [],
      overflowHidden: false,
      backgroundColor: 'rgba(200, 200, 200, 0.15)',
      borderRadius: 8,
      borderWidth: 2,
      borderColor: '#94a3b8',
      borderStyle: 'dashed' as const,
      padding: 16,
    }
    addInContainer(el)
  }

  const handleExport = () => {
    try {
      const html = generateHTML(project)
      setPreviewHtml(html)
      setDialogOpen(true)
    } catch {
      alert('Erro ao gerar preview HTML.')
    }
  }

  const handleDownload = () => {
    try {
      const html = generateHTML(project)
      const blob = new Blob([html], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${project.name.replace(/\s+/g, '_')}.html`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Erro ao exportar HTML.')
    }
  }

  const handleSaveTemplate = async () => {
    if (!templateName.trim()) return
    await saveAsTemplate(templateName.trim(), templateCategory)
    await loadTemplates()
    setTemplateDialogOpen(false)
    setTemplateName('')
  }

  const handleCopy = async (text: string, setter: (v: boolean) => void) => {
    await navigator.clipboard.writeText(text)
    setter(true)
    setTimeout(() => setter(false), 1500)
  }

  const handleExportJSON = () => {
    const json = JSON.stringify(project, null, 2)
    setPreviewJson(json)
    setJsonDialogOpen(true)
  }

  const handleDownloadJSON = () => {
    const blob = new Blob([previewJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${project.name.replace(/\s+/g, '_')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      } catch {
        alert('Erro ao importar JSON: arquivo inválido.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const exportPNGDataUrl = async (): Promise<string> => {
    const { project } = useEditorStore.getState()
    const w = project.canvas.width
    const h = project.canvas.height

    const iframe = document.createElement('iframe')
    iframe.style.cssText = `position:fixed;left:-9999px;top:0;width:${w}px;height:${h}px;border:none`
    document.body.appendChild(iframe)
    const doc = iframe.contentDocument!

    doc.open()
    doc.write(generateHTML(project))
    doc.close()

    await Promise.all([
      (doc as any).fonts?.ready || Promise.resolve(),
      new Promise<void>((resolve) => {
        const imgs = doc.querySelectorAll('img')
        if (imgs.length === 0) return resolve()
        let rem = imgs.length
        imgs.forEach((img) => {
          if (img.complete && img.naturalWidth > 0) { rem--; return }
          img.onload = img.onerror = () => { rem--; if (rem === 0) resolve() }
        })
      }),
      new Promise((r) => setTimeout(r, 5000)),
    ])

    const canvas = await html2canvas(doc.body, {
      width: w, height: h,
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    })

    iframe.remove()
    return canvas.toDataURL('image/png')
  }

  const handleExportPNG = async () => {
    const dataUrl = await exportPNGDataUrl()
    const link = document.createElement('a')
    link.download = `${project.name.replace(/\s+/g, '_')}.png`
    link.href = dataUrl
    link.click()
    setPngDialogOpen(false)
  }

  const handleExportZIP = async () => {
    try {
      const zip = new JSZip()
      const html = generateHTML(project)
      zip.file('index.html', html)
      try {
        const dataUrl = await exportPNGDataUrl()
        const base64 = dataUrl.split(',')[1]
        zip.file('preview.png', base64, { base64: true })
      } catch {
        // PNG generation failed, skip preview
      }
      const blob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${project.name.replace(/\s+/g, '_')}.zip`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Erro ao exportar ZIP.')
    }
  }

  const addItems = [
    { icon: Type, label: 'Texto', action: addText },
    { icon: Image, label: imageUploading ? 'Enviando...' : 'Imagem', action: addImage },
    { icon: Square, label: 'Forma', action: addShape },
    { icon: Box, label: 'Container', action: addContainer },
    { icon: Folder, label: 'Pasta', action: addPasta },
    { icon: Pointer, label: 'Botão', action: addButton },
    { icon: Sparkles, label: 'Ícone', action: addIcon },
    { icon: PenTool, label: 'Path', action: addPath },
    { icon: PenTool, label: 'Curva', action: addCurve },
  ]

  return (
    <>
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageInput}
      />
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b shrink-0">
        <div className="flex items-center gap-2">
          <ToolSwitcher />
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setSettingsOpen(true)}
            title="Configurações do canvas e atalhos"
          >
            <Keyboard className="size-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-1" />
          <div className="relative" ref={addRef}>
            <Button variant="default" size="sm" onClick={() => setAddOpen((v) => !v)}>
              <Plus className="size-3.5 mr-1" />
              Elemento
            </Button>
            {addOpen && (
              <div className="absolute top-full left-0 mt-1 w-44 bg-white border rounded-lg shadow-lg z-50 py-1">
                {addItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                    onClick={() => { item.action(); setAddOpen(false) }}
                  >
                    <item.icon className="size-3.5 text-muted-foreground shrink-0" />
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 border-l pl-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              disabled={!canUndo}
              onClick={() => undo()}
              title="Desfazer (Ctrl+Z)"
            >
              <Undo2 className="size-3.5 mr-1" />
              Desfazer
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              disabled={!canRedo}
              onClick={() => redo()}
              title="Refazer (Ctrl+Shift+Z)"
            >
              <Redo2 className="size-3.5 mr-1" />
              Refazer
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs ml-1"
              disabled={isSaving}
              onClick={async () => {
                try {
                  setCoverError(null)
                  await saveCover()
                } catch (e) {
                  setCoverError(e instanceof Error ? e.message : 'Falha ao gerar a capa')
                }
              }}
              title="Gerar novo PNG do preview e salvar como capa na biblioteca"
            >
              <Camera className="size-3.5 mr-1" />
              {isSaving ? 'Gerando…' : 'Capa'}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs" onClick={() => setTemplateDialogOpen(true)}>
            <Save className="size-3.5 mr-1" />
            Salvar Template
          </Button>

          <div className="relative" ref={exportRef}>
            <Button variant="default" size="sm" onClick={() => setExportOpen((v) => !v)}>
              <ChevronDown className="size-3.5 mr-1" />
              Exportar
            </Button>
            {exportOpen && (
              <div className="absolute top-full right-0 mt-1 w-48 bg-white border rounded-lg shadow-lg z-50 py-1">
                <button
                  type="button"
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                  onClick={() => { setPreviewDialogOpen(true); setPreviewFullscreen(false); setExportOpen(false) }}
                >
                  <Eye className="size-3.5 text-muted-foreground shrink-0" />
                  Preview
                </button>
                <button
                  type="button"
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                  onClick={() => { handleExport(); setExportOpen(false) }}
                >
                  <FileCode className="size-3.5 text-muted-foreground shrink-0" />
                  Visualizar HTML
                </button>
                <button
                  type="button"
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                  onClick={() => { handleDownload(); setExportOpen(false) }}
                >
                  <FileCode className="size-3.5 text-muted-foreground shrink-0" />
                  Exportar HTML
                </button>
                <button
                  type="button"
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                  onClick={() => { setPngDialogOpen(true); setExportOpen(false) }}
                >
                  <Image className="size-3.5 text-muted-foreground shrink-0" />
                  Exportar PNG
                </button>
                <button
                  type="button"
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                  onClick={() => { handleExportZIP(); setExportOpen(false) }}
                >
                  <Archive className="size-3.5 text-muted-foreground shrink-0" />
                  Exportar ZIP
                </button>
                <button
                  type="button"
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                  onClick={() => { handleExportJSON(); setExportOpen(false) }}
                >
                  <FileJson className="size-3.5 text-muted-foreground shrink-0" />
                  Exportar JSON
                </button>
                <button
                  type="button"
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                  onClick={() => { jsonInputRef.current?.click(); setExportOpen(false) }}
                >
                  <Upload className="size-3.5 text-muted-foreground shrink-0" />
                  Importar JSON
                </button>
              </div>
            )}
          </div>

          <input type="file" accept=".json" hidden ref={jsonInputRef} onChange={handleImportJSON} />
        </div>
      </div>

      {/* Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={(v) => { setPreviewDialogOpen(v); if (!v) setPreviewFullscreen(false) }}>
        <DialogContent className={previewFullscreen ? '!w-screen !h-screen !max-w-none !max-h-none !rounded-none' : 'max-w-[1400px] max-h-[900px]'}>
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
          <div className="overflow-auto" style={{ height: previewFullscreen ? 'calc(100vh - 80px)' : '780px' }}>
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
            <pre className="text-xs bg-muted p-4 rounded overflow-x-auto whitespace-pre-wrap break-all">
              {previewHtml}
            </pre>
          </ScrollArea>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => handleCopy(previewHtml, setHtmlCopied)}>
              {htmlCopied ? 'Copiado!' : 'Copiar'}
            </Button>
            <Button size="sm" variant="outline" onClick={handleExportZIP}>
              Download ZIP
            </Button>
            <Button size="sm" onClick={handleDownload}>
              Download index.html
            </Button>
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
            <pre className="text-xs bg-muted p-4 rounded overflow-x-auto whitespace-pre-wrap break-all">
              {previewJson}
            </pre>
          </ScrollArea>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => handleCopy(previewJson, setJsonCopied)}>
              {jsonCopied ? 'Copiado!' : 'Copiar'}
            </Button>
            <Button size="sm" onClick={handleDownloadJSON}>
              Download JSON
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Save as Template Dialog */}
      <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">Salvar como Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Nome do Template</Label>
              <Input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="Meu Template"
              />
            </div>
            <div>
              <Label className="text-xs">Categoria</Label>
              <select
                className="w-full h-9 rounded-md border border-input bg-transparent px-3 text-xs"
                value={templateCategory}
                onChange={(e) => setTemplateCategory(e.target.value)}
              >
                <option value="social">Social Media</option>
                <option value="banner">Banner</option>
                <option value="hero">Hero</option>
                <option value="story">Story</option>
                <option value="general">Geral</option>
              </select>
            </div>
            <Button size="sm" className="w-full" onClick={handleSaveTemplate}>
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {coverError && (
        <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-xs text-red-700 flex items-center justify-between">
          <span>Erro ao gerar capa: {coverError}</span>
          <button type="button" className="underline" onClick={() => setCoverError(null)}>
            Fechar
          </button>
        </div>
      )}

      {/* Export PNG Dialog */}
      <Dialog open={pngDialogOpen} onOpenChange={setPngDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">Exportar PNG</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">
            O PNG será gerado a partir da visualização atual do canvas.
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={() => setPngDialogOpen(false)}>
              Cancelar
            </Button>
            <Button size="sm" onClick={handleExportPNG}>
              Exportar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <CanvasSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  )
}
