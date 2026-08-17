import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import type {
  Project,
  Element,
  ElementType,
  ProjectElement,
  TextElement,
  ImageElement,
  ShapeElement,
  ContainerElement,
  ButtonElement,
  GroupElement,
  PathElement,
  CanvasPreset,
  CanvasPresetOption,
  CustomFont,
  Preset,
  TextPreset,
  ButtonPreset,
  ShadowPreset,
  BorderPreset,
  Template,
  Component,
  Vertex,
  ToolMode,
} from '@/types'
import type { GuideLine } from '@/lib/utils'
import type { GuideConfig } from '@/types'
import { shapeToPath, rectToPath } from '@/lib/pathUtils'
import { CANVAS_PRESETS } from '@/types'
import { apiFetch } from '@/lib/api'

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

interface EditorState {  project: Project
  selectedElementId: string | null
  selectedElementIds: string[]
  tool: ToolMode
  snapToGrid: boolean
  gridSize: number
  alignmentGuides: GuideLine[]

  // Eyedropper
  eyedropperColor: string | null
  setEyedropperColor: (color: string | null) => void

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

  setProject: (project: Project) => void
  setCanvasSize: (preset: CanvasPreset, customWidth?: number, customHeight?: number) => void
  setProjectName: (name: string) => void

  addElement: (element: Element) => void
  addElements: (elements: Element[]) => void
  updateElement: (id: string, updates: Partial<Element>) => void
  removeElement: (id: string) => void

  moveElement: (id: string, x: number, y: number) => void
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
  addToGroup: (groupId: string, elementId: string) => void
  removeFromGroup: (groupId: string, elementId: string) => void

  reorderLayers: (orderedIds: string[]) => void

  distributeElements: (ids: string[], axis: 'horizontal' | 'vertical') => void

  // Container actions
  addToContainer: (containerId: string, elementId: string) => void
  removeFromContainer: (containerId: string, elementId: string) => void
  nestElement: (containerId: string, elementId: string, x?: number, y?: number) => void
  removeFromAnyParent: (elementId: string) => void
  reorderScope: (parentId: string | null, orderedIds: string[]) => void

  // Pasta actions
  addPasta: (x: number, y: number, width: number, height: number) => void
  addToPasta: (pastaId: string, elementId: string) => void
  removeFromPasta: (pastaId: string, elementId: string) => void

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
  applyBorderPreset: (elementId: string, preset: BorderPreset) => void

  // Fonts
  addCustomFont: (font: CustomFont) => void
  removeCustomFont: (fontId: string) => void

  // API actions
  loadProjects: () => Promise<void>
  loadProject: (id: string) => Promise<void>
  saveProject: () => Promise<void>
  createProject: () => Promise<string>
  deleteProject: (id: string) => Promise<void>
  loadTemplates: () => Promise<void>
  saveAsTemplate: (name: string, category: string) => Promise<void>
  applyTemplate: (template: Template) => void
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
  saveCover: () => Promise<void>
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
  const typeNames: Record<string, string> = {
    text: 'Texto',
    image: 'Imagem',
    shape: 'Forma',
    container: 'Container',
    button: 'Botão',
    group: 'Grupo',
    path: 'Path',
    pasta: 'Pasta',
  }
  const base = typeNames[type] || type
  const count = elements.filter((el) => el.type === type).length + 1
  return `${base} ${count}`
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

