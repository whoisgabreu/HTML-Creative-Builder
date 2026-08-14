import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Header } from './Header'
import { SubHeader } from './SubHeader'
import { Toolbar } from '@/components/panels/Toolbar'
import { LayersPanel } from '@/components/panels/LayersPanel'
import { PropertiesPanel } from '@/components/panels/PropertiesPanel'
import { FontUploader } from '@/components/panels/FontUploader'
import { ComponentLibrary } from '@/components/panels/ComponentLibrary'
import { FontStyleInjector } from '@/components/FontStyleInjector'
import { GoogleFontsLoader } from '@/components/GoogleFontsLoader'
import { CanvasStage } from '@/components/canvas/CanvasStage'
import { CanvasSizeSelector } from '@/components/canvas/CanvasSizeSelector'
import { useEditorStore } from '@/store/useEditorStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { TOOL_META } from '@/lib/tools'
import { normalizeCombo } from '@/lib/shortcutUtils'

export function EditorLayout() {
  const { id } = useParams()
  const loadProject = useEditorStore((s) => s.loadProject)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)

  useEffect(() => {
    if (id) loadProject(id)
  }, [id])

  useEffect(() => {
    let cancelled = false
    void useSettingsStore.getState().load().then(() => {
      if (cancelled) return
      const { canvas } = useSettingsStore.getState()
      useEditorStore.setState({ snapToGrid: canvas.snapToGrid, gridSize: canvas.gridSize })
    })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const isEditableTarget = (target: EventTarget | null) => {
      const el = target as HTMLElement | null
      if (!el) return false
      return (
        el.isContentEditable ||
        el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.tagName === 'SELECT'
      )
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return
      const combo = normalizeCombo(e)
      if (!combo) return

      const shortcuts = useSettingsStore.getState().shortcuts
      const state = useEditorStore.getState()

      const toolMeta = TOOL_META.find((t) => shortcuts[`tool.${t.id}`] === combo)
      if (toolMeta) {
        e.preventDefault()
        state.setTool(toolMeta.id)
        return
      }

      if (shortcuts['action.undo'] === combo) {
        e.preventDefault()
        state.undo()
        return
      }
      if (shortcuts['action.redo'] === combo) {
        e.preventDefault()
        state.redo()
        return
      }
      if (shortcuts['action.deselect'] === combo) {
        e.preventDefault()
        state.selectElement(null)
        return
      }
      if (shortcuts['action.delete'] === combo && state.selectedElementId) {
        e.preventDefault()
        state.removeElement(state.selectedElementId)
        return
      }
      if (shortcuts['action.group'] === combo && state.selectedElementIds.length > 1) {
        e.preventDefault()
        state.groupElements(state.selectedElementIds)
        return
      }
      if (shortcuts['action.ungroup'] === combo) {
        const el = state.selectedElementId ? state.getElement(state.selectedElementId) : null
        if (el?.type === 'group') {
          e.preventDefault()
          state.ungroupElements(el.id)
          return
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo])

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <FontStyleInjector />
      <GoogleFontsLoader />
      <Header />
      <SubHeader />
      <Toolbar />
      <CanvasSizeSelector />
      <div className="flex-1 flex overflow-hidden">
        <LayersPanel />
        <CanvasStage />
        <div className="w-72 flex flex-col overflow-y-auto">
          <PropertiesPanel />
          <ComponentLibrary />
          <FontUploader />
        </div>
      </div>
    </div>
  )
}
