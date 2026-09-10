import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useSettingsStore } from '@/store/useSettingsStore'
import { TOOL_META, ACTION_DEFS } from '@/lib/tools'
import { normalizeCombo, formatCombo, findConflicts } from '@/lib/shortcutUtils'

const GRID_SIZES = [5, 10, 15, 20] as const

function labelForId(id: string): string {
  const tool = TOOL_META.find((t) => `tool.${t.id}` === id)
  if (tool) return tool.label
  const action = ACTION_DEFS.find((a) => a.id === id)
  if (action) return action.label
  return id
}

function ShortcutRow({ id }: { id: string }) {
  const shortcut = useSettingsStore((s) => s.shortcuts[id] ?? '')
  const allShortcuts = useSettingsStore((s) => s.shortcuts)
  const updateShortcut = useSettingsStore((s) => s.updateShortcut)
  const [recording, setRecording] = useState(false)

  const conflicts = findConflicts(allShortcuts, id)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.key === 'Escape') {
      setRecording(false)
      return
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      updateShortcut(id, '')
      setRecording(false)
      return
    }
    const combo = normalizeCombo(e)
    if (!combo) return
    updateShortcut(id, combo)
    setRecording(false)
  }

  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-sm flex-1">{labelForId(id)}</span>
      {conflicts.length > 0 && (
        <span className="text-xs text-destructive">
          Conflito com {conflicts.map(labelForId).join(', ')}
        </span>
      )}
      {recording ? (
        <Input
          autoFocus
          className="w-32 h-7 text-xs text-center"
          placeholder="Pressione tecla..."
          onKeyDown={handleKeyDown}
          onBlur={() => setRecording(false)}
          readOnly
        />
      ) : (
        <button
          type="button"
          className="min-w-24 h-7 px-2 text-xs font-mono rounded-md border border-border bg-background hover:bg-muted transition-colors flex items-center justify-center gap-1"
          onClick={() => setRecording(true)}
          title="Clique para alterar o atalho (Esc cancela, Backspace remove)"
        >
          <span className={shortcut ? '' : 'text-muted-foreground'}>
            {formatCombo(shortcut)}
          </span>
        </button>
      )}
    </div>
  )
}

export function CanvasSettingsDialog({ open, onOpenChange }: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const canvas = useSettingsStore((s) => s.canvas)
  const setCanvasDefaults = useSettingsStore((s) => s.setCanvasDefaults)
  const resetDefaults = useSettingsStore((s) => s.resetDefaults)
  const save = useSettingsStore((s) => s.save)
  const saving = useSettingsStore((s) => s.saving)
  const error = useSettingsStore((s) => s.error)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    try {
      await save()
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
      onOpenChange(false)
    } catch {
      /* erro exibido no dialog */
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-sm">Configurações do Canvas</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <section>
            <h3 className="text-xs font-semibold text-muted-foreground mb-1">Ferramentas</h3>
            <div className="divide-y divide-border">
              {TOOL_META.map((t) => (
                <ShortcutRow key={t.id} id={`tool.${t.id}`} />
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-muted-foreground mb-1">Ações</h3>
            <div className="divide-y divide-border">
              {ACTION_DEFS.map((a) => (
                <ShortcutRow key={a.id} id={a.id} />
              ))}
            </div>
          </section>

          <section className="space-y-3 pt-2 border-t border-border">
            <h3 className="text-xs font-semibold text-muted-foreground">Canvas</h3>
            <div className="flex items-center justify-between">
              <Label htmlFor="snap-default" className="text-sm">Snap to grid por padrão</Label>
              <Switch
                checked={canvas.snapToGrid}
                onCheckedChange={(v) => setCanvasDefaults({ snapToGrid: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="grid-default" className="text-sm">Tamanho do grid</Label>
              <select
                id="grid-default"
                className="h-8 px-2 text-xs border rounded-md bg-white dark:bg-muted cursor-pointer"
                value={canvas.gridSize}
                onChange={(e) => setCanvasDefaults({ gridSize: Number(e.target.value) })}
              >
                {GRID_SIZES.map((s) => (
                  <option key={s} value={s}>{s}px</option>
                ))}
              </select>
            </div>
            <p className="text-xs text-muted-foreground">
              Esses valores são aplicados como padrão ao abrir um criativo. Os atalhos entram em vigor
              imediatamente.
            </p>
          </section>

          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => resetDefaults()}
            disabled={saving}
          >
            Restaurar padrão
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving ? 'Salvando…' : saved ? 'Salvo ✓' : 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
