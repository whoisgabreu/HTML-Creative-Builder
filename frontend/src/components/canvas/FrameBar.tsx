import { useState } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CANVAS_PRESETS } from '@/types'
import { Plus, Copy, Trash2, Pencil } from 'lucide-react'
import { toast } from '@/lib/toast'

export function FrameBar() {
  const { project, activeFrameId, setActiveFrame, addFrame, duplicateFrame, removeFrame, renameFrame, setFrameSize, setCanvasSize } = useEditorStore()
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const frames = project.frames ?? []
  const items: { id: string | null; name: string; width: number; height: number }[] = [
    { id: null, name: project.name, width: project.canvas.width, height: project.canvas.height },
    ...frames.map((f) => ({ id: f.id, name: f.name, width: f.width, height: f.height })),
  ]

  const active = items.find((i) => i.id === activeFrameId) ?? items[0]

  const startRename = (id: string | null, name: string) => {
    setRenamingId(id)
    setRenameValue(name)
  }

  const commitRename = () => {
    if (renamingId !== null && renameValue.trim()) {
      renameFrame(renamingId, renameValue.trim())
    }
    setRenamingId(null)
  }

  const handleDelete = () => {
    if (activeFrameId === null || !confirmDelete) return
    removeFrame(activeFrameId)
    setConfirmDelete(false)
    toast.success('Painel excluído.')
  }

  const handleSizeChange = (value: string) => {
    const preset = CANVAS_PRESETS.find((p) => p.value === value)
    if (!preset) return
    if (activeFrameId !== null) {
      setFrameSize(activeFrameId, preset.width, preset.height)
    } else {
      setCanvasSize(preset.value)
    }
  }

  const currentPresetValue = CANVAS_PRESETS.find(
    (p) => p.value !== 'custom' && p.width === active.width && p.height === active.height,
  )?.value
  const sizeValue = currentPresetValue ?? 'custom'

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 px-2 py-1.5 bg-white/80 dark:bg-background/80 backdrop-blur-md border border-border rounded-lg shadow-sm max-w-[70vw]">
      <Button
        size="icon-sm"
        variant="ghost"
        title="Novo painel"
        aria-label="Novo painel"
        onClick={() => { setConfirmDelete(false); addFrame() }}
      >
        <Plus className="size-4" />
      </Button>

      <div className="flex items-center gap-1 overflow-x-auto max-w-[40vw] py-0.5">
        {items.map((item) => {
          const isActive = activeFrameId === item.id
          const isRenaming = renamingId === item.id
          return (
            <div key={item.id ?? 'root'} className="flex items-center gap-0.5 rounded-md border px-1.5 py-0.5 text-xs whitespace-nowrap transition-colors"
              style={{
                borderColor: isActive ? '#3b82f6' : 'var(--border)',
                background: isActive ? 'rgba(59,130,246,0.1)' : 'transparent',
              }}
            >
              <button type="button" className="max-w-32 truncate text-left" onClick={() => setActiveFrame(item.id)} title={item.name}>
                {item.name}
              </button>
              {isRenaming ? (
                <Input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setRenamingId(null) }}
                  className="h-5 w-24 px-1 text-[11px]"
                />
              ) : (
                <button type="button" aria-label={`Renomear ${item.name}`} className="text-muted-foreground hover:text-foreground"
                  onClick={(e) => { e.stopPropagation(); startRename(item.id, item.name) }}>
                  <Pencil className="size-3" />
                </button>
              )}
            </div>
          )
        })}
      </div>

      {activeFrameId !== null && (
        <>
          <Button size="icon-sm" variant="ghost" title="Duplicar painel" aria-label="Duplicar painel" onClick={() => duplicateFrame(activeFrameId)}>
            <Copy className="size-4" />
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            title="Excluir painel"
            aria-label="Excluir painel"
            className={confirmDelete ? 'text-destructive' : 'text-muted-foreground hover:text-destructive'}
            onClick={() => { if (confirmDelete) handleDelete(); else { setConfirmDelete(true); setTimeout(() => setConfirmDelete(false), 2500) } }}
          >
            <Trash2 className="size-4" />
          </Button>
        </>
      )}

      <div className="flex items-center gap-1">
        <select
          aria-label="Tamanho do painel ativo"
          className="h-7 rounded-md border border-input bg-transparent px-1.5 text-xs"
          value={sizeValue}
          onChange={(e) => handleSizeChange(e.target.value)}
        >
          {currentPresetValue === undefined && (
            <option value="custom" disabled>{active.width}×{active.height}px</option>
          )}
          {CANVAS_PRESETS.filter((p) => p.value !== 'custom').map((p) => (
            <option key={p.value} value={p.value}>{p.label} ({p.width}×{p.height})</option>
          ))}
        </select>
      </div>
    </div>
  )
}