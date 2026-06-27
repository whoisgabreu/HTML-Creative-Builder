import { Button } from '@/components/ui/button'
import { useEditorStore } from '@/store/useEditorStore'
import { v4 as uuidv4 } from 'uuid'
import type { TextElement, ImageElement, ShapeElement, ContainerElement, ButtonElement, PathElement, Element } from '@/types'
import { rectToPath } from '@/lib/pathUtils'

const GRID_SIZES = [5, 10, 15, 20] as const

export function Toolbar() {
  const addElement = useEditorStore((s) => s.addElement)
  const addToContainer = useEditorStore((s) => s.addToContainer)
  const groupElements = useEditorStore((s) => s.groupElements)
  const ungroupElements = useEditorStore((s) => s.ungroupElements)
  const selectedElementIds = useEditorStore((s) => s.selectedElementIds)
  const selectedElementId = useEditorStore((s) => s.selectedElementId)
  const getElement = useEditorStore((s) => s.getElement)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)
  const gridSize = useEditorStore((s) => s.gridSize)
  const setSnapToGrid = useEditorStore((s) => s.setSnapToGrid)
  const setGridSize = useEditorStore((s) => s.setGridSize)

  const addInContainer = (el: Element) => {
    const container = selectedElementId ? getElement(selectedElementId) : null
    if (container?.type === 'container') {
      const c = container as ContainerElement
      el.x = c.x + c.padding + 10
      el.y = c.y + c.padding + 10
    }
    addElement(el)
    if (container?.type === 'container') {
      addToContainer(container.id, el.id)
    }
  }

  const addText = () => {
    const el: TextElement = {
      id: uuidv4(),
      type: 'text',
      x: 100,
      y: 100,
      width: 400,
      height: 80,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      content: 'Digite seu texto',
      fontFamily: 'Inter',
      fontSize: 48,
      fontWeight: 700,
      fontStyle: 'normal',
      color: '#000000',
      textAlign: 'center',
      lineHeight: 1.2,
      letterSpacing: 0,
    }
    addInContainer(el)
  }

  const addImage = () => {
    const el: ImageElement = {
      id: uuidv4(),
      type: 'image',
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      src: 'https://placehold.co/400x400/e2e8f0/64748b?text=Imagem',
      borderRadius: 0,
      vertices: [],
      pathData: '',
    }
    addInContainer(el)
  }

  const addShape = () => {
    const el: ShapeElement = {
      id: uuidv4(),
      type: 'shape',
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      shapeType: 'rect',
      backgroundColor: '#3b82f6',
      borderRadius: 0,
      borderWidth: 0,
      borderColor: '#000000',
      borderStyle: 'solid',
    }
    addInContainer(el)
  }

  const addContainer = () => {
    const el: ContainerElement = {
      id: uuidv4(),
      type: 'container',
      x: 50,
      y: 50,
      width: 500,
      height: 500,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      children: [],
      overflowHidden: false,
      backgroundColor: '#f8fafc',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#e2e8f0',
      borderStyle: 'solid',
      padding: 20,
    }
    addInContainer(el)
  }

  const addPath = () => {
    const r = rectToPath(200, 200)
    const el: PathElement = {
      id: uuidv4(),
      type: 'path',
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      pathData: r.pathData,
      vertices: r.vertices,
      fillColor: '#3b82f6',
      strokeColor: '#000000',
      strokeWidth: 0,
    }
    addInContainer(el)
  }

  const addButton = () => {
    const el: ButtonElement = {
      id: uuidv4(),
      type: 'button',
      x: 100,
      y: 100,
      width: 200,
      height: 60,
      rotation: 0,
      zIndex: 0,
      opacity: 1,
      visible: true,
      locked: false,
      content: 'Clique aqui',
      fontFamily: 'Inter',
      fontSize: 18,
      fontWeight: 600,
      color: '#ffffff',
      backgroundColor: '#3b82f6',
      borderRadius: 8,
      borderWidth: 0,
      borderColor: '#000000',
      borderStyle: 'solid',
      textAlign: 'center',
    }
    addInContainer(el)
  }

  const handleGroup = () => {
    if (selectedElementIds.length > 1) {
      groupElements(selectedElementIds)
    }
  }

  const selectedEl = selectedElementId ? getElement(selectedElementId) : null
  const isGroupSelected = selectedEl?.type === 'group'

  return (
    <div className="flex flex-wrap gap-2 p-4 border-b bg-white">
      <Button variant="outline" size="sm" onClick={addText}>
        + Texto
      </Button>
      <Button variant="outline" size="sm" onClick={addImage}>
        + Imagem
      </Button>
      <Button variant="outline" size="sm" onClick={addShape}>
        + Forma
      </Button>
      <Button variant="outline" size="sm" onClick={addContainer}>
        + Container
      </Button>
      <Button variant="outline" size="sm" onClick={addButton}>
        + Botão
      </Button>
      <Button variant="outline" size="sm" onClick={addPath}>
        + Path
      </Button>

      <div className="w-px h-6 bg-border mx-1 self-center" />

      <Button
        variant="outline"
        size="sm"
        onClick={handleGroup}
        disabled={selectedElementIds.length < 2}
        title="Agrupar elementos selecionados"
      >
        Agrupar
      </Button>
      {isGroupSelected && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => ungroupElements(selectedElementId!)}
        >
          Desagrupar
        </Button>
      )}

      <div className="w-px h-6 bg-border mx-1 self-center" />

      <Button
        variant={snapToGrid ? 'default' : 'outline'}
        size="sm"
        onClick={() => setSnapToGrid(!snapToGrid)}
        title="Snap to Grid"
      >
        Grid
      </Button>

      {snapToGrid && (
        <select
          value={gridSize}
          onChange={(e) => setGridSize(Number(e.target.value))}
          className="h-8 px-2 text-xs border rounded-md bg-white cursor-pointer"
        >
          {GRID_SIZES.map((s) => (
            <option key={s} value={s}>{s}px</option>
          ))}
        </select>
      )}
    </div>
  )
}