  eyedropperColor: null,
  setEyedropperColor: (color) => set({ eyedropperColor: color }),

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
    if (preset === 'custom' && customWidth && customHeight) {
      set((state) => ({
        project: {
          ...state.project,
          canvas: { width: customWidth, height: customHeight },
        },
      }))
    } else if (option) {
      set((state) => ({
        project: {
          ...state.project,
          canvas: { width: option.width, height: option.height },
        },
      }))
    }
  },

  setProjectName: (name) => {
    pushUndoSnapshot()
    set((state) => ({
      project: { ...state.project, name },
    }))
  },

  addElement: (element) => {
    pushUndoSnapshot()
    set((state) => {
      const newElement = {
        ...element,
        id: element.id || uuidv4(),
        name: element.name || generateDefaultName(element.type, state.project.elements),
        zIndex: getNextZIndex(state.project.elements),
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
      const newElements = elements.map((el) => {
        if (el.name) return { ...el, id: el.id || uuidv4(), zIndex: maxZ++ }
        const type = el.type
        const base = (generateDefaultName(type, state.project.elements) + ' ').replace(/[\d\s]+$/, '')
        counters[type] = (counters[type] || 0) + 1
        const existing = state.project.elements.filter((e) => e.type === type).length
        return {
          ...el,
          id: el.id || uuidv4(),
          name: `${base}${existing + counters[type]}`,
          zIndex: maxZ++,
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

  distributeElements: (ids, axis) => {
    pushUndoSnapshot()
    set((state) => {
      const elements = state.project.elements.filter((el) => ids.includes(el.id))
      if (elements.length < 3) return state
      const sorted = [...elements].sort((a, b) => axis === 'horizontal' ? a.x - b.x : a.y - b.y)
      const first = sorted[0]
      const last = sorted[sorted.length - 1]
      const totalSpan = axis === 'horizontal'
        ? (last.x + last.width) - first.x
        : (last.y + last.height) - first.y
      const totalContentSize = sorted.reduce((sum, el) => sum + (axis === 'horizontal' ? el.width : el.height), 0)
      const gap = (totalSpan - totalContentSize) / (sorted.length - 1)
      let currentPos = axis === 'horizontal' ? first.x : first.y
      const posMap = new Map<string, number>()
      for (const el of sorted) {
        posMap.set(el.id, currentPos)
        currentPos += (axis === 'horizontal' ? el.width : el.height) + gap
      }
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) => {
            const pos = posMap.get(el.id)
            if (pos === undefined) return el
            if (axis === 'horizontal') return { ...el, x: pos }
            return { ...el, y: pos }
          }),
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
        selectedElementId: ids.length === 1 ? ids[0] : ids.length > 1 ? null : null,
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

  addToGroup: (groupId, elementId) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id === groupId && el.type === 'group') {
            const g = el as GroupElement
            if (!g.children.includes(elementId)) {
              return { ...g, children: [...g.children, elementId] }
            }
          }
          return el
        }),
      },
    }))
  },

  removeFromGroup: (groupId, elementId) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id === groupId && el.type === 'group') {
            const g = el as GroupElement
            return { ...g, children: g.children.filter((c) => c !== elementId) }
          }
          return el
        }),
      },
    }))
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

  nestElement: (containerId, elementId, x, y) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id === elementId) {
            const positioned = { ...el }
            if (x !== undefined) positioned.x = x
            if (y !== undefined) positioned.y = y
            return positioned
          }
          if (el.type === 'container') {
            const c = el as any
            const children = (c.children ?? []).filter((ch: string) => ch !== elementId)
            if (el.id === containerId) return { ...c, children: [...children, elementId] }
            return { ...c, children }
          }
          if (el.type === 'group') {
            const g = el as GroupElement
            const children = g.children.filter((cid: string) => cid !== elementId)
            if (el.id === containerId) return { ...g, children: [...children, elementId] }
            return { ...g, children }
          }
          if (el.type === 'pasta') {
            const p = el as any
            const children = (p.children ?? []).filter((ch: string) => ch !== elementId)
            if (el.id === containerId) return { ...p, children: [...children, elementId] }
            return { ...p, children }
          }
          return el
        }),
      },
      hoverContainerId: null,
    }))
  },

  removeFromAnyParent: (elementId) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.type === 'container') {
            const c = el as any
            return { ...c, children: (c.children ?? []).filter((ch: string) => ch !== elementId) }
          }
          if (el.type === 'group') {
            const g = el as GroupElement
            return { ...g, children: g.children.filter((cid: string) => cid !== elementId) }
          }
          if (el.type === 'pasta') {
            const p = el as any
            return { ...p, children: (p.children ?? []).filter((ch: string) => ch !== elementId) }
          }
          return el
        }),
      },
    }))
  },

  reorderScope: (parentId, orderedIds) => {
    pushUndoSnapshot()
    set((state) => {
      const scopeElements = parentId
        ? (() => {
            const parent = state.project.elements.find((el) => el.id === parentId)
            if (!parent) return []
            const ids = (parent as any).children ?? []
            return state.project.elements.filter((el) => ids.includes(el.id))
          })()
        : state.project.elements.filter((el) => !state.project.elements.some((p) => (p.type === 'container' || p.type === 'group') && ((p as any).children ?? []).includes(el.id)))
      const ids = orderedIds.filter((id) => scopeElements.some((el) => el.id === id))
      const zMap = new Map(ids.map((id, i) => [id, ids.length - 1 - i]))
      return {
        project: {
          ...state.project,
          elements: state.project.elements.map((el) => (zMap.has(el.id) ? { ...el, zIndex: zMap.get(el.id)! } : el)),
        },
      }
    })
  },

  addPasta: (x, y, width, height) => {
    pushUndoSnapshot()
    set((state) => {
      const newPasta = {
        id: uuidv4(),
        type: 'pasta' as const,
        name: generateDefaultName('pasta', state.project.elements),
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

  removeFromPasta: (pastaId, elementId) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id === pastaId && el.type === 'pasta') {
            const p = el as any
            return { ...p, children: (p.children ?? []).filter((ch: string) => ch !== elementId) }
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

  applyBorderPreset: (elementId, preset) => {
    pushUndoSnapshot()
    set((state) => ({
      project: {
        ...state.project,
        elements: state.project.elements.map((el) => {
          if (el.id !== elementId) return el
          if (el.type === 'shape' || el.type === 'container' || el.type === 'button') {
            return {
              ...el,
              borderRadius: preset.borderRadius,
              borderWidth: preset.borderWidth,
              borderStyle: preset.borderStyle,
            } as Element
          }
          if (el.type === 'image') {
            return { ...el, borderRadius: preset.borderRadius } as Element
          }
          return el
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
    const data = await apiFetch('/api/projects')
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
        elements: state.project.elements,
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

  createProject: async () => {
    const data = await apiFetch<{ id: string }>('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name: 'Novo Criativo' }),
    })
    const project: Project = {
      id: data.id,
      name: 'Novo Criativo',
      canvas: { width: 1080, height: 1080 },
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
    const data = await apiFetch('/api/templates')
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
          elements: state.project.elements,
        },
      }),
    })
  },

  applyTemplate: (template) => {
    const newId = uuidv4()
    const idMap: Record<string, string> = {}
    const elements = template.projectData.elements.map((el: Element) => {
      const migrated = migrateElementShadows(el as any)
      const newElId = uuidv4()
      idMap[migrated.id as string] = newElId
      return { ...migrated, id: newElId } as Element
    })
    const remapped = elements.map((el) => {
      if (el.type === 'container' || el.type === 'group' || el.type === 'pasta') {
        return { ...el, children: (el.children ?? []).map((childId: string) => idMap[childId] || childId) }
      }
      return el
    })
    resetHistory({ isPersisted: false, isDirty: false })
    set({
      project: {
        id: newId,
        name: template.name,
        canvas: { ...template.projectData.canvas },
        elements: remapped,
      },
      selectedElementId: null,
      selectedElementIds: [],
    })
  },

  deleteTemplate: async (id: string) => {
    await apiFetch(`/api/templates/${id}`, { method: 'DELETE' })
    set((state) => ({ templates: state.templates.filter((t) => t.id !== id) }))
  },

  loadComponents: async () => {
    const data = await apiFetch('/api/components')
    set({ components: data })
  },

  saveAsComponent: async (name, category, elementIds) => {
    const state = get()
    const elements = state.project.elements.filter((el) => elementIds.includes(el.id))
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
      return { ...el, id: newId, x: x + (el.x - minX), y: y + (el.y - minY), zIndex: 0 }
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
    set({
      undoStack: state.undoStack.slice(0, -1),
      redoStack: [...state.redoStack, cloneProject(state.project)],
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
    set({
      redoStack: state.redoStack.slice(0, -1),
      undoStack: [...state.undoStack, cloneProject(state.project)],
      project: next,
      selectedElementId: null,
      selectedElementIds: [],
      isDirty: true,
    })
    lastUndoAt = 0
  },

  saveCover: async () => {
    const state = get()
    set({ isSaving: true })
    try {
      const data = await apiFetch<{ thumbnail: string }>(
        `/api/projects/${state.project.id}/cover`,
        { method: 'POST' }
      )
      set((s) => ({
        project: { ...s.project, thumbnail: data.thumbnail },
        isSaving: false,
      }))
    } catch (err) {
      set({ isSaving: false })
      throw err
    }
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
  useEditorStore.setState({
    undoStack: [...state.undoStack, cloneProject(state.project)],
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
