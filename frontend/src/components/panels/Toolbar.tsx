import { Button } from '@/components/ui/button'
import { useEditorStore } from '@/store/useEditorStore'

const GRID_SIZES = [5, 10, 15, 20] as const

export function Toolbar() {
  const groupElements = useEditorStore((s) => s.groupElements)
  const ungroupElements = useEditorStore((s) => s.ungroupElements)
  const selectedElementIds = useEditorStore((s) => s.selectedElementIds)
  const selectedElementId = useEditorStore((s) => s.selectedElementId)
  const getElement = useEditorStore((s) => s.getElement)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)
  const gridSize = useEditorStore((s) => s.gridSize)
  const setSnapToGrid = useEditorStore((s) => s.setSnapToGrid)
  const setGridSize = useEditorStore((s) => s.setGridSize)
  const canvasZoom = useEditorStore((s) => s.canvasZoom)
  const zoomIn = useEditorStore((s) => s.zoomIn)
  const zoomOut = useEditorStore((s) => s.zoomOut)
  const zoomToFit = useEditorStore((s) => s.zoomToFit)

  const handleGroup = () => {
    if (selectedElementIds.length > 1) {
      groupElements(selectedElementIds)
    }
  }

  const selectedEl = selectedElementId ? getElement(selectedElementId) : null
  const isGroupSelected = selectedEl?.type === 'group'

  return (
    <div className="flex flex-wrap gap-2 p-4 border-b bg-white">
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

      <div className="w-px h-6 bg-border mx-1 self-center" />

      <Button variant="outline" size="sm" onClick={zoomOut} title="Zoom out">
        −
      </Button>
      <button
        type="button"
        onClick={zoomToFit}
        className="h-8 px-2 text-xs font-medium rounded-md border border-input bg-background hover:bg-muted transition-colors cursor-pointer min-w-[48px]"
        title="Clique para resetar zoom"
      >
        {Math.round(canvasZoom * 100)}%
      </button>
      <Button variant="outline" size="sm" onClick={zoomIn} title="Zoom in">
        +
      </Button>
    </div>
  )
}
