import { useState, useEffect, useRef } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { generateHTML, projectForFrame } from '@/exporters/htmlExporter'

export function LivePreview() {
  const project = useEditorStore((s) => s.project)
  const customFonts = useEditorStore((s) => s.customFonts)
  const activeFrameId = useEditorStore((s) => s.activeFrameId)
  const [html, setHtml] = useState('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      try {
        setHtml(generateHTML(projectForFrame(project, activeFrameId), customFonts))
      } catch (e) {
        console.error('Preview generation failed', e)
        setHtml(`<div style="padding:2rem;font-family:sans-serif;color:red;">
          <h2>Erro ao gerar preview</h2>
          <pre style="white-space:pre-wrap">${e instanceof Error ? e.message : String(e)}</pre>
        </div>`)
      }
    }, 500)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [project.elements, project.canvas, project.frames, activeFrameId, project.name, customFonts])

  const activeProject = projectForFrame(project, activeFrameId)

  if (!html) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
        Aguardando alterações...
      </div>
    )
  }

  return (
    <div style={{ overflow: 'auto', maxWidth: '100%', maxHeight: '100%' }}>
      <iframe
        srcDoc={html}
        sandbox="allow-scripts"
        title="Live Preview"
        style={{
          width: activeProject.canvas.width,
          height: activeProject.canvas.height,
          border: 'none',
          display: 'block',
        }}
      />
    </div>
  )
}
