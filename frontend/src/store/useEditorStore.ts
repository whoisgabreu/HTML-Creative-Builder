import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import type {
  Project,
  Element,
  ElementType,
  ShapeElement,
  ContainerElement,
  GroupElement,
  PathElement,
  CanvasPreset,
  Canvas,
  CustomFont,
  TextPreset,
  ButtonPreset,
  ShadowPreset,
  Template,
  Component,
  Vertex,
  ToolMode,
  Frame,
} from '@/types'
import type { GuideLine } from '@/lib/utils'
import type { GuideConfig } from '@/types'
import { shapeToPath, rectToPath } from '@/lib/pathUtils'
import { CANVAS_PRESETS } from '@/types'
import { apiFetch } from '@/lib/api'
import { toast } from '@/lib/toast'
import { getElementTypeLabel } from '@/lib/elementLabels'

function migrateElementShadows(el: Record<string, unknown>): Record<string, unknown> {
  if (el.shadowColor !== undefined || el.shadowBlur !== undefined) {
    return {
      ...el,
      shadows: [{
        color: (el.shadowColor as string) ?? '#000000',
        blur: (el.shadowBlur as number) ?? 0,
        offsetX: (el.shadowOffsetX as number) ?? 0,
        offsetY: (el.shadowOffsetY as number) ?? 0,
        inset: (el.shadowInset as boolean) ?? false,
        spread: (el.shadowSpread as number) ?? 0,
      }],
    }
  }
  return el
}

function normalizeElement(el: any): Element {
  if (el.type === 'container' || el.type === 'group' || el.type === 'pasta') {
    el.children = el.children ?? []
  }
  if (el.type === 'container') {
    el.overflowHidden = el.overflowHidden ?? false
    el.borderRadius = el.borderRadius ?? 0
    el.borderColor = el.borderColor ?? '#000000'
    el.borderStyle = el.borderStyle ?? 'solid'
  }
  if (el.type === 'pasta') {
    el.overflowHidden = el.overflowHidden ?? false
    el.borderRadius = el.borderRadius ?? 8
    el.borderColor = el.borderColor ?? '#94a3b8'
    el.borderStyle = el.borderStyle ?? 'dashed'
    el.padding = el.padding ?? 16
    el.backgroundColor = el.backgroundColor ?? 'rgba(200, 200, 200, 0.15)'
  }
  return el as Element
}

function serializeElements(elements: Element[]): Element[] {
  return elements.map((el) => {
    const copy = { ...el } as Record<string, unknown>
    delete copy._newVertexIdx
    return copy as unknown as Element
  })
}

interface EditorState {  project: Project
  selectedElementId: string | null
  selectedElementIds: string[]
  tool: ToolMode
  snapToGrid: boolean
  gridSize: number
  alignmentGuides: GuideLine[]

  // Ruler
  rulerStart: { x: number; y: number } | null
  rulerEnd: { x: number; y: number } | null
  setRuler: (start: { x: number; y: number } | null, end: { x: number; y: number } | null) => void

  // Guide layout
  guideConfig: GuideConfig
  setGuideConfig: (config: Partial<GuideConfig>) => void

  customFonts: CustomFont[]
  multiSelectMode: boolean
  canvasZoom: number
  canvasPanX: number
  canvasPanY: number
  hoverContainerId: string | null
  projects: Project[]
  templates: Template[]
  components: Component[]
  clipboard: Element[]
  activeFrameId: string | null

  setProject: (project: Project) => void
  setCanvasSize: (preset: CanvasPreset, customWidth?: number, customHeight?: number) => void
  setProjectName: (name: string) => void

  // Frame actions
  addFrame: (width?: number, height?: number) => void
  duplicateFrame: (frameId: string) => void
  removeFrame: (frameId: string) => void
  renameFrame: (frameId: string, name: string) => void
  setFrameSize: (frameId: string, width: number, height: number) => void
  setActiveFrame: (frameId: string | null) => void
  elementsInFrame: (frameId: string | null) => Element[]

  addElement: (element: Element) => void
  addElements: (elements: Element[]) => void
  updateElement: (id: string, updates: Partial<Element>) => void
  removeElement: (id: string) => void

  copySelection: () => void
  pasteClipboard: () => void
  duplicateSelection: () => void
  nudgeSelected: (dx: number, dy: number) => void
  toggleLockSelected: () => void
  selectAll: () => void

  moveElement: (id: string, x: number, y: number) => void
  moveElements: (ids: string[], anchorId: string, newX: number, newY: number) => void
  resizeElement: (id: string, width: number, height: number) => void
  rotateElement: (id: string, rotation: number) => void

  reorderLayer: (id: string, newZIndex: number) => void
  bringToFront: (id: string) => void
  sendToBack: (id: string) => void

  selectElement: (id: string | null) => void
  toggleMultiSelect: (id: string) => void
  clearMultiSelect: () => void
  setTool: (tool: ToolMode) => void
  setSnapToGrid: (enabled: boolean) => void
  setGridSize: (size: number) => void
  setAlignmentGuides: (guides: GuideLine[]) => void
  setCanvasZoom: (zoom: number) => void
  zoomIn: () => void
  zoomOut: () => void
  zoomToFit: () => void
  setCanvasPan: (x: number, y: number) => void
  setHoverContainer: (id: string | null) => void

  // Group actions
  groupElements: (childIds: string[]) => string
  ungroupElements: (groupId: string) => void

  reorderLayers: (orderedIds: string[]) => void

  // Container actions
  addToContainer: (containerId: string, elementId: string) => void
  removeFromContainer: (containerId: string, elementId: string) => void

