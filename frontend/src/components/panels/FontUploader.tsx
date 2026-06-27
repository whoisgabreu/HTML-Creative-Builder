import { useState } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { CustomFont } from '@/types'

const API_URL = 'http://localhost:8000'

export function FontUploader() {
  const { customFonts, addCustomFont, removeCustomFont } = useEditorStore()
  const [uploading, setUploading] = useState(false)
  const [fontUrl, setFontUrl] = useState('')
  const [fontName, setFontName] = useState('')
  const [open, setOpen] = useState(true)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(`${API_URL}/api/upload/font`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error('Upload failed')
      const data = await res.json()
      const ext = file.name.split('.').pop() as CustomFont['format']
      const font: CustomFont = {
        id: crypto.randomUUID(),
        name: file.name.replace(/\.[^/.]+$/, ''),
        url: data.url,
        format: ext || 'ttf',
      }
      addCustomFont(font)
    } catch (err) {
      console.error('Font upload error:', err)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleUrlAdd = () => {
    if (!fontUrl || !fontName) return
    const ext = fontUrl.split('.').pop()?.split('?')[0] as CustomFont['format']
    const font: CustomFont = {
      id: crypto.randomUUID(),
      name: fontName,
      url: fontUrl,
      format: ext || 'ttf',
    }
    addCustomFont(font)
    setFontUrl('')
    setFontName('')
  }

  return (
    <div className="border-b">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
      >
        Fontes
        <svg
          className={`h-4 w-4 transition-transform text-muted-foreground ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && <div className="px-3 pb-4 space-y-3">
        <div>
          <Label className="text-xs">Upload de Fonte</Label>
          <Input
            type="file"
            accept=".ttf,.otf,.woff,.woff2"
            className="h-8 text-xs file:h-6 file:text-xs"
            onChange={handleFileUpload}
            disabled={uploading}
          />
        </div>

        <Separator />

        <div>
          <Label className="text-xs">URL da Fonte</Label>
          <div className="flex flex-col gap-1">
            <Input
              placeholder="Nome da fonte"
              className="h-7 text-xs"
              value={fontName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFontName(e.target.value)}
            />
            <Input
              placeholder="https://..."
              className="h-7 text-xs"
              value={fontUrl}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFontUrl(e.target.value)}
            />
            <Button size="sm" className="text-xs h-7" onClick={handleUrlAdd} disabled={!fontUrl || !fontName}>
              Adicionar
            </Button>
          </div>
        </div>

        {customFonts.length > 0 && (
          <>
            <Separator />
            <div>
              <Label className="text-xs">Fontes Instaladas</Label>
              <ScrollArea className="h-32">
                <div className="space-y-1 mt-1">
                  {customFonts.map((font) => (
                    <div
                      key={font.id}
                      className="flex items-center justify-between px-2 py-1 rounded bg-muted text-xs"
                    >
                      <span className="truncate flex-1">{font.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => removeCustomFont(font.id)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </>
        )}
      </div>}
    </div>
  )
}

function Separator() {
  return <div className="h-px bg-border my-2" />
}
