import type { ToolMode } from '@/types'
import {
  MousePointer2,
  Move,
  Maximize,
  RotateCw,
  Hand,
  Type,
  PenTool,
  Ruler,
} from 'lucide-react'

export type ShortcutActionId =
  | `tool.${ToolMode}`
  | 'action.undo'
  | 'action.redo'
  | 'action.delete'
  | 'action.group'
  | 'action.ungroup'
  | 'action.deselect'
  | 'action.save'
  | 'action.copy'
  | 'action.paste'
  | 'action.duplicate'
  | 'action.cut'
  | 'action.selectAll'
  | 'action.toggleLock'

export interface ToolMeta {
  id: ToolMode
  label: string
  icon: typeof MousePointer2
  shortcut: string
}

export const TOOL_META: ToolMeta[] = [
  { id: 'select', label: 'Seleção', icon: MousePointer2, shortcut: 'v' },
  { id: 'move', label: 'Mover', icon: Move, shortcut: 'm' },
  { id: 'resize', label: 'Redimensionar', icon: Maximize, shortcut: 'r' },
  { id: 'rotate', label: 'Rotacionar', icon: RotateCw, shortcut: 'o' },
  { id: 'hand', label: 'Mão', icon: Hand, shortcut: 'h' },
  { id: 'text', label: 'Texto', icon: Type, shortcut: 't' },
  { id: 'path', label: 'Path', icon: PenTool, shortcut: 'p' },
  { id: 'ruler', label: 'Régua', icon: Ruler, shortcut: 'l' },
]

export interface ActionDef {
  id: ShortcutActionId
  label: string
  shortcut: string
}

export const ACTION_DEFS: ActionDef[] = [
  { id: 'action.save', label: 'Salvar projeto', shortcut: 'ctrl+s' },
  { id: 'action.undo', label: 'Desfazer', shortcut: 'ctrl+z' },
  { id: 'action.redo', label: 'Refazer', shortcut: 'ctrl+shift+z' },
  { id: 'action.copy', label: 'Copiar', shortcut: 'ctrl+c' },
  { id: 'action.paste', label: 'Colar', shortcut: 'ctrl+v' },
  { id: 'action.cut', label: 'Recortar', shortcut: 'ctrl+x' },
  { id: 'action.duplicate', label: 'Duplicar', shortcut: 'ctrl+d' },
  { id: 'action.selectAll', label: 'Selecionar tudo', shortcut: 'ctrl+a' },
  { id: 'action.toggleLock', label: 'Bloquear/Desbloquear', shortcut: 'ctrl+shift+l' },
  { id: 'action.delete', label: 'Apagar elemento', shortcut: 'delete' },
  { id: 'action.group', label: 'Agrupar', shortcut: 'ctrl+g' },
  { id: 'action.ungroup', label: 'Desagrupar', shortcut: 'ctrl+shift+g' },
  { id: 'action.deselect', label: 'Limpar seleção', shortcut: 'escape' },
]

export const DEFAULT_SHORTCUTS: Record<string, string> = {
  ...Object.fromEntries(TOOL_META.map((t) => [`tool.${t.id}`, t.shortcut])),
  ...Object.fromEntries(ACTION_DEFS.map((a) => [a.id, a.shortcut])),
}
