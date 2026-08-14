import { create } from 'zustand'
import { apiFetch } from '@/lib/api'
import { DEFAULT_SHORTCUTS } from '@/lib/tools'

interface CanvasDefaults {
  snapToGrid: boolean
  gridSize: number
}

interface SettingsState {
  shortcuts: Record<string, string>
  canvas: CanvasDefaults
  loaded: boolean
  saving: boolean
  error: string | null
  load: () => Promise<void>
  updateShortcut: (id: string, combo: string) => void
  setCanvasDefaults: (patch: Partial<CanvasDefaults>) => void
  resetDefaults: () => void
  save: () => Promise<void>
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  shortcuts: { ...DEFAULT_SHORTCUTS },
  canvas: { snapToGrid: false, gridSize: 10 },
  loaded: false,
  saving: false,
  error: null,

  load: async () => {
    try {
      const data = await apiFetch<{ shortcuts?: Record<string, string>; canvas?: Partial<CanvasDefaults> }>('/api/settings')
      set({
        shortcuts: { ...DEFAULT_SHORTCUTS, ...(data?.shortcuts ?? {}) },
        canvas: {
          snapToGrid: data?.canvas?.snapToGrid ?? get().canvas.snapToGrid,
          gridSize: data?.canvas?.gridSize ?? get().canvas.gridSize,
        },
        loaded: true,
        error: null,
      })
    } catch {
      set({ loaded: true, shortcuts: { ...DEFAULT_SHORTCUTS } })
    }
  },

  updateShortcut: (id, combo) =>
    set((state) => ({ shortcuts: { ...state.shortcuts, [id]: combo } })),

  setCanvasDefaults: (patch) =>
    set((state) => ({ canvas: { ...state.canvas, ...patch } })),

  resetDefaults: () =>
    set({ shortcuts: { ...DEFAULT_SHORTCUTS }, canvas: { snapToGrid: false, gridSize: 10 } }),

  save: async () => {
    const state = get()
    set({ saving: true, error: null })
    try {
      await apiFetch('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({
          settings: {
            shortcuts: state.shortcuts,
            canvas: state.canvas,
          },
        }),
      })
      set({ saving: false })
    } catch (err) {
      set({ saving: false, error: err instanceof Error ? err.message : 'Falha ao salvar configurações' })
      throw err
    }
  },
}))
