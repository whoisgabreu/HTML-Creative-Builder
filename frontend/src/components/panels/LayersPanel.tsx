import { useRef, useState, useCallback, useEffect } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { ChevronRight, ChevronDown, Folder, FolderOpen, Eye, EyeOff, Lock, Unlock, Minus } from 'lucide-react'
import type { Element } from '@/types'
import { LayerThumbnail } from './LayerThumbnail'

const typeLabels: Record<string, string> = {
  text: 'Texto',
  image: 'Imagem',
  shape: 'Forma',
  container: 'Container',
  button: 'Botão',
  group: 'Grupo',
  path: 'Path',
  icon: 'Ícone',
}

function isFolder(el: Element): boolean {
  return el.type === 'container' || el.type === 'group'
}

function folderChildren(elements: Element[], el: Element): Element[] {
  if (!isFolder(el)) return []
  const ids = (el as any).children ?? []
  return elements
    .filter((e) => ids.includes(e.id))
    .sort((a, b) => a.zIndex - b.zIndex)
}

function parentOf(elements: Element[], id: string): Element | undefined {
  return elements.find((el) => isFolder(el) && ((el as any).children ?? []).includes(id))
}

function isAncestorOf(elements: Element[], ancestorId: string, id: string): boolean {
  let current = parentOf(elements, id)
  while (current) {
    if (current.id === ancestorId) return true
    current = parentOf(elements, current.id)
  }
  return false
}

function typeLabel(el: Element): string {
  return typeLabels[el.type] || el.type
}

interface TreeNodeProps {
  element: Element
  depth: number
  hasParent: boolean
  expanded: Set<string>
  toggleExpand: (id: string) => void
  dragIdRef: React.MutableRefObject<string | null>
  dragOverId: string | null
  setDragOverId: (id: string | null) => void
  onNest: (targetId: string, draggedId: string) => void
  onReorder: (targetId: string, draggedId: string) => void
}

function TreeNode({ element, depth, hasParent, expanded, toggleExpand, dragIdRef, dragOverId, setDragOverId, onNest, onReorder }: TreeNodeProps) {
  const { selectedElementId, selectElement, updateElement, removeFromAnyParent } = useEditorStore()
  const isSelected = selectedElementId === element.id
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const displayName = element.name || typeLabel(element)
  const folder = isFolder(element)
  const isOpen = expanded.has(element.id)
  const children = folderChildren(useEditorStore((s) => s.project.elements), element)
  const isDragOver = dragOverId === element.id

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

  return (
    <div>
      <div
        draggable
        className={`flex items-center gap-1 rounded-md px-1.5 py-1 border cursor-pointer transition-all ${
          isSelected ? 'border-primary ring-1 ring-primary bg-primary/5' : 'border-transparent'
        } ${isDragOver ? 'border-primary ring-2 ring-primary/50 bg-primary/10' : ''} ${
          !element.visible ? 'opacity-50' : ''
        }`}
        style={{ paddingLeft: 6 + depth * 16 }}
        onClick={() => selectElement(element.id)}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = 'move'
          e.dataTransfer.setData('text/plain', element.id)
          dragIdRef.current = element.id
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.dataTransfer.dropEffect = 'move'
          setDragOverId(element.id)
        }}
        onDragEnd={() => setDragOverId(null)}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setDragOverId(null)
          const draggedId = dragIdRef.current
          if (!draggedId || draggedId === element.id) return
          if (folder) {
            onNest(element.id, draggedId)
          } else {
            onReorder(element.id, draggedId)
          }
        }}
      >
        <button
          type="button"
          className={`shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground ${folder ? '' : 'invisible'}`}
          onClick={(e) => {
            e.stopPropagation()
            toggleExpand(element.id)
          }}
          title={isOpen ? 'Recolher' : 'Expandir'}
        >
          {isOpen ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
        </button>
        {folder ? (
          <span className="shrink-0 text-muted-foreground">
            {isOpen ? <FolderOpen className="size-3.5" /> : <Folder className="size-3.5" />}
          </span>
        ) : (
          <LayerThumbnail element={element} size={36} className="shrink-0 rounded border border-border" />
        )}
        <div className="flex-1 min-w-0">
          {editing ? (
            <input
              ref={inputRef}
              className="w-full bg-background border border-primary rounded px-1 py-0.5 text-[10px] outline-none"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={finishEdit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); finishEdit() }
                if (e.key === 'Escape') { e.preventDefault(); setEditing(false) }
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <div
              className="text-[10px] font-medium truncate cursor-text leading-tight"
              onDoubleClick={(e) => { e.stopPropagation(); startEdit() }}
            >
              {displayName}
            </div>
          )}
          <div className="text-[9px] text-muted-foreground leading-tight">z {element.zIndex}</div>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            updateElement(element.id, { visible: !element.visible })
          }}
          className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground"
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
          className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground"
          title={element.locked ? 'Desbloquear' : 'Bloquear'}
        >
          {element.locked ? <Lock className="size-3" /> : <Unlock className="size-3" />}
        </button>
        {hasParent && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              removeFromAnyParent(element.id)
            }}
            className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground"
            title="Tirar do container"
          >
            <Minus className="size-3" />
          </button>
        )}
      </div>
      {folder && isOpen && children.length > 0 && (
        <div>
          {children.map((child) => (
            <TreeNode
              key={child.id}
              element={child}
              depth={depth + 1}
              hasParent
              expanded={expanded}
              toggleExpand={toggleExpand}
              dragIdRef={dragIdRef}
              dragOverId={dragOverId}
              setDragOverId={setDragOverId}
              onNest={onNest}
              onReorder={onReorder}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export function LayersPanel() {
  const { project, selectedElementId, removeElement, bringToFront, sendToBack, nestElement, reorderScope } = useEditorStore()
  const dragIdRef = useRef<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    return new Set(project.elements.filter(isFolder).map((el) => el.id))
  })

  useEffect(() => {
    setExpanded((prev) => {
      if (!selectedElementId) return prev
      const next = new Set(prev)
      const ancestors: string[] = []
      let cur = parentOf(project.elements, selectedElementId)
      while (cur) {
        ancestors.push(cur.id)
        cur = parentOf(project.elements, cur.id)
      }
      ancestors.forEach((id) => next.add(id))
      return next.size !== prev.size ? next : prev
    })
  }, [selectedElementId, project.elements])

  const toggleExpand = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const handleNest = useCallback((targetId: string, draggedId: string) => {
    const elements = useEditorStore.getState().project.elements
    const dragged = elements.find((el) => el.id === draggedId)
    if (!dragged) return
    if (isAncestorOf(elements, draggedId, targetId)) return
    nestElement(targetId, draggedId)
  }, [nestElement])

  const handleReorder = useCallback((targetId: string, draggedId: string) => {
    const state = useEditorStore.getState()
    const elements = state.project.elements
    const dragged = elements.find((el) => el.id === draggedId)
    const target = elements.find((el) => el.id === targetId)
    if (!dragged || !target) return
    if (isAncestorOf(elements, draggedId, targetId)) return

    const scopeId = parentOf(elements, targetId)?.id ?? null
    const scopeEls = elements
      .filter((el) => (parentOf(elements, el.id)?.id ?? null) === scopeId)
      .sort((a, b) => b.zIndex - a.zIndex)

    const order = scopeEls.map((el) => el.id)
    const fromIdx = order.indexOf(draggedId)
    const toIdx = order.indexOf(targetId)
    if (fromIdx === -1 || toIdx === -1) return
    order.splice(fromIdx, 1)
    order.splice(toIdx, 0, draggedId)
    reorderScope(scopeId, order)
  }, [reorderScope])

  const roots = project.elements.filter((el) => !parentOf(project.elements, el.id)).sort((a, b) => b.zIndex - a.zIndex)

  return (
    <Card className="w-72 border-r rounded-none h-full flex flex-col">
      <CardHeader className="py-3 px-4 shrink-0">
        <CardTitle className="text-sm">Camadas</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full">
          {roots.length === 0 ? (
            <p className="text-xs text-muted-foreground px-2 py-8 text-center">
              Nenhum elemento
            </p>
          ) : (
            <div className="p-2 space-y-0.5">
              {roots.map((element) => (
                <TreeNode
                  key={element.id}
                  element={element}
                  depth={0}
                  hasParent={false}
                  expanded={expanded}
                  toggleExpand={toggleExpand}
                  dragIdRef={dragIdRef}
                  dragOverId={dragOverId}
                  setDragOverId={setDragOverId}
                  onNest={handleNest}
                  onReorder={handleReorder}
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
