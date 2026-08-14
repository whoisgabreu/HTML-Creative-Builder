import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Header } from './Header'
import { SubHeader } from './SubHeader'
import { Toolbar } from '@/components/panels/Toolbar'
import { LayersPanel } from '@/components/panels/LayersPanel'
import { PropertiesPanel } from '@/components/panels/PropertiesPanel'
import { PalettePanel } from '@/components/panels/PalettePanel'
import { FontUploader } from '@/components/panels/FontUploader'
import { ComponentLibrary } from '@/components/panels/ComponentLibrary'
import { FontStyleInjector } from '@/components/FontStyleInjector'
import { CanvasStage } from '@/components/canvas/CanvasStage'
import { CanvasSizeSelector } from '@/components/canvas/CanvasSizeSelector'
import { useEditorStore } from '@/store/useEditorStore'

export function EditorLayout() {
  const { id } = useParams()
  const loadProject = useEditorStore((s) => s.loadProject)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)

  useEffect(() => {
    if (id) loadProject(id)
  }, [id])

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
      const mod = e.ctrlKey || e.metaKey
      if (!mod) return
      const key = e.key.toLowerCase()
      if (isEditableTarget(e.target)) return
      if (key === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if (key === 'y') {
        e.preventDefault()
        redo()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo])

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <FontStyleInjector />
      <Header />
      <SubHeader />
      <Toolbar />
      <CanvasSizeSelector />
      <div className="flex-1 flex overflow-hidden">
        <LayersPanel />
        <CanvasStage />
        <div className="w-72 flex flex-col overflow-y-auto">
          <PropertiesPanel />
          <PalettePanel />
          <ComponentLibrary />
          <FontUploader />
        </div>
      </div>
    </div>
  )
}
