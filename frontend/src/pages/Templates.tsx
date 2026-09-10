import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog'
import { Trash2 } from 'lucide-react'
import type { Template } from '@/types'
import { toast } from '@/lib/toast'

export function Templates() {
  const navigate = useNavigate()
  const { templates, loadTemplates, applyTemplate, deleteTemplate } = useEditorStore()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [category, setCategory] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    loadTemplates()
      .catch(() => setLoadError('Não foi possível carregar os templates.'))
      .finally(() => setLoading(false))
  }, [])

  const handleUse = async (t: Template) => {
    const id = await applyTemplate(t)
    navigate('/editor/' + id)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteTemplate(deleteTarget.id)
      toast.success('Template excluído.')
    } catch {
      toast.error('Não foi possível excluir o template.')
    }
    setDeleteTarget(null)
  }

  const categories = [...new Set(templates.map((t) => t.category))]
  const filtered = category ? templates.filter((t) => t.category === category) : templates

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background">
      <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-background border-b">
        <h1 className="text-lg font-bold text-primary">Templates</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/')}>
            Voltar
          </Button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8">
        {categories.length > 0 && (
          <div className="flex gap-2 mb-6">
            <Button
              variant={category === '' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCategory('')}
            >
              Todas
            </Button>
            {categories.map((c) => (
              <Button
                key={c}
                variant={category === c ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCategory(c)}
              >
                {c}
              </Button>
            ))}
          </div>
        )}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border overflow-hidden">
                <div className="aspect-square bg-muted animate-pulse" />
                <div className="p-4 space-y-2">
                  <div className="h-3 w-2/3 bg-muted animate-pulse rounded" />
                  <div className="h-2.5 w-1/2 bg-muted animate-pulse rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="text-center py-16">
            <p className="text-sm text-destructive mb-2">{loadError}</p>
            <Button variant="outline" size="sm" onClick={() => { setLoading(true); loadTemplates().catch(() => setLoadError('Não foi possível carregar os templates.')).finally(() => setLoading(false)) }}>
              Tentar novamente
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-sm text-muted-foreground mb-4">
              {category ? `Nenhum template na categoria "${category}"` : 'Nenhum template disponível'}
            </p>
            <p className="text-xs text-muted-foreground">
              Crie um projeto e salve como template pelo editor.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {filtered.map((t) => (
              <Card key={t.id} className="relative hover:shadow-md transition-shadow group">
                <button
                  type="button"
                  className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={(e) => { e.stopPropagation(); setDeleteTarget({ id: t.id, name: t.name }) }}
                >
                  <Trash2 className="size-4" />
                </button>
                <CardHeader>
                  <CardTitle className="text-sm">{t.name}</CardTitle>
                  <CardDescription className="text-xs">
                    {t.category} &middot; {t.projectData.canvas.width}x{t.projectData.canvas.height}
                  </CardDescription>
                </CardHeader>
                <div className="px-4 pb-4">
                  <Button size="sm" className="w-full text-xs" onClick={() => handleUse(t)}>
                    Usar Template
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Template</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o template &ldquo;{deleteTarget?.name}&rdquo;? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
