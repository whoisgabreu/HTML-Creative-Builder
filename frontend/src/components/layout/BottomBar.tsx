import { useState, useRef, useEffect } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { ToolSwitcher } from '@/components/canvas/ToolSwitcher'
import { Button } from '@/components/ui/button'
import { v4 as uuidv4 } from 'uuid'
import { API } from '@/lib/api'
import {
  Undo2, Redo2, Layers, Package, Upload, Grid3X3, Settings,
  Plus, Type, Square, Box, Folder, Pointer, Sparkles, PenTool, Image,
  Download, Eye, FileCode, Archive, FileJson, ImageIcon, Ruler, Camera,
} from 'lucide-react'

interface BottomBarProps {
  onOpenLayers: () => void
  onOpenComponents: () => void
  onOpenFonts: () => void
  onOpenCanvasSettings: () => void
  onOpenSettings: () => void
  onOpenGuides: () => void
  onPreview: () => void
  onExportHTML: () => void
  onExportPNG: () => void
  onPrintCanvas: () => void
  onExportZIP: () => void
  onExportJSON: () => void
  onImportJSON: () => void
  onSaveTemplate: () => void
}

export function BottomBar({
  onOpenLayers, onOpenComponents, onOpenFonts, onOpenCanvasSettings, onOpenSettings, onOpenGuides,
  onPreview, onExportHTML, onExportPNG, onPrintCanvas, onExportZIP, onExportJSON, onImportJSON, onSaveTemplate,
}: BottomBarProps) {
  const zoom = useEditorStore((s) => s.canvasZoom)
  const setZoom = useEditorStore((s) => s.setCanvasZoom)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)
  const canUndo = useEditorStore((s) => s.undoStack.length > 0)
  const canRedo = useEditorStore((s) => s.redoStack.length > 0)
  const addElement = useEditorStore((s) => s.addElement)
  const addToContainer = useEditorStore((s) => s.addToContainer)
  const getElement = useEditorStore((s) => s.getElement)
  const selectedElementId = useEditorStore((s) => s.selectedElementId)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)
  const setSnapToGrid = useEditorStore((s) => s.setSnapToGrid)
  const [addOpen, setAddOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const addRef = useRef<HTMLDivElement>(null)
  const exportRef = useRef<HTMLDivElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (addRef.current && !addRef.current.contains(e.target as Node)) setAddOpen(false)
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const addInContainer = (el: Record<string, unknown>) => {
    const container = selectedElementId ? getElement(selectedElementId) : null
    if (container?.type === 'container' || container?.type === 'pasta') {
      const c = container as any
      el.x = c.x + (c.padding ?? 0) + 10
      el.y = c.y + (c.padding ?? 0) + 10
    }
    addElement(el as any)
    if (container?.type === 'container') {
      addToContainer(container.id, (el as any).id)
    }
    if (container?.type === 'pasta') {
      useEditorStore.getState().addToPasta(container.id, (el as any).id)
    }
  }

  const addText = () => {
    addInContainer({
      id: uuidv4(), type: 'text', x: 100, y: 100, width: 400, height: 80,
      rotation: 0, zIndex: 0, opacity: 1, visible: true, locked: false,
      content: 'Digite seu texto', fontFamily: 'Inter', fontSize: 48, fontWeight: 700,
      fontStyle: 'normal', color: '#000000', textAlign: 'center', lineHeight: 1.2, letterSpacing: 0,
    })
  }

  const addShape = () => {
    addInContainer({
      id: uuidv4(), type: 'shape', x: 100, y: 100, width: 200, height: 200,
      rotation: 0, zIndex: 0, opacity: 1, visible: true, locked: false,
      shapeType: 'rect', backgroundColor: '#3b82f6', borderRadius: 0,
      borderWidth: 0, borderColor: '#000000', borderStyle: 'solid',
    })
  }

  const addContainer = () => {
    addInContainer({
      id: uuidv4(), type: 'container', x: 50, y: 50, width: 500, height: 500,
      rotation: 0, zIndex: 0, opacity: 1, visible: true, locked: false,
      children: [], overflowHidden: false, backgroundColor: '#f8fafc',
      borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0', borderStyle: 'solid', padding: 20,
    })
  }

  const addPasta = () => {
    addInContainer({
      id: uuidv4(), type: 'pasta', x: 50, y: 50, width: 400, height: 300,
      rotation: 0, zIndex: 0, opacity: 1, visible: true, locked: false,
      children: [], overflowHidden: false, backgroundColor: 'rgba(200, 200, 200, 0.15)',
      borderRadius: 8, borderWidth: 2, borderColor: '#94a3b8', borderStyle: 'dashed', padding: 16,
    })
  }

  const addButton = () => {
    addInContainer({
      id: uuidv4(), type: 'button', x: 100, y: 100, width: 200, height: 60,
      rotation: 0, zIndex: 0, opacity: 1, visible: true, locked: false,
      content: 'Clique aqui', fontFamily: 'Inter', fontSize: 18, fontWeight: 600,
      color: '#ffffff', backgroundColor: '#3b82f6', borderRadius: 8,
      borderWidth: 0, borderColor: '#000000', borderStyle: 'solid', textAlign: 'center',
    })
  }

  const addIcon = () => {
    addInContainer({
      id: uuidv4(), type: 'icon', x: 100, y: 100, width: 80, height: 80,
      rotation: 0, zIndex: 0, opacity: 1, visible: true, locked: false,
      iconName: 'Zap', size: 48, color: '#3b82f6', strokeWidth: 2,
    })
  }

  const addPath = () => {
    addInContainer({
      id: uuidv4(), type: 'path', x: 100, y: 100, width: 200, height: 200,
      rotation: 0, zIndex: 0, opacity: 1, visible: true, locked: false,
      pathData: 'M 0 0 L 200 0 L 200 200 L 0 200 Z', vertices: [],
      fillColor: '#3b82f6', strokeColor: '#000000', strokeWidth: 0,
    })
  }

  const addImageWithSrc = (src: string) => {
    addInContainer({
      id: uuidv4(), type: 'image', x: 100, y: 100, width: 200, height: 200,
      rotation: 0, zIndex: 0, opacity: 1, visible: true, locked: false,
      src, borderRadius: 0, vertices: [], pathData: '',
    })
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
      const res = await fetch(`${API}/api/upload/asset`, { method: 'POST', body: formData })
      if (!res.ok) throw new Error('Falha no upload')
      const data = await res.json()
      addImageWithSrc(data.url)
    } catch {
      alert('Erro ao enviar a imagem local.')
    } finally {
      setImageUploading(false)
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
  ]

  const exportItems = [
    { icon: Eye, label: 'Preview', action: onPreview },
    { icon: FileCode, label: 'Visualizar HTML', action: onExportHTML },
    { icon: FileCode, label: 'Exportar HTML', action: () => { /* handled by parent as download */ onExportHTML() } },
    { icon: ImageIcon, label: 'Exportar PNG', action: onExportPNG },
    { icon: Camera, label: 'Print Canvas', action: onPrintCanvas },
    { icon: Archive, label: 'Exportar ZIP', action: onExportZIP },
    { icon: FileJson, label: 'Exportar JSON', action: onExportJSON },
    { icon: Upload, label: 'Importar JSON', action: onImportJSON },
  ]

  const zoomIn = () => setZoom(Math.min(5, zoom + 0.1))
  const zoomOut = () => setZoom(Math.max(0.1, zoom - 0.1))
  const zoomReset = () => setZoom(1)

  return (
    <>
    <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageInput} />
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 px-2 py-1.5 bg-white/80 backdrop-blur-md border border-border rounded-xl shadow-lg">
      {/* Left: Tools */}
      <ToolSwitcher />

      <div className="w-px h-6 bg-border mx-1" />

      {/* Left-center: Undo/Redo */}
      <Button variant="ghost" size="icon-sm" disabled={!canUndo} onClick={() => undo()} title="Desfazer (Ctrl+Z)">
        <Undo2 className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" disabled={!canRedo} onClick={() => redo()} title="Refazer (Ctrl+Shift+Z)">
        <Redo2 className="size-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Left-center: Add element */}
      <div className="relative" ref={addRef}>
        <Button variant="ghost" size="icon-sm" onClick={() => setAddOpen((v) => !v)} title="Adicionar elemento">
          <Plus className="size-4" />
        </Button>
        {addOpen && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-40 bg-white border rounded-lg shadow-lg py-1">
            {addItems.map((item) => (
              <button
                key={item.label}
                type="button"
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                onClick={() => { item.action(); setAddOpen(false) }}
              >
                <item.icon className="size-3.5 text-muted-foreground" />
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Left-center: Grid toggle */}
      <Button
        variant={snapToGrid ? 'default' : 'ghost'}
        size="icon-sm"
        onClick={() => setSnapToGrid(!snapToGrid)}
        title="Snap ao grid"
      >
        <Grid3X3 className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onOpenGuides} title="Layout de Guias">
        <Ruler className="size-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Center: Zoom */}
      <Button variant="ghost" size="icon-sm" onClick={zoomOut} title="Zoom -">
        <span className="text-xs font-mono">−</span>
      </Button>
      <button
        type="button"
        onClick={zoomReset}
        className="px-2 py-0.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors min-w-[48px] text-center"
        title="Resetar zoom (100%)"
      >
        {Math.round(zoom * 100)}%
      </button>
      <Button variant="ghost" size="icon-sm" onClick={zoomIn} title="Zoom +">
        <span className="text-xs font-mono">+</span>
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Right: Panel modals */}
      <Button variant="ghost" size="icon-sm" onClick={onOpenLayers} title="Camadas">
        <Layers className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onOpenComponents} title="Componentes">
        <Package className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onOpenFonts} title="Fontes">
        <Upload className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onOpenCanvasSettings} title="Canvas">
        <ImageIcon className="size-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Right: Export */}
      <div className="relative" ref={exportRef}>
        <Button variant="ghost" size="icon-sm" onClick={() => setExportOpen((v) => !v)} title="Exportar">
          <Download className="size-4" />
        </Button>
        {exportOpen && (
          <div className="absolute bottom-full right-0 mb-2 w-48 bg-white border rounded-lg shadow-lg py-1">
            {exportItems.map((item) => (
              <button
                key={item.label}
                type="button"
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                onClick={() => { item.action(); setExportOpen(false) }}
              >
                <item.icon className="size-3.5 text-muted-foreground" />
                {item.label}
              </button>
            ))}
            <div className="border-t my-1" />
            <button
              type="button"
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted transition-colors"
              onClick={() => { onSaveTemplate(); setExportOpen(false) }}
            >
              <FileCode className="size-3.5 text-muted-foreground" />
              Salvar Template
            </button>
          </div>
        )}
      </div>

      {/* Right: Settings */}
      <Button variant="ghost" size="icon-sm" onClick={onOpenSettings} title="Atalhos de Teclado">
        <Settings className="size-4" />
      </Button>
    </div>
    </>
  )
}
