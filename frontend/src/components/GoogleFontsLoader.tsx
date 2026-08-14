import { useEffect } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { ensureFontsLoaded } from '@/lib/googleFonts'
import type { ButtonElement, TextElement } from '@/types'

export function GoogleFontsLoader() {
  const elements = useEditorStore((s) => s.project.elements)

  useEffect(() => {
    const used = elements
      .filter((el) => el.type === 'text' || el.type === 'button')
      .map((el) => (el.type === 'text' ? (el as TextElement).fontFamily : (el as ButtonElement).fontFamily))
      .filter(Boolean)
    ensureFontsLoaded(used)
  }, [elements])

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    </>
  )
}
