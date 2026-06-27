import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { PALETTES } from '@/data/palettes'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useState } from 'react'

export function PalettePanel() {
  const { project, setProjectPalette, applyPaletteToElement, applyPaletteToProject, selectedElementId } = useEditorStore()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [pendingPalette, setPendingPalette] = useState<typeof PALETTES[0] | null>(null)
  const [open, setOpen] = useState(true)

  const handleSelect = (palette: typeof PALETTES[0]) => {
    setProjectPalette(palette)
    if (selectedElementId) {
      applyPaletteToElement(selectedElementId, palette)
    }
  }

  const handleApplyAll = (palette: typeof PALETTES[0]) => {
    applyPaletteToProject(palette)
    setProjectPalette(palette)
    setDialogOpen(false)
  }

  return (
    <div className="border-b">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
      >
        Paletas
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
      {open && <div className="px-3 pb-4">
        <div className="space-y-2">
          {PALETTES.map((palette) => {
            const isActive = project.palette?.id === palette.id
            return (
              <button
                key={palette.id}
                className={`w-full text-left p-2 rounded border text-xs transition-all cursor-pointer ${
                  isActive ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-primary/50'
                }`}
                onClick={() => handleSelect(palette)}
              >
                <div className="font-medium mb-1.5">{palette.name}</div>
                <div className="flex gap-1">
                  <div
                    className="w-5 h-5 rounded"
                    style={{ backgroundColor: palette.primary }}
                    title="Primária"
                  />
                  <div
                    className="w-5 h-5 rounded"
                    style={{ backgroundColor: palette.secondary }}
                    title="Secundária"
                  />
                  <div
                    className="w-5 h-5 rounded"
                    style={{ backgroundColor: palette.accent }}
                    title="Destaque"
                  />
                  <div
                    className="w-5 h-5 rounded border border-border"
                    style={{ backgroundColor: palette.background }}
                    title="Fundo"
                  />
                  <div
                    className="w-5 h-5 rounded flex items-center justify-center text-[8px] font-bold"
                    style={{ backgroundColor: palette.text, color: palette.text === '#FFFFFF' ? '#000' : '#FFF' }}
                    title="Texto"
                  >
                    T
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {project.palette && (
          <div className="mt-3 space-y-1">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs"
              onClick={() => {
                if (project.palette) {
                  applyPaletteToProject(project.palette)
                }
              }}
            >
              Aplicar a todos os elementos
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-muted-foreground"
              onClick={() => setProjectPalette(null as unknown as typeof PALETTES[0])}
            >
              Remover paleta
            </Button>
          </div>
        )}
      </div>}
    </div>
  )
}
