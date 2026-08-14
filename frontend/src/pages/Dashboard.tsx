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

export function Dashboard() {
  const navigate = useNavigate()
  const { projects, loadProjects, createProject, deleteProject } = useEditorStore()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    loadProjects().finally(() => setLoading(false))
  }, [])

  const handleNew = async () => {
    const id = await createProject()
    navigate(`/editor/${id}`)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteProject(deleteTarget.id)
    setDeleteTarget(null)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b">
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
          <Button size="sm" onClick={handleNew}>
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
          <p className="text-sm text-muted-foreground">Carregando...</p>
        ) : projects.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-sm text-muted-foreground mb-4">Nenhum projeto ainda</p>
            <p className="text-xs text-muted-foreground mb-6">
              Criativos gerados pelo seu MCP Server aparecem aqui automaticamente.
            </p>
            <Button onClick={handleNew}>Criar Primeiro Projeto</Button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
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
