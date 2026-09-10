import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/useEditorStore'
import { useAuthStore } from '@/store/useAuthStore'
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
import { Trash2, LogOut, KeyRound, Shield } from 'lucide-react'
import { API } from '@/lib/api'
import { NewProjectDialog } from '@/components/dialogs/NewProjectDialog'

export function Dashboard() {
  const navigate = useNavigate()
  const { projects, loadProjects, deleteProject } = useEditorStore()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [newProjectOpen, setNewProjectOpen] = useState(false)

  useEffect(() => {
    loadProjects()
      .catch(() => setLoadError('Não foi possível carregar seus projetos.'))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteProject(deleteTarget.id)
    } catch {
      /* erro tratado pelo toast do store */
    }
    setDeleteTarget(null)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background">
      <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-background border-b">
        <h1 className="text-lg font-bold text-primary">HTML Creative Builder</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground hidden sm:block">{user?.name}</span>
          <Button variant="outline" size="sm" onClick={() => navigate('/templates')}>
            Templates
          </Button>
          {user?.isAdmin && (
            <Button variant="outline" size="sm" onClick={() => navigate('/admin')}>
              <Shield /> Admin
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => navigate('/settings')}>
            <KeyRound /> MCP Key
          </Button>
          <Button size="sm" onClick={() => setNewProjectOpen(true)}>
            Novo Projeto
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={handleLogout} title="Sair">
            <LogOut />
          </Button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8">
        <h2 className="text-sm font-medium text-muted-foreground mb-4">Meus Projetos</h2>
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
            <Button variant="outline" size="sm" onClick={() => { setLoading(true); loadProjects().catch(() => setLoadError('Não foi possível carregar seus projetos.')).finally(() => setLoading(false)) }}>
              Tentar novamente
            </Button>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-sm text-muted-foreground mb-4">Nenhum projeto ainda</p>
            <p className="text-xs text-muted-foreground mb-6">
              Comece do zero com um canvas em branco ou use um template pronto.
            </p>
            <div className="flex items-center justify-center gap-2">
              <Button onClick={() => setNewProjectOpen(true)}>Criar Primeiro Projeto</Button>
              <Button variant="outline" onClick={() => navigate('/templates')}>Ver Templates</Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {projects.map((p) => (
              <Card
                key={p.id}
                className="relative cursor-pointer hover:shadow-md transition-shadow group"
                onClick={() => navigate(`/editor/${p.id}`)}
              >
                {p.thumbnail && (
                  <img
                    src={`${API}${p.thumbnail}`}
                    alt={p.name}
                    className="w-full aspect-square object-cover rounded-t-xl"
                  />
                )}
                <button
                  type="button"
                  className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 bg-white/80"
                  onClick={(e) => { e.stopPropagation(); setDeleteTarget({ id: p.id, name: p.name }) }}
                >
                  <Trash2 className="size-4" />
                </button>
                <CardHeader>
                  <CardTitle className="text-sm">{p.name}</CardTitle>
                  <CardDescription className="text-xs">
                    {p.canvas.width}x{p.canvas.height} &middot; {p.elements.length} elemento{p.elements.length !== 1 ? 's' : ''}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </main>

      <NewProjectDialog open={newProjectOpen} onOpenChange={setNewProjectOpen} />

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Projeto</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir &ldquo;{deleteTarget?.name}&rdquo;? Esta ação não pode ser desfeita.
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
