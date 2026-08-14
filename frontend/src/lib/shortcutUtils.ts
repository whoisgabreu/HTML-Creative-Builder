const MOD_KEYS = ['Control', 'Shift', 'Alt', 'Meta'] as const

export function normalizeCombo(e: { ctrlKey: boolean; shiftKey: boolean; altKey: boolean; metaKey: boolean; key: string }): string | null {
  if (MOD_KEYS.includes(e.key as (typeof MOD_KEYS)[number])) return null

  const parts: string[] = []
  if (e.ctrlKey || e.metaKey) parts.push('ctrl')
  if (e.shiftKey) parts.push('shift')
  if (e.altKey) parts.push('alt')

  let key = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase()
  key = key === ' ' ? 'space' : key

  parts.push(key)
  return parts.join('+')
}

const DISPLAY: Record<string, string> = {
  ctrl: 'Ctrl',
  shift: 'Shift',
  alt: 'Alt',
  meta: 'Cmd',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
  escape: 'Esc',
  space: 'Space',
}

export function formatCombo(combo: string | undefined | null): string {
  if (!combo) return '—'
  return combo
    .split('+')
    .map((p) => DISPLAY[p] ?? (p.length === 1 ? p.toUpperCase() : p.charAt(0).toUpperCase() + p.slice(1)))
    .join('+')
}

export function isUsableCombo(combo: string | null): combo is string {
  return !!combo
}

export function findConflicts(
  shortcuts: Record<string, string>,
  exceptId: string,
): string[] {
  const target = shortcuts[exceptId]
  if (!target) return []
  return Object.entries(shortcuts)
    .filter(([id, combo]) => id !== exceptId && combo === target)
    .map(([id]) => id)
}
