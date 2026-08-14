import { useEditorStore } from '@/store/useEditorStore'
import { API } from '@/lib/api'

const FORMAT_MAP: Record<string, string> = {
  ttf: 'truetype',
  otf: 'opentype',
  woff: 'woff',
  woff2: 'woff2',
}

export function FontStyleInjector() {
  const customFonts = useEditorStore((s) => s.customFonts)

  if (customFonts.length === 0) return null

  const toFullUrl = (url: string) =>
    url.startsWith('http://') || url.startsWith('https://') ? url : `${API}${url}`

  const css = customFonts
    .map(
      (font) => `
@font-face {
  font-family: '${font.name}';
  src: url('${toFullUrl(font.url)}') format('${FORMAT_MAP[font.format] || font.format}');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}`
    )
    .join('\n')

  return <style>{css}</style>
}
