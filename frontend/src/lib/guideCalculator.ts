import type { GuideConfig } from '@/types'

export interface GuideLine {
  orientation: 'vertical' | 'horizontal'
  position: number
  start: number
  end: number
}

export function calculateColumns(config: GuideConfig, documentWidth: number): { x: number; width: number }[] {
  const { columns, margins } = config
  if (!columns.enabled || columns.count < 1) return []

  const leftM = margins.enabled ? margins.left : 0
  const rightM = margins.enabled ? margins.right : 0
  const availableWidth = documentWidth - leftM - rightM
  const totalGutters = Math.max(0, columns.count - 1) * columns.gutter

  let colWidth: number
  if (columns.width > 0) {
    colWidth = columns.width
  } else {
    colWidth = Math.max(0, (availableWidth - totalGutters) / columns.count)
  }

  const totalColumnsWidth = columns.count * colWidth + totalGutters
  const offsetX = columns.centered ? leftM + (availableWidth - totalColumnsWidth) / 2 : leftM

  const result: { x: number; width: number }[] = []
  for (let i = 0; i < columns.count; i++) {
    const x = offsetX + i * (colWidth + columns.gutter)
    result.push({ x: Math.max(0, x), width: Math.max(0, colWidth) })
  }
  return result
}

export function calculateRows(config: GuideConfig, documentHeight: number): { y: number; height: number }[] {
  const { rows, margins } = config
  if (!rows.enabled || rows.count < 1) return []

  const topM = margins.enabled ? margins.top : 0
  const bottomM = margins.enabled ? margins.bottom : 0
  const availableHeight = documentHeight - topM - bottomM
  const totalGutters = Math.max(0, rows.count - 1) * rows.gutter

  let rowHeight: number
  if (rows.height > 0) {
    rowHeight = rows.height
  } else {
    rowHeight = Math.max(0, (availableHeight - totalGutters) / rows.count)
  }

  const result: { y: number; height: number }[] = []
  for (let i = 0; i < rows.count; i++) {
    const y = topM + i * (rowHeight + rows.gutter)
    result.push({ y: Math.max(0, y), height: Math.max(0, rowHeight) })
  }
  return result
}

export function calculateAllGuides(config: GuideConfig, documentWidth: number, documentHeight: number): GuideLine[] {
  if (!config.enabled) return []

  const lines: GuideLine[] = []

  // Margin lines
  if (config.margins.enabled) {
    const { top, left, bottom, right } = config.margins
    if (top > 0) {
      lines.push({ orientation: 'horizontal', position: top, start: 0, end: documentWidth })
    }
    if (bottom > 0) {
      lines.push({ orientation: 'horizontal', position: documentHeight - bottom, start: 0, end: documentWidth })
    }
    if (left > 0) {
      lines.push({ orientation: 'vertical', position: left, start: 0, end: documentHeight })
    }
    if (right > 0) {
      lines.push({ orientation: 'vertical', position: documentWidth - right, start: 0, end: documentHeight })
    }
  }

  // Column lines (left edge of each column)
  const columns = calculateColumns(config, documentWidth)
  for (const col of columns) {
    lines.push({ orientation: 'vertical', position: col.x, start: 0, end: documentHeight })
  }

  // Row lines (top edge of each row)
  const rows = calculateRows(config, documentHeight)
  for (const row of rows) {
    lines.push({ orientation: 'horizontal', position: row.y, start: 0, end: documentWidth })
  }

  return lines
}

export function validateGuideConfig(config: GuideConfig, documentWidth: number, documentHeight: number): string[] {
  const errors: string[] = []

  if (config.columns.enabled) {
    if (config.columns.count < 1) errors.push('Número de colunas deve ser >= 1')
    if (config.columns.width < 0) errors.push('Largura das colunas deve ser >= 0')
    if (config.columns.gutter < 0) errors.push('Medianiz das colunas deve ser >= 0')

    const leftM = config.margins.enabled ? config.margins.left : 0
    const rightM = config.margins.enabled ? config.margins.right : 0
    const totalGutters = Math.max(0, config.columns.count - 1) * config.columns.gutter
    const colWidth = config.columns.width > 0
      ? config.columns.width
      : Math.max(0, (documentWidth - leftM - rightM - totalGutters) / config.columns.count)

    const totalWidth = leftM + rightM + config.columns.count * colWidth + totalGutters
    if (totalWidth > documentWidth + 1) {
      errors.push(`Colunas (${Math.round(totalWidth)}px) ultrapassam largura do documento (${documentWidth}px)`)
    }
  }

  if (config.rows.enabled) {
    if (config.rows.count < 1) errors.push('Número de linhas deve ser >= 1')
    if (config.rows.height < 0) errors.push('Altura das linhas deve ser >= 0')
    if (config.rows.gutter < 0) errors.push('Medianiz das linhas deve ser >= 0')

    const topM = config.margins.enabled ? config.margins.top : 0
    const bottomM = config.margins.enabled ? config.margins.bottom : 0
    const totalGutters = Math.max(0, config.rows.count - 1) * config.rows.gutter
    const rowHeight = config.rows.height > 0
      ? config.rows.height
      : Math.max(0, (documentHeight - topM - bottomM - totalGutters) / config.rows.count)
    const totalHeight = topM + bottomM + config.rows.count * rowHeight + totalGutters
    if (totalHeight > documentHeight + 1) {
      errors.push(`Linhas (${Math.round(totalHeight)}px) ultrapassam altura do documento (${documentHeight}px)`)
    }
  }

  if (config.margins.enabled) {
    if (config.margins.top < 0) errors.push('Margem superior deve ser >= 0')
    if (config.margins.left < 0) errors.push('Margem esquerda deve ser >= 0')
    if (config.margins.bottom < 0) errors.push('Margem inferior deve ser >= 0')
    if (config.margins.right < 0) errors.push('Margem direita deve ser >= 0')
  }

  return errors
}
