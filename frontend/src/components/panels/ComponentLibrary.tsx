import { useState, useEffect } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Component } from '@/types'
import { Boxes } from 'lucide-react'

export function ComponentLibrary() {
  const {
    components,
    loadComponents,
    saveAsComponent,
    addComponentToCanvas,
    selectedElementIds,
    project,
  } = useEditorStore()
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [compName, setCompName] = useState('')
  const [compCategory, setCompCategory] = useState('general')

  useEffect(() => {
    loadComponents()
  }, [])

  const handleSave = async () => {
    if (!compName.trim() || selectedElementIds.length === 0) return
    await saveAsComponent(compName.trim(), compCategory, selectedElementIds)
    await loadComponents()
    setSaveDialogOpen(false)
    setCompName('')
  }

  const handleDragStart = (e: React.DragEvent, component: Component) => {
    e.dataTransfer.setData('componentId', component.id)
  }

  return (
    <div>
      <div className="flex items-center justify-between border-b border-border/60 px-3 py-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Componentes</p>
        {components.length > 0 && (
          <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
            {components.length}
          </span>
        )}
      </div>
      <div className="space-y-2 p-3">
        {selectedElementIds.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs"
            onClick={() => setSaveDialogOpen(true)}
          >
            Salvar Selecionados como Componente
          </Button>
        )}
        {components.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
              <Boxes className="size-4" />
            </span>
            <p className="text-xs text-muted-foreground">
              Selecione elementos e salve como componente.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {components.map((comp) => (
              <div
                key={comp.id}
                className="cursor-grab rounded-lg border border-border/70 p-2 text-xs transition-colors hover:border-muted-foreground/40 hover:bg-muted/40"
                draggable
                onDragStart={(e) => handleDragStart(e, comp)}
                onClick={() => {
                  const cx = project.canvas.width / 2 - 100
                  const cy = project.canvas.height / 2 - 50
                  addComponentToCanvas(comp, cx, cy)
                }}
              >
                <div className="flex items-center gap-1.5 font-medium truncate">
                  <Boxes className="size-3 shrink-0 text-muted-foreground" />
                  <span className="truncate">{comp.name}</span>
                </div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">{comp.category}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">Salvar Componente</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Nome</Label>
              <Input
                value={compName}
                onChange={(e) => setCompName(e.target.value)}
                placeholder="Meu Componente"
              />
            </div>
            <div>
              <Label className="text-xs">Categoria</Label>
              <select
                className="w-full h-9 rounded-md border border-input bg-transparent px-3 text-xs"
                value={compCategory}
                onChange={(e) => setCompCategory(e.target.value)}
              >
                <option value="general">Geral</option>
                <option value="card">Card</option>
                <option value="button">Botão</option>
                <option value="text">Texto</option>
                <option value="header">Header</option>
              </select>
            </div>
            <Button size="sm" className="w-full" onClick={handleSave}>
              Salvar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
