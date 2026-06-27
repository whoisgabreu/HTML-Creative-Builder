import { useState, useRef } from 'react'
import html2canvas from 'html2canvas'
import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { generateHTML } from '@/exporters/htmlExporter'
import JSZip from 'jszip'
import { v4 as uuidv4 } from 'uuid'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { LivePreview } from '@/components/panels/LivePreview'

export function Header() {
  const navigate = useNavigate()
  const { project, setProject, setProjectName, saveProject, saveAsTemplate, loadTemplates } = useEditorStore()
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

  const jsonInputRef = useRef<HTMLInputElement>(null)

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

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-white border-b">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="text-xs" onClick={() => { saveProject(); navigate('/') }}>
          &larr; Dashboard
        </Button>
        <h1 className="text-sm font-bold text-primary">HTML Creative Builder</h1>
        <Input
          className="h-7 w-48 text-xs"
          value={project.name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProjectName(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" className="text-xs" onClick={() => setTemplateDialogOpen(true)}>
          Salvar Template
        </Button>
        <Button variant="outline" size="sm" className="text-xs" onClick={() => setPngDialogOpen(true)}>
          Exportar PNG
        </Button>
        <Button variant="outline" size="sm" className="text-xs" onClick={handleExportZIP}>
          Exportar ZIP
        </Button>
        <Button variant="outline" size="sm" className="text-xs" onClick={() => { setPreviewDialogOpen(true); setPreviewFullscreen(false) }}>
          Preview
        </Button>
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
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button variant="outline" size="sm" className="text-xs" />} onClick={handleExport}>
            Visualizar HTML
          </DialogTrigger>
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
        <Button variant="outline" size="sm" className="text-xs" onClick={handleExportJSON}>
          Baixar JSON
        </Button>
        <input type="file" accept=".json" hidden ref={jsonInputRef} onChange={handleImportJSON} />
        <Button variant="outline" size="sm" className="text-xs" onClick={() => jsonInputRef.current?.click()}>
          Importar JSON
        </Button>
        <Button size="sm" className="text-xs" onClick={handleDownload}>
          Exportar HTML
        </Button>
      </div>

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
    </header>
  )
}
