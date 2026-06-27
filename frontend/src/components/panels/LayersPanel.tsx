import { useRef, useState, useCallback } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Eye, EyeOff, Lock, Unlock } from 'lucide-react'
import type { Element } from '@/types'

const typeLabels: Record<string, string> = {
  text: 'Texto',
  image: 'Imagem',
  shape: 'Forma',
  container: 'Container',
  button: 'Botão',
  group: 'Grupo',
}

function LayerItem({ element, index, dropIndex, onDragStart, onDragOver, onDragEnd, onDrop }: {
  element: Element
  index: number
  dropIndex: number | null
  onDragStart: (id: string) => void
  onDragOver: (e: React.DragEvent, idx: number) => void
  onDragEnd: () => void
  onDrop: (e: React.DragEvent, idx: number) => void
}) {
  const { selectedElementId, selectElement, updateElement } = useEditorStore()
  const isSelected = selectedElementId === element.id
  const showLineAfter = dropIndex === index + 1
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
    <div>
      {dropIndex === index && (
        <div className="h-0.5 bg-primary rounded-full mx-2" />
      )}
      <div
        draggable
        className={`flex items-center gap-1 px-2 py-1.5 rounded cursor-pointer text-xs hover:bg-accent ${
          isSelected ? 'bg-accent border border-primary' : ''
        } ${!element.visible ? 'opacity-40' : ''}`}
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
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            updateElement(element.id, { visible: !element.visible })
          }}
          className="text-muted-foreground hover:text-foreground shrink-0"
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
          className="text-muted-foreground hover:text-foreground shrink-0"
          title={element.locked ? 'Desbloquear' : 'Bloquear'}
        >
          {element.locked ? <Lock className="size-3" /> : <Unlock className="size-3" />}
        </button>
        {editing ? (
          <input
            ref={inputRef}
            className="flex-1 min-w-0 bg-background border border-primary rounded px-1 py-0.5 text-xs outline-none"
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
            className="flex-1 truncate ml-1 cursor-text"
            onDoubleClick={(e) => { e.stopPropagation(); startEdit() }}
          >
            {displayName}
          </span>
        )}
        <span className="text-[10px] text-muted-foreground w-4 text-right shrink-0">
          {element.zIndex}
        </span>
      </div>
      {showLineAfter && (
        <div className="h-0.5 bg-primary rounded-full mx-2" />
      )}
    </div>
  )
}

export function LayersPanel() {
  const { project, selectedElementId, selectElement, removeElement, bringToFront, sendToBack, reorderLayers } = useEditorStore()
  const dragIdRef = useRef<string | null>(null)
  const [dropIndex, setDropIndex] = useState<number | null>(null)

  const sorted = [...project.elements].sort((a, b) => b.zIndex - a.zIndex)

  const handleDragStart = (id: string) => {
    dragIdRef.current = id
  }

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const y = e.clientY - rect.top
    const insertAfter = y > rect.height / 2
    setDropIndex(insertAfter ? idx + 1 : idx)
  }

  const handleDragEnd = () => {
    dragIdRef.current = null
    setDropIndex(null)
  }

  const handleDrop = (_e: React.DragEvent, dropIdx: number) => {
    const draggedId = dragIdRef.current
    dragIdRef.current = null
    setDropIndex(null)
    if (!draggedId) return

    const currentIndex = sorted.findIndex((el) => el.id === draggedId)
    if (currentIndex === -1) return

    const newOrder = sorted.map((el) => el.id)
    newOrder.splice(currentIndex, 1)
    if (dropIdx > currentIndex) dropIdx--
    newOrder.splice(dropIdx, 0, draggedId)

    if (newOrder.length === project.elements.filter((el) => newOrder.includes(el.id)).length) {
      reorderLayers(newOrder)
    }
  }

  return (
    <Card className="w-60 border-r rounded-none h-full">
      <CardHeader className="py-3 px-4">
        <CardTitle className="text-sm">Camadas</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[calc(100vh-12rem)]">
          <div className="px-2 py-1 space-y-0.5">
            {sorted.length === 0 && (
              <p className="text-xs text-muted-foreground px-2 py-4 text-center">
                Nenhum elemento
              </p>
            )}
            {sorted.map((element, idx) => (
              <LayerItem
                key={element.id}
                element={element}
                index={idx}
                dropIndex={dropIndex}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
                onDrop={handleDrop}
              />
            ))}
          </div>
        </ScrollArea>
        {selectedElementId && (
          <>
            <Separator />
            <div className="p-2 flex gap-1">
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