  // Pasta actions
  addPasta: (x: number, y: number, width: number, height: number) => void
  addToPasta: (pastaId: string, elementId: string) => void

  // Clip actions
  applyClipSource: (targetId: string, sourceId: string) => void
  removeClip: (targetId: string) => void
  createClipShape: (targetId: string) => void

  // Path actions
  convertToPath: (id: string) => void

  // Presets
  applyTextPreset: (elementId: string, preset: TextPreset) => void
  applyButtonPreset: (elementId: string, preset: ButtonPreset) => void
  applyShadowPreset: (elementId: string, preset: ShadowPreset) => void

  // Fonts
  addCustomFont: (font: CustomFont) => void
  removeCustomFont: (fontId: string) => void

  // API actions
  loadProjects: () => Promise<void>
  loadProject: (id: string) => Promise<void>
  saveProject: () => Promise<void>
  saveCover: () => Promise<void>
  createProject: (canvas?: { width: number; height: number }) => Promise<string>
  deleteProject: (id: string) => Promise<void>
  loadTemplates: () => Promise<void>
  saveAsTemplate: (name: string, category: string) => Promise<void>
  applyTemplate: (template: Template) => Promise<string>
  deleteTemplate: (id: string) => Promise<void>
  loadComponents: () => Promise<void>
  saveAsComponent: (name: string, category: string, elementIds: string[]) => Promise<void>
  addComponentToCanvas: (component: Component, x: number, y: number) => void

  // Getters
  getElement: (id: string) => Element | undefined
  getSelectedElement: () => Element | undefined
  getSelectedElements: () => Element[]
  getSortedElements: () => Element[]

  // Save / history state
  isSaving: boolean
  isDirty: boolean
  isPersisted: boolean
  undoStack: Project[]
  redoStack: Project[]

  undo: () => void
  redo: () => void
}

function getNextZIndex(elements: Element[]): number {
  if (elements.length === 0) return 1
  return Math.max(...elements.map((e) => e.zIndex)) + 1
}

function getGroupChildren(elements: Element[], groupId: string): string[] {
  const group = elements.find((e) => e.id === groupId)
  if (group?.type === 'group') {
    return (group as GroupElement).children
  }
  return []
}

function getContainerChildren(elements: Element[], containerId: string): string[] {
  const container = elements.find((e) => e.id === containerId)
  if (container?.type === 'container') {
    return (container as any).children ?? []
  }
  return []
}

function getPastaChildren(elements: Element[], pastaId: string): string[] {
  const pasta = elements.find((e) => e.id === pastaId)
  if (pasta?.type === 'pasta') {
    return (pasta as any).children ?? []
  }
  return []
}

function getAllChildIds(elements: Element[], parentId: string): string[] {
  const groupChildren = getGroupChildren(elements, parentId)
  const containerChildren = getContainerChildren(elements, parentId)
  const pastaChildren = getPastaChildren(elements, parentId)
  return [...groupChildren, ...containerChildren, ...pastaChildren]
}

function generateDefaultName(type: ElementType, elements: Element[]): string {
  const base = getElementTypeLabel(type)
  const count = elements.filter((el) => el.type === type).length + 1
  return `${base} ${count}`
}

function cloneElementsWithIds(
  elements: Element[],
  offsetX = 0,
  offsetY = 0,
  suffix?: string,
): Element[] {
  const idMap: Record<string, string> = {}
  const cloned = elements.map((el) => {
    const newId = uuidv4()
    idMap[el.id] = newId
    return { ...el, id: newId, name: suffix ? `${el.name} ${suffix}` : el.name } as Element
  })
  return cloned.map((el) => {
    const positioned = { ...el, x: el.x + offsetX, y: el.y + offsetY } as Element
    if (el.type === 'container' || el.type === 'group' || el.type === 'pasta') {
      const children = (el.children ?? []).map((cid: string) => idMap[cid] || cid)
      return { ...positioned, children } as Element
    }
    return positioned
  })
}

const FRAME_GAP = 80
const FRAME_MAX_ROW_WIDTH = 4800

function layoutFrames(frames: Frame[], root: Canvas): Frame[] {
  if (frames.length === 0) return frames
  let cursorX = root.width + FRAME_GAP
  let cursorY = 0
  let rowHeight = root.height
  return frames.map((f) => {
    if (cursorX > 0 && cursorX + f.width > FRAME_MAX_ROW_WIDTH) {
      cursorX = 0
      cursorY += rowHeight + FRAME_GAP
      rowHeight = 0
    }
    const positioned = { ...f, x: cursorX, y: cursorY }
    cursorX += f.width + FRAME_GAP
    rowHeight = Math.max(rowHeight, f.height)
    return positioned
  })
}

