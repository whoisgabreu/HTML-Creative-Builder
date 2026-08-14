import { useEditorStore } from '@/store/useEditorStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { TOOL_META } from '@/lib/tools'
import { formatCombo } from '@/lib/shortcutUtils'
import { cn } from '@/lib/utils'

export function ToolSwitcher() {
  const tool = useEditorStore((s) => s.tool)
  const setTool = useEditorStore((s) => s.setTool)
  const shortcuts = useSettingsStore((s) => s.shortcuts)

  return (
    <div className="flex items-center gap-0.5 p-0.5 bg-muted rounded-lg" role="group" aria-label="Ferramentas do cursor">
      {TOOL_META.map((t) => {
        const Icon = t.icon
        const shortcut = shortcuts[`tool.${t.id}`]
        const active = tool === t.id
        return (
          <button
            key={t.id}
            type="button"
            className={cn(
              'flex items-center justify-center size-7 rounded-md transition-colors',
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-background hover:text-foreground',
            )}
            onClick={() => setTool(t.id)}
            title={`${t.label}${shortcut ? ` (${formatCombo(shortcut)})` : ''}`}
            aria-pressed={active}
            aria-label={t.label}
          >
            <Icon className="size-4" />
          </button>
        )
      })}
    </div>
  )
}
