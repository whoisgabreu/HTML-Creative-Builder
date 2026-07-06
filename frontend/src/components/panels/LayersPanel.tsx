import { useRef, useState, useCallback } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Eye, EyeOff, Lock, Unlock } from 'lucide-react'
import type { Element } from '@/types'
import { LayerThumbnail } from './LayerThumbnail'

const typeLabels: Record<string, string> = {
  text: 'Texto',
  image: 'Imagem',
  shape: 'Forma',
  container: 'Container',
  button: 'Botão',
  group: 'Grupo',
}

function LayerItem({ element, index, isDragOver, onDragStart, onDragOver, onDragEnd, onDrop }: {
  element: Element
  index: number
  isDragOver: boolean
  onDragStart: (id: string) => void
  onDragOver: (e: React.DragEvent, idx: number) => void
  onDragEnd: () => void
  onDrop: (e: React.DragEvent, idx: number) => void
}) {
  const { selectedElementId, selectElement, updateElement } = useEditorStore()
  const isSelected = selectedElementId === element.id
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const displayName = element.name || typeLabels[element.type] || element.type

  const startEdit = useCallback(() => {
    setEditValue(element.name || displayName)
    setEditing(true)
    requestAnimationFrame(() => inputRef.current?.select())
  }, [element.name, displayName])

  const finishEdit = useCallback(() => {
    const trimmed = editValue.trim()
    if (trimmed && trimmed !== (element.name || '')) {
      updateElement(element.id, { name: trimmed })
    }
    setEditing(false)
  }, [editValue, element.id, element.name, updateElement])

  const cancelEdit = useCallback(() => {
    setEditing(false)
  }, [])

  return (
    <div
      draggable
      className={`rounded-lg border cursor-pointer transition-all overflow-hidden bg-background ${
        isSelected ? 'border-primary ring-1 ring-primary' : 'border-border'
      } ${isDragOver ? 'border-primary ring-2 ring-primary/50' : ''}
      ${!element.visible ? 'opacity-50' : ''}`}
      onClick={() => selectElement(element.id)}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('text/plain', element.id)
        onDragStart(element.id)
      }}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        onDragOver(e, index)
      }}
      onDragEnd={onDragEnd}
      onDrop={(e) => {
        e.preventDefault()
        onDrop(e, index)
      }}
    >
      <div
        className="relative flex items-center justify-center min-h-[80px]"
        style={{
          backgroundImage: 'repeating-conic-gradient(#cbd5e1 0% 25%, #f1f5f9 0% 50%)',
          backgroundSize: '8px 8px',
        }}
      >
        <LayerThumbnail element={element} />
        <div className="absolute top-1 left-1 flex gap-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              updateElement(element.id, { visible: !element.visible })
            }}
            className="bg-background/80 backdrop-blur-sm rounded p-0.5 text-muted-foreground hover:text-foreground"
            title={element.visible ? 'Ocultar' : 'Mostrar'}
          >
            {element.visible ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              updateElement(element.id, { locked: !element.locked })
            }}
            className="bg-background/80 backdrop-blur-sm rounded p-0.5 text-muted-foreground hover:text-foreground"
            title={element.locked ? 'Desbloquear' : 'Bloquear'}
          >
            {element.locked ? <Lock className="size-3" /> : <Unlock className="size-3" />}
          </button>
        </div>
      </div>

      <div className="px-1.5 py-1 space-y-0.5">
        {editing ? (
          <input
            ref={inputRef}
            className="w-full bg-background border border-primary rounded px-1 py-0.5 text-[10px] outline-none"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={finishEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); finishEdit() }
              if (e.key === 'Escape') { e.preventDefault(); cancelEdit() }
            }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span
            className="text-[10px] font-medium truncate block cursor-text"
            onDoubleClick={(e) => { e.stopPropagation(); startEdit() }}
          >
            {displayName}
          </span>
        )}
        <span className="text-[9px] text-muted-foreground">z {element.zIndex}</span>
      </div>
    </div>
  )
}

export function LayersPanel() {
  const { project, selectedElementId, selectElement, removeElement, bringToFront, sendToBack, reorderLayers } = useEditorStore()
  const dragIdRef = useRef<string | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const sorted = [...project.elements].sort((a, b) => b.zIndex - a.zIndex)

  const handleDragStart = (id: string) => {
    dragIdRef.current = id
  }

  const handleDragOver = (_e: React.DragEvent, idx: number) => {
    setDragOverIndex(idx)
  }

  const handleDragEnd = () => {
    dragIdRef.current = null
    setDragOverIndex(null)
  }

  const handleDrop = (_e: React.DragEvent, dropIdx: number) => {
    const draggedId = dragIdRef.current
    dragIdRef.current = null
    setDragOverIndex(null)
    if (!draggedId) return

    const currentIndex = sorted.findIndex((el) => el.id === draggedId)
    if (currentIndex === -1) return

    const newOrder = sorted.map((el) => el.id)
    newOrder.splice(currentIndex, 1)
    const adjustedDrop = dropIdx > currentIndex ? dropIdx - 1 : dropIdx
    newOrder.splice(adjustedDrop, 0, draggedId)

    if (newOrder.length === project.elements.filter((el) => newOrder.includes(el.id)).length) {
      reorderLayers(newOrder)
    }
  }

  return (
    <Card className="w-72 border-r rounded-none h-full flex flex-col">
      <CardHeader className="py-3 px-4 shrink-0">
        <CardTitle className="text-sm">Camadas</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full">
          {sorted.length === 0 ? (
            <p className="text-xs text-muted-foreground px-2 py-8 text-center">
              Nenhum elemento
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 p-2">
              {sorted.map((element, idx) => (
                <LayerItem
                  key={element.id}
                  element={element}
                  index={idx}
                  isDragOver={dragOverIndex === idx}
                  onDragStart={handleDragStart}
                  onDragOver={handleDragOver}
                  onDragEnd={handleDragEnd}
                  onDrop={handleDrop}
                />
              ))}
            </div>
          )}
        </ScrollArea>
        {selectedElementId && (
          <>
            <Separator />
            <div className="p-2 flex gap-1 shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs h-7"
                onClick={() => bringToFront(selectedElementId)}
              >
                Frente
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs h-7"
                onClick={() => sendToBack(selectedElementId)}
              >
                Fundo
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="text-xs h-7 px-2"
                onClick={() => removeElement(selectedElementId)}
              >
                X
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
