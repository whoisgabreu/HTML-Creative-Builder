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

export function ComponentLibrary() {
  const {
    components,
    loadComponents,
    saveAsComponent,
    addComponentToCanvas,
    selectedElementIds,
    project,
  } = useEditorStore()
  const [open, setOpen] = useState(true)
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
    <div className="border-b">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
      >
        Componentes
        <svg
          className={`h-4 w-4 transition-transform text-muted-foreground ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="px-3 pb-4 space-y-2">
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
          <div className="grid grid-cols-2 gap-1">
            {components.map((comp) => (
              <div
                key={comp.id}
                className="border rounded p-2 text-xs cursor-grab hover:bg-muted transition-colors"
                draggable
                onDragStart={(e) => handleDragStart(e, comp)}
                onClick={() => {
                  const cx = project.canvas.width / 2 - 100
                  const cy = project.canvas.height / 2 - 50
                  addComponentToCanvas(comp, cx, cy)
                }}
              >
                <div className="font-medium truncate">{comp.name}</div>
                <div className="text-[10px] text-muted-foreground">{comp.category}</div>
              </div>
            ))}
          </div>
          {components.length === 0 && (
            <p className="text-[10px] text-muted-foreground">
              Selecione elementos e salve como componente.
            </p>
          )}
        </div>
      )}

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
