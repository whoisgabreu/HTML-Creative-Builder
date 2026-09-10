import { useState } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import type { CustomFont } from '@/types'
import { apiUpload } from '@/lib/api'
import { toast } from '@/lib/toast'
import { Type, Upload, Link2, X } from 'lucide-react'

export function FontUploader() {
  const { customFonts, addCustomFont, removeCustomFont } = useEditorStore()
  const [uploading, setUploading] = useState(false)
  const [fontUrl, setFontUrl] = useState('')
  const [fontName, setFontName] = useState('')

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const data = await apiUpload('/api/upload/font', formData)
      const ext = file.name.split('.').pop() as CustomFont['format']
      const font: CustomFont = {
        id: crypto.randomUUID(),
        name: file.name.replace(/\.[^/.]+$/, ''),
        url: data.url,
        format: ext || 'ttf',
      }
      addCustomFont(font)
      toast.success('Fonte adicionada.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Falha ao enviar a fonte.')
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
    toast.success('Fonte adicionada.')
    setFontUrl('')
    setFontName('')
  }

  return (
    <div>
      <div className="flex items-center justify-between border-b border-border/60 px-3 py-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Fontes</p>
        {customFonts.length > 0 && (
          <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
            {customFonts.length}
          </span>
        )}
      </div>

      <div className="space-y-3 p-3">
        <div>
          <Label className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Upload className="size-3" /> Upload de Fonte
          </Label>
          <Input
            type="file"
            accept=".ttf,.otf,.woff,.woff2"
            className="mt-1 h-8 text-xs file:h-6 file:text-xs"
            onChange={handleFileUpload}
            disabled={uploading}
          />
        </div>

        <Separator className="my-0.5" />

        <div>
          <Label className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Link2 className="size-3" /> Adicionar por URL
          </Label>
          <div className="mt-1 flex flex-col gap-1.5">
            <Input
              placeholder="Nome da fonte"
              className="h-8 text-xs"
              value={fontName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFontName(e.target.value)}
            />
            <Input
              placeholder="https://..."
              className="h-8 text-xs"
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
            <Separator className="my-0.5" />
            <div>
              <Label className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Type className="size-3" /> Fontes Instaladas
              </Label>
              <ScrollArea className="mt-1 h-32">
                <div className="space-y-1">
                  {customFonts.map((font) => (
                    <div
                      key={font.id}
                      className="flex items-center justify-between rounded-md bg-muted/60 px-2 py-1.5 text-xs"
                    >
                      <span className="truncate flex-1" style={{ fontFamily: font.name }}>
                        {font.name}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remover fonte ${font.name}`}
                        className="grid size-5 place-items-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-destructive"
                        onClick={() => removeCustomFont(font.id)}
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </>
        )}
      </div>
    </div>
  )
}