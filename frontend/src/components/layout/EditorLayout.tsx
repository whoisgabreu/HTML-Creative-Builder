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

  useEffect(() => {
    if (id) loadProject(id)
  }, [id])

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