export const useEditorStore = create<EditorState>((set, get) => ({
  project: {
    id: uuidv4(),
    name: 'Meu Criativo',
    canvas: { width: 1080, height: 1080 },
    elements: [],
  },
  selectedElementId: null,
  selectedElementIds: [],
  tool: 'select',
  snapToGrid: false,
  gridSize: 10,
  alignmentGuides: [],

  rulerStart: null,
  rulerEnd: null,
  setRuler: (start, end) => set({ rulerStart: start, rulerEnd: end }),

  guideConfig: {
    enabled: false,
    color: '#00ffff',
    columns: { enabled: true, count: 4, width: 0, gutter: 20, centered: false },
    rows: { enabled: true, count: 3, height: 0, gutter: 20 },
    margins: { enabled: false, top: 0, left: 0, bottom: 0, right: 0 },
    clearExisting: false,
    preview: true,
  },
  setGuideConfig: (config) => set((state) => ({
    guideConfig: { ...state.guideConfig, ...config },
  })),
  customFonts: [],
  multiSelectMode: false,
  projects: [],
  templates: [],
  components: [],
  clipboard: [],
  activeFrameId: null,
  canvasZoom: 1,
  canvasPanX: 0,
  canvasPanY: 0,
  hoverContainerId: null,
  isSaving: false,
  isDirty: false,
  isPersisted: false,
  undoStack: [],
  redoStack: [],

  setProject: (project) => {
    resetHistory({ isPersisted: false, isDirty: true })
    set({
      project: {
        ...project,
        elements: project.elements.map((el: any) => normalizeElement(migrateElementShadows(el)) as Element),
      },
    })
  },

  setCanvasSize: (preset, customWidth, customHeight) => {
    pushUndoSnapshot()
    const option = CANVAS_PRESETS.find((p) => p.value === preset)
    const size = preset === 'custom' && customWidth && customHeight
      ? { width: customWidth, height: customHeight }
      : option
        ? { width: option.width, height: option.height }
        : null
    if (!size) return
    const { activeFrameId } = get()
    set((state) => {
      if (activeFrameId) {
        const frames = layoutFrames(
          (state.project.frames ?? []).map((f) => (f.id === activeFrameId ? { ...f, ...size } : f)),
          state.project.canvas,
        )
        return { project: { ...state.project, frames } }
      }
      return { project: { ...state.project, canvas: size } }
    })
  },

  setProjectName: (name) => {
    pushUndoSnapshot()
    set((state) => ({
      project: { ...state.project, name },
    }))
  },

  // === FRAME ACTIONS ===

  addFrame: (width, height) => {
    pushUndoSnapshot()
    set((state) => {
      const frames = state.project.frames ?? []
      const w = width ?? state.project.canvas.width
      const h = height ?? state.project.canvas.height
      const newFrame: Frame = {
        id: uuidv4(),
        name: `Painel ${frames.length + 1}`,
        x: 0,
        y: 0,
        width: w,
        height: h,
      }
      const laid = layoutFrames([...frames, newFrame], state.project.canvas)
      return {
        project: { ...state.project, frames: laid },
        activeFrameId: newFrame.id,
        selectedElementId: null,
        selectedElementIds: [],
      }
    })
  },

  duplicateFrame: (frameId) => {
    pushUndoSnapshot()
    set((state) => {
      const frames = state.project.frames ?? []
      const source = frames.find((f) => f.id === frameId)
      if (!source) return state
      const newFrameId = uuidv4()
      const sourceElements = state.project.elements.filter((el) => el.frameId === frameId)
      const cloned = cloneElementsWithIds(sourceElements).map((el) => ({ ...el, frameId: newFrameId }))
      const newFrame: Frame = {
        ...source,
        id: newFrameId,
        name: `${source.name} cópia`,
        x: 0,
        y: 0,
      }
      const laid = layoutFrames([...frames, newFrame], state.project.canvas)
      return {
        project: {
          ...state.project,
          frames: laid,
          elements: [...state.project.elements, ...cloned],
        },
        activeFrameId: newFrameId,
        selectedElementId: null,
        selectedElementIds: [],
      }
    })
  },

  removeFrame: (frameId) => {
    pushUndoSnapshot()
    set((state) => {
      const frames = (state.project.frames ?? []).filter((f) => f.id !== frameId)
      const elements = state.project.elements.filter((el) => el.frameId !== frameId)
      const laid = layoutFrames(frames, state.project.canvas)
      const active = state.activeFrameId === frameId ? null : state.activeFrameId
      return {
        project: { ...state.project, frames: laid, elements },
        activeFrameId: active,
        selectedElementId: null,
        selectedElementIds: [],
      }
    })
  },

  renameFrame: (frameId, name) => {
    set((state) => ({
      project: {
        ...state.project,
        frames: (state.project.frames ?? []).map((f) => (f.id === frameId ? { ...f, name } : f)),
      },
    }))
  },

  setFrameSize: (frameId, width, height) => {
    pushUndoSnapshot()
    set((state) => {
      const frames = layoutFrames(
        (state.project.frames ?? []).map((f) =>
          f.id === frameId ? { ...f, width: Math.max(16, width), height: Math.max(16, height) } : f,
        ),
        state.project.canvas,
      )
      return { project: { ...state.project, frames } }
    })
  },

  setActiveFrame: (frameId) => set({ activeFrameId: frameId, selectedElementId: null, selectedElementIds: [] }),

  elementsInFrame: (frameId) => {
    const { project } = get()
    if (frameId === null) {
      return project.elements.filter((el) => !el.frameId)
    }
    return project.elements.filter((el) => el.frameId === frameId)
  },

  addElement: (element) => {
    pushUndoSnapshot()
    set((state) => {
      const newElement = {
        ...element,
        id: element.id || uuidv4(),
        name: element.name || generateDefaultName(element.type, state.project.elements),
        zIndex: getNextZIndex(state.project.elements),
        frameId: element.frameId ?? state.activeFrameId ?? undefined,
      }
      return {
        project: {
          ...state.project,
          elements: [...state.project.elements, newElement],
        },
        selectedElementId: newElement.id,
        selectedElementIds: [newElement.id],
      }
    })
  },

  addElements: (elements) => {
    pushUndoSnapshot()
    set((state) => {
      let maxZ = getNextZIndex(state.project.elements)
      const counters: Record<string, number> = {}
      const frameId = state.activeFrameId ?? undefined
      const newElements = elements.map((el) => {
        if (el.name) return { ...el, id: el.id || uuidv4(), zIndex: maxZ++, frameId: el.frameId ?? frameId }
        const type = el.type
        const base = (generateDefaultName(type, state.project.elements) + ' ').replace(/[\d\s]+$/, '')
        counters[type] = (counters[type] || 0) + 1
        const existing = state.project.elements.filter((e) => e.type === type).length
        return {
          ...el,
          id: el.id || uuidv4(),
          name: `${base}${existing + counters[type]}`,
          zIndex: maxZ++,
          frameId: el.frameId ?? frameId,
        }
      })
      return {
        project: {
          ...state.project,
          elements: [...state.project.elements, ...newElements],
        },
        selectedElementId: newElements.length === 1 ? newElements[0].id : null,
        selectedElementIds: newElements.map((e) => e.id),
      }
    })
  },

  updateElement: (id, updates) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) =>
          el.id === id ? ({ ...el, ...updates } as Element) : el
        ),
      },
    }))
  },

  removeElement: (id) => {
    pushUndoSnapshot()
    set((state) => {
      const childIds = id ? getAllChildIds(state.project.elements, id) : []
      const idsToRemove = new Set([id, ...childIds])
      const remaining = state.project.elements.filter((el) => !idsToRemove.has(el.id))
      return {
        project: {
          ...state.project,
          elements: remaining.map((el) => {
            if (el.type === 'container') {
              const c = el as any
              return { ...c, children: (c.children ?? []).filter((cid: string) => !idsToRemove.has(cid)) }
            }
            if (el.type === 'group') {
              const g = el as GroupElement
              return { ...g, children: g.children.filter((cid) => !idsToRemove.has(cid)) }
            }
            if (el.type === 'pasta') {
              const p = el as any
              return { ...p, children: (p.children ?? []).filter((cid: string) => !idsToRemove.has(cid)) }
            }
            return el
          }),
        },
        selectedElementId: state.selectedElementId === id ? null : state.selectedElementId,
        selectedElementIds: state.selectedElementIds.filter((eid) => eid !== id),
      }
    })
  },

  copySelection: () => {
    const { selectedElementIds, project } = get()
    if (selectedElementIds.length === 0) return
    const selected = project.elements.filter((el) => selectedElementIds.includes(el.id))
    set({ clipboard: JSON.parse(JSON.stringify(selected)) })
  },

  pasteClipboard: () => {
    const { clipboard, activeFrameId } = get()
    if (clipboard.length === 0) return
    const offset = 16
    const pasted = cloneElementsWithIds(clipboard, offset, offset).map((el) => ({
      ...el,
      frameId: activeFrameId ?? undefined,
    }))
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: [...state.project.elements, ...pasted],
      },
      selectedElementId: pasted.length === 1 ? pasted[0].id : null,
      selectedElementIds: pasted.map((e) => e.id),
    }))
  },

  duplicateSelection: () => {
    const { selectedElementIds, project, activeFrameId } = get()
    if (selectedElementIds.length === 0) return
    const selected = project.elements.filter((el) => selectedElementIds.includes(el.id))
    const dupes = cloneElementsWithIds(selected, 16, 16, 'cópia').map((el) => ({
      ...el,
      frameId: activeFrameId ?? undefined,
    }))
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: [...state.project.elements, ...dupes],
      },
      selectedElementId: dupes.length === 1 ? dupes[0].id : null,
      selectedElementIds: dupes.map((e) => e.id),
    }))
  },

  nudgeSelected: (dx, dy) => {
    const { selectedElementIds } = get()
    if (selectedElementIds.length === 0) return
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) =>
          selectedElementIds.includes(el.id) ? { ...el, x: el.x + dx, y: el.y + dy } : el
        ),
      },
    }))
  },

  toggleLockSelected: () => {
    const { selectedElementIds } = get()
    if (selectedElementIds.length === 0) return
    pushUndoSnapshot()
    set((state) => {
      const anyUnlocked = state.project.elements.some(
        (el) => selectedElementIds.includes(el.id) && !el.locked,
      )
      const nextLocked = anyUnlocked
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) =>
            selectedElementIds.includes(el.id) ? { ...el, locked: nextLocked } : el
          ),
        },
      }
    })
  },

  selectAll: () => {
    const { activeFrameId } = get()
    const ids = useEditorStore
      .getState()
      .elementsInFrame(activeFrameId)
      .map((el) => el.id)
    set({ selectedElementId: null, selectedElementIds: ids, multiSelectMode: ids.length > 1 })
  },

  moveElement: (id, x, y) => {
    pushUndoSnapshot()
    set((state) => {
      const childIds = getAllChildIds(state.project.elements, id)
      const idsToMove = new Set([id, ...childIds])
      const element = state.project.elements.find((e) => e.id === id)
      if (!element) return state
      const dx = x - element.x
      const dy = y - element.y
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) =>
            idsToMove.has(el.id) ? { ...el, x: el.x + dx, y: el.y + dy } : el
          ),
        },
      }
    })
  },

  moveElements: (ids, anchorId, newX, newY) => {
    pushUndoSnapshot()
    set((state) => {
      const anchor = state.project.elements.find((e) => e.id === anchorId)
      if (!anchor) return state
      const dx = newX - anchor.x
      const dy = newY - anchor.y
      if (dx === 0 && dy === 0) return state
      const selected = new Set(ids)
      const idsToMove = new Set<string>()
      idsToMove.add(anchorId)
      for (const id of ids) {
        const el = state.project.elements.find((e) => e.id === id)
        if (!el) continue
        const isChildOfSelection = state.project.elements.some(
          (p) => selected.has(p.id) && (p.type === 'container' || p.type === 'group' || p.type === 'pasta')
            && (p.children ?? []).includes(id)
        )
        if (isChildOfSelection) continue
        idsToMove.add(id)
        for (const cid of getAllChildIds(state.project.elements, id)) idsToMove.add(cid)
      }
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) =>
            idsToMove.has(el.id) ? { ...el, x: el.x + dx, y: el.y + dy } : el
          ),
        },
      }
    })
  },

  resizeElement: (id, width, height) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) =>
          el.id === id ? { ...el, width, height } : el
        ),
      },
    }))
  },

  rotateElement: (id, rotation) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) =>
          el.id === id ? { ...el, rotation } : el
        ),
      },
    }))
  },

  reorderLayer: (id, newZIndex) => {
    pushUndoSnapshot()
    set((state) => {
      const maxZ = Math.max(...state.project.elements.map((e) => e.zIndex))
      const clampedZ = Math.max(1, Math.min(newZIndex, maxZ))
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) =>
            el.id === id ? { ...el, zIndex: clampedZ } : el
          ),
        },
      }
    })
  },

  bringToFront: (id) => {
    pushUndoSnapshot()
    set((state) => {
      const maxZ = Math.max(...state.project.elements.map((e) => e.zIndex))
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) =>
            el.id === id ? { ...el, zIndex: maxZ + 1 } : el
          ),
        },
      }
    })
  },

  sendToBack: (id) => {
    pushUndoSnapshot()
    set((state) => {
      const minZ = Math.min(...state.project.elements.map((e) => e.zIndex))
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) =>
            el.id === id ? { ...el, zIndex: minZ - 1 } : el
          ),
        },
      }
    })
  },

  reorderLayers: (orderedIds) => {
    pushUndoSnapshot()
    set((state) => {
      const count = orderedIds.length
      const zMap = new Map(orderedIds.map((id, i) => [id, count - i]))
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) =>
            zMap.has(el.id) ? { ...el, zIndex: zMap.get(el.id)! } : el
          ),
        },
      }
    })
  },

  selectElement: (id) => set({ selectedElementId: id, selectedElementIds: id ? [id] : [] }),

  toggleMultiSelect: (id) =>
    set((state) => {
      const ids = state.selectedElementIds.includes(id)
        ? state.selectedElementIds.filter((eid) => eid !== id)
        : [...state.selectedElementIds, id]
      return {
        selectedElementIds: ids,
        selectedElementId: ids.length === 1 ? ids[0] : null,
        multiSelectMode: ids.length > 1,
      }
    }),

  clearMultiSelect: () => set({ selectedElementIds: [], multiSelectMode: false }),

  setTool: (tool) => set({ tool }),
  setSnapToGrid: (enabled) => set({ snapToGrid: enabled }),
  setGridSize: (size) => set({ gridSize: size }),
  setAlignmentGuides: (guides) => set({ alignmentGuides: guides }),

  setCanvasZoom: (zoom) =>
    set({ canvasZoom: Math.max(0.1, Math.min(5, zoom)) }),

  zoomIn: () =>
    set((s) => ({ canvasZoom: Math.min(5, s.canvasZoom + 0.1) })),

  zoomOut: () =>
    set((s) => ({ canvasZoom: Math.max(0.1, s.canvasZoom - 0.1) })),

  zoomToFit: () =>
    set({ canvasZoom: 1, canvasPanX: 0, canvasPanY: 0 }),

  setCanvasPan: (x, y) => set({ canvasPanX: x, canvasPanY: y }),
  setHoverContainer: (id) => set({ hoverContainerId: id }),

  // === GROUP ACTIONS ===

  groupElements: (childIds) => {
    pushUndoSnapshot()
    const state = get()
    const maxZ = getNextZIndex(state.project.elements)
    const groupId = uuidv4()
    const group: GroupElement = {
      id: groupId,
      type: 'group',
      name: generateDefaultName('group', state.project.elements),
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      rotation: 0,
      zIndex: maxZ,
      opacity: 1,
      visible: true,
      locked: false,
      children: childIds,
      scale: 1,
      skewX: 0,
      skewY: 0,
      blendMode: 'normal',
    }
    set((state) => ({
      project: {
        ...state.project,
        elements: [...state.project.elements, group],
      },
      selectedElementId: groupId,
      selectedElementIds: [groupId],
    }))
    return groupId
  },

  ungroupElements: (groupId) => {
    pushUndoSnapshot()
    set((state) => {
      const group = state.project.elements.find((e) => e.id === groupId)
      if (group?.type !== 'group') return state
      return {
        project: {
          ...state.project,
          elements: state.project.elements.filter((e) => e.id !== groupId),
        },
        selectedElementId: null,
        selectedElementIds: [],
      }
    })
  },

  addToContainer: (containerId, elementId) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id === containerId && el.type === 'container') {
            const c = el as any
            const children = c.children ?? []
            if (!children.includes(elementId)) {
              return { ...c, children: [...children, elementId] }
            }
          }
          return el
        }),
      },
    }))
  },

  removeFromContainer: (containerId, elementId) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id === containerId && el.type === 'container') {
            const c = el as any
            return { ...c, children: (c.children ?? []).filter((ch: string) => ch !== elementId) }
          }
          return el
        }),
      },
    }))
  },

  addPasta: (x, y, width, height) => {
    pushUndoSnapshot()
    set((state) => {
      const newPasta = {
        id: uuidv4(),
        type: 'pasta' as const,
        name: generateDefaultName('pasta', state.project.elements),
        frameId: state.activeFrameId ?? undefined,
        x,
        y,
        width,
        height,
        rotation: 0,
        zIndex: getNextZIndex(state.project.elements),
        opacity: 1,
        visible: true,
        locked: false,
        children: [],
        overflowHidden: false,
        backgroundColor: 'rgba(200, 200, 200, 0.15)',
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#94a3b8',
        borderStyle: 'dashed' as const,
        padding: 16,
      }
      return {
        project: {
          ...state.project,
          elements: [...state.project.elements, newPasta],
        },
        selectedElementId: newPasta.id,
        selectedElementIds: [newPasta.id],
      }
    })
  },

  addToPasta: (pastaId, elementId) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id === pastaId && el.type === 'pasta') {
            const p = el as any
            const children = p.children ?? []
            if (!children.includes(elementId)) {
              return { ...p, children: [...children, elementId] }
            }
          }
          return el
        }),
      },
    }))
  },

  applyClipSource: (targetId, sourceId) => {
    pushUndoSnapshot()
    set((state) => {
      const source = state.project.elements.find((el) => el.id === sourceId)
      if (!source) return state
      let pathData = ''
      let vertices: Vertex[] = []
      if (source.type === 'shape') {
        const r = shapeToPath(source as ShapeElement)
        pathData = r.pathData
        vertices = r.vertices
      } else if (source.type === 'path') {
        pathData = (source as any).pathData ?? ''
        vertices = (source as any).vertices ?? []
      } else if (source.type === 'image') {
        pathData = (source as any).pathData ?? ''
        vertices = (source as any).vertices ?? []
      } else if (source.type === 'container') {
        const r = rectToPath(source.width, source.height, (source as any).borderRadius ?? 0)
        pathData = r.pathData
        vertices = r.vertices
      } else if (source.type === 'pasta') {
        const r = rectToPath(source.width, source.height, (source as any).borderRadius ?? 0)
        pathData = r.pathData
        vertices = r.vertices
      } else if (source.type === 'button') {
        const r = rectToPath(source.width, source.height, (source as any).borderRadius ?? 0)
        pathData = r.pathData
        vertices = r.vertices
      } else {
        const r = rectToPath(source.width, source.height, 0)
        pathData = r.pathData
        vertices = r.vertices
      }
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) => {
            if (el.id === targetId) {
              return { ...el, vertices, pathData, clipSourceId: sourceId }
            }
            return el
          }),
        },
      }
    })
  },

  removeClip: (targetId) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id === targetId) {
            return { ...el, vertices: [], pathData: '', clipSourceId: undefined }
          }
          return el
        }),
      },
    }))
  },

  createClipShape: (targetId) => {
    pushUndoSnapshot()
    set((state) => {
      const target = state.project.elements.find((el) => el.id === targetId)
      if (!target) return state
      const shapeId = uuidv4()
      const shapeSize = Math.min(target.width, target.height) * 0.6
      const newShape = {
        id: shapeId,
        type: 'shape' as const,
        name: generateDefaultName('shape', state.project.elements),
        x: target.x + (target.width - shapeSize) / 2,
        y: target.y + (target.height - shapeSize) / 2,
        width: shapeSize,
        height: shapeSize,
        rotation: 0,
        zIndex: getNextZIndex(state.project.elements),
        opacity: 1,
        visible: true,
        locked: false,
        shapeType: 'circle' as const,
        backgroundColor: '#3b82f6',
        borderRadius: 0,
        borderWidth: 0,
        borderColor: '#000000',
        borderStyle: 'solid' as const,
      }
      const source = newShape
      const r = shapeToPath(source as ShapeElement)
      return {
        project: {
          ...state.project,
          elements: [
            ...state.project.elements.map((el) => {
              if (el.id === targetId) {
                return { ...el, vertices: r.vertices, pathData: r.pathData, clipSourceId: shapeId }
              }
              return el
            }),
            newShape,
          ],
        },
      }
    })
  },

  convertToPath: (id) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id !== id) return el
          let pathData: string
          let vertices: Vertex[]
          if (el.type === 'shape') {
            const r = shapeToPath(el as ShapeElement)
            pathData = r.pathData
            vertices = r.vertices
          } else if (el.type === 'container') {
            const r = rectToPath(el.width, el.height, (el as ContainerElement).borderRadius)
            pathData = r.pathData
            vertices = r.vertices
          } else {
            const r = rectToPath(el.width, el.height, 0)
            pathData = r.pathData
            vertices = r.vertices
          }
          const pathEl: PathElement = {
            id: el.id, type: 'path',
            x: el.x, y: el.y, width: el.width, height: el.height,
            rotation: el.rotation, zIndex: el.zIndex, opacity: el.opacity,
            visible: el.visible, locked: el.locked,
            shadows: el.shadows,
            filter: el.filter, backdropFilter: el.backdropFilter,
            scale: el.scale, skewX: el.skewX, skewY: el.skewY,
            blendMode: el.blendMode, customCSS: el.customCSS, description: el.description, name: el.name,
            pathData,
            vertices,
            fillColor: (el as any).backgroundColor ?? '#3b82f6',
            strokeColor: (el as any).borderColor ?? '#000000',
            strokeWidth: (el as any).borderWidth ?? 0,
          }
          return pathEl
        }),
      },
    }))
  },

  // === PRESETS ===

  applyTextPreset: (elementId, preset) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id !== elementId || (el.type !== 'text' && el.type !== 'button')) return el
          if (el.type === 'text') {
            return {
              ...el,
              fontFamily: preset.fontFamily,
              fontSize: preset.fontSize,
              fontWeight: preset.fontWeight,
              lineHeight: preset.lineHeight,
              letterSpacing: preset.letterSpacing,
            } as Element
          }
          return {
            ...el,
            fontFamily: preset.fontFamily,
            fontSize: preset.fontSize,
            fontWeight: preset.fontWeight,
          } as Element
        }),
      },
    }))
  },

  applyButtonPreset: (elementId, preset) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id !== elementId || el.type !== 'button') return el
          return {
            ...el,
            fontFamily: preset.fontFamily,
            fontSize: preset.fontSize,
            fontWeight: preset.fontWeight,
            color: preset.color,
            backgroundColor: preset.backgroundColor,
            borderRadius: preset.borderRadius,
            borderWidth: preset.borderWidth,
            borderColor: preset.borderColor,
          } as Element
        }),
      },
    }))
  },

  applyShadowPreset: (elementId, preset) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id !== elementId) return el
          return {
            ...el,
            shadows: preset.shadows,
          } as Element
        }),
      },
    }))
  },

  // === FONTS ===

  addCustomFont: (font) =>
    set((state) => ({
      customFonts: [...state.customFonts, font],
    })),

  removeCustomFont: (fontId) =>
    set((state) => ({
      customFonts: state.customFonts.filter((f) => f.id !== fontId),
    })),

  // === API ACTIONS ===

  loadProjects: async () => {
    const data = await apiFetch<Project[]>('/api/projects')
    set({ projects: data })
  },

  loadProject: async (id) => {
    try {
      const data = await apiFetch<Project>(`/api/projects/${id}`)
      if (data.elements) {
        data.elements = data.elements.map((el: any) => normalizeElement(migrateElementShadows(el)))
      }
      resetHistory({ isPersisted: true, isDirty: false })
      set((s) => ({
        project: data,
        projects: s.projects.some((p) => p.id === data.id) ? s.projects : [data, ...s.projects],
      }))
    } catch {
      /* projeto não encontrado ou sem acesso */
    }
  },

  saveProject: async () => {
    const state = get()
    set({ isSaving: true })
    try {
      const payload = {
        name: state.project.name,
        canvas: state.project.canvas,
        elements: serializeElements(state.project.elements),
        frames: state.project.frames,
      }
      if (state.isPersisted) {
        await apiFetch(`/api/projects/${state.project.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      } else {
        const created = await apiFetch<Project>('/api/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        set((s) => ({
          project: { ...s.project, id: created.id },
          projects: s.projects.some((p) => p.id === created.id)
            ? s.projects
            : [created, ...s.projects],
        }))
      }
      set({ isSaving: false, isDirty: false, isPersisted: true })
    } catch (err) {
      set({ isSaving: false })
      throw err
    }
  },

  saveCover: async () => {
    const state = get()
    if (!state.isPersisted) return
    const data = await apiFetch<{ thumbnail: string }>(
      `/api/projects/${state.project.id}/cover`,
      { method: 'POST' },
    )
    set((s) => ({
      project: { ...s.project, thumbnail: data.thumbnail },
      projects: s.projects.map((p) =>
        p.id === s.project.id ? { ...p, thumbnail: data.thumbnail } : p,
      ),
    }))
  },

  createProject: async (canvas) => {
    const size = canvas ?? { width: 1080, height: 1080 }
    const data = await apiFetch<{ id: string }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name: 'Novo Criativo', canvas: size }),
    })
    const project: Project = {
      id: data.id,
      name: 'Novo Criativo',
      canvas: { ...size },
      elements: [],
    }
    resetHistory({ isPersisted: true, isDirty: false })
    set((s) => ({
      project,
      projects: s.projects.some((p) => p.id === data.id) ? s.projects : [project, ...s.projects],
    }))
    return data.id
  },

  deleteProject: async (id: string) => {
    await apiFetch(`/api/projects/${id}`, { method: 'DELETE' })
    set((state) => ({ projects: state.projects.filter((p) => p.id !== id) }))
  },

  loadTemplates: async () => {
    const data = await apiFetch<Template[]>('/api/templates')
    set({ templates: data })
  },

  saveAsTemplate: async (name, category) => {
    const state = get()
    await apiFetch('/api/templates', {
      method: 'POST',
      body: JSON.stringify({
        name,
        category,
        projectData: {
          canvas: state.project.canvas,
          elements: serializeElements(state.project.elements),
          frames: state.project.frames,
        },
      }),
    })
  },

  applyTemplate: async (template) => {
    const newId = uuidv4()
    const frameIdMap: Record<string, string> = {}
    const newFrames = (template.projectData.frames ?? []).map((f: Frame) => {
      const newFrameId = uuidv4()
      frameIdMap[f.id] = newFrameId
      return { ...f, id: newFrameId, x: 0, y: 0 }
    })
    const laidFrames = layoutFrames(newFrames, template.projectData.canvas)
    const idMap: Record<string, string> = {}
    const elements = template.projectData.elements.map((el: Element) => {
      const migrated = migrateElementShadows(el as any)
      const newElId = uuidv4()
      idMap[migrated.id as string] = newElId
      const frameId = migrated.frameId ? frameIdMap[migrated.frameId as string] : undefined
      return { ...migrated, id: newElId, frameId } as Element
    })
    const remapped = elements.map((el) => {
      if (el.type === 'container' || el.type === 'group' || el.type === 'pasta') {
        return { ...el, children: (el.children ?? []).map((childId: string) => idMap[childId] || childId) }
      }
      return el
    })
    const project = {
      id: newId,
      name: template.name,
      canvas: { ...template.projectData.canvas },
      elements: remapped,
      frames: laidFrames,
    }
    resetHistory({ isPersisted: false, isDirty: false })
    set({
      project,
      activeFrameId: null,
      selectedElementId: null,
      selectedElementIds: [],
    })
    try {
      const created = await apiFetch<Project>('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: project.name,
          canvas: project.canvas,
          elements: project.elements,
          frames: project.frames,
        }),
      })
      resetHistory({ isPersisted: true, isDirty: false })
      set((s) => ({
        project: { ...s.project, id: created.id },
        projects: s.projects.some((p) => p.id === created.id)
          ? s.projects
          : [{ ...created, elements: project.elements }, ...s.projects],
      }))
      return created.id
    } catch {
      toast.error('Não foi possível salvar o projeto do template.')
      return newId
    }
  },

  deleteTemplate: async (id: string) => {
    await apiFetch(`/api/templates/${id}`, { method: 'DELETE' })
    set((state) => ({ templates: state.templates.filter((t) => t.id !== id) }))
  },

  loadComponents: async () => {
    const data = await apiFetch<Component[]>('/api/components')
    set({ components: data })
  },

  saveAsComponent: async (name, category, elementIds) => {
    const state = get()
    const elements = serializeElements(
      state.project.elements.filter((el) => elementIds.includes(el.id)),
    )
    await apiFetch('/api/components', {
      method: 'POST',
      body: JSON.stringify({
        name,
        category,
        elementData: elements,
      }),
    })
  },

  addComponentToCanvas: (component, x, y) => {
    const elements = Array.isArray(component.elementData) ? component.elementData : [component.elementData]
    const minX = Math.min(...elements.map((el: Element) => el.x))
    const minY = Math.min(...elements.map((el: Element) => el.y))
    const idMap: Record<string, string> = {}
    const newElements = elements.map((el: Element) => {
      const newId = uuidv4()
      idMap[el.id] = newId
      const { frameId: _oldFrameId, ...rest } = el
      return { ...rest, id: newId, x: x + (el.x - minX), y: y + (el.y - minY), zIndex: 0 }
    })
    const remapped = newElements.map((el) => {
      if (el.type === 'container' || el.type === 'group' || el.type === 'pasta') {
        return { ...el, children: (el.children ?? []).map((childId: string) => idMap[childId] || childId) }
      }
      return el
    })
    get().addElements(remapped)
  },

  // === HISTORY ===

  undo: () => {
    const state = get()
    if (state.undoStack.length === 0) return
    const prev = state.undoStack[state.undoStack.length - 1]
    const nextRedo = [...state.redoStack, cloneProject(state.project)]
    if (nextRedo.length > UNDO_STACK_LIMIT) nextRedo.shift()
    set({
      undoStack: state.undoStack.slice(0, -1),
      redoStack: nextRedo,
      project: prev,
      selectedElementId: null,
      selectedElementIds: [],
      isDirty: true,
    })
    lastUndoAt = 0
  },

  redo: () => {
    const state = get()
    if (state.redoStack.length === 0) return
    const next = state.redoStack[state.redoStack.length - 1]
    const nextUndo = [...state.undoStack, cloneProject(state.project)]
    if (nextUndo.length > UNDO_STACK_LIMIT) nextUndo.shift()
    set({
      redoStack: state.redoStack.slice(0, -1),
      undoStack: nextUndo,
      project: next,
      selectedElementId: null,
      selectedElementIds: [],
      isDirty: true,
    })
    lastUndoAt = 0
  },

  // === GETTERS ===

  getElement: (id) => get().project.elements.find((el) => el.id === id),

  getSelectedElement: () => {
    const { selectedElementId, project } = get()
    if (!selectedElementId) return undefined
    return project.elements.find((el) => el.id === selectedElementId)
  },

  getSelectedElements: () => {
    const { selectedElementIds, project } = get()
    return project.elements.filter((el) => selectedElementIds.includes(el.id))
  },

  getSortedElements: () => {
    return [...get().project.elements].sort((a, b) => a.zIndex - b.zIndex)
  },
}))

// === HISTORY HELPERS ===

const UNDO_COALESCE_MS = 400
const UNDO_STACK_LIMIT = 50
let lastUndoAt = 0

function cloneProject(project: Project): Project {
  return JSON.parse(JSON.stringify(project))
}

function pushUndoSnapshot(): void {
  const state = useEditorStore.getState()
  const now = Date.now()
  const coalescing = state.undoStack.length > 0 && now - lastUndoAt < UNDO_COALESCE_MS
  if (coalescing) {
    useEditorStore.setState({ isDirty: true })
    return
  }
  lastUndoAt = now
  const nextUndo = [...state.undoStack, cloneProject(state.project)]
  if (nextUndo.length > UNDO_STACK_LIMIT) nextUndo.shift()
  useEditorStore.setState({
    undoStack: nextUndo,
    redoStack: [],
    isDirty: true,
  })
}

function resetHistory(opts: { isPersisted?: boolean; isDirty?: boolean } = {}): void {
  lastUndoAt = 0
  useEditorStore.setState({
    undoStack: [],
    redoStack: [],
    isDirty: opts.isDirty ?? false,
    isPersisted: opts.isPersisted ?? false,
  })
}
