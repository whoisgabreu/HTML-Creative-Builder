import type { ElementType } from '@/types'

export const ELEMENT_TYPE_LABELS: Record<string, string> = {
  text: 'Texto',
  image: 'Imagem',
  shape: 'Forma',
  container: 'Container',
  pasta: 'Pasta',
  button: 'Botão',
  group: 'Grupo',
  icon: 'Ícone',
  path: 'Path',
}

export function getElementTypeLabel(type: ElementType | string): string {
  return ELEMENT_TYPE_LABELS[type] ?? type
}