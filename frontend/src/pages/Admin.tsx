import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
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
import { Shield, Users, LayoutGrid, Image as ImageIcon, Search, Trash2, RefreshCw, LogOut } from 'lucide-react'
import { toast } from '@/lib/toast'

interface AdminUser {
  id: string
  email: string
  name: string
  createdAt: string
  projectCount: number
  isAdmin: boolean
}

interface AnalyticsData {
  totalUsers: number
  totalCreatives: number
  avgCreativesPerUser: number
  totalTemplates: number
  totalComponents: number
  totalApiKeys: number
  topCreators: { name: string; email: string; count: number }[]
  recentSignups: { id: string; name: string; email: string; createdAt: string }[]
}

export function Admin() {
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [resetting, setResetting] = useState(false)

  const load = async () => {
    setError('')
    try {
      const [a, u] = await Promise.all([
        apiFetch<AnalyticsData>('/api/admin/analytics'),
        apiFetch<{ users: AdminUser[] }>('/api/admin/users'),
      ])
      setAnalytics(a)
      setUsers(u.users)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar painel')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    )
  }, [users, query])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/api/admin/users/${deleteTarget.id}`, { method: 'DELETE' })
      setDeleteTarget(null)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao excluir usuário')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const handleResetPassword = async () => {
    if (!resetTarget) return
    setResetting(true)
    try {
      await apiFetch(`/api/admin/users/${resetTarget.id}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ password: newPassword }),
      })
      toast.success('Senha redefinida com sucesso.')
      setNewPassword('')
      setResetTarget(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Falha ao redefinir senha')
    } finally {
      setResetting(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const stats = [
    { label: 'Contas cadastradas', value: analytics?.totalUsers ?? 0, icon: Users },
    { label: 'Criativos criados', value: analytics?.totalCreatives ?? 0, icon: LayoutGrid },
    { label: 'Média por usuário', value: analytics?.avgCreativesPerUser ?? 0, icon: ImageIcon },
  ]

  const secondary = [
    { label: 'Templates', value: analytics?.totalTemplates ?? 0 },
    { label: 'Componentes', value: analytics?.totalComponents ?? 0 },
    { label: 'Chaves MCP', value: analytics?.totalApiKeys ?? 0 },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background">
      <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-background border-b">
        <h1 className="text-lg font-bold text-primary flex items-center gap-2">
          <Shield className="size-5" /> Painel de Administração
        </h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground hidden sm:block">{currentUser?.name}</span>
          <Button variant="outline" size="sm" onClick={() => navigate('/')}>
            Voltar
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={handleLogout} title="Sair">
            <LogOut />
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {error && <p className="text-sm text-destructive">{error}</p>}

        <section>
          <h2 className="text-sm font-medium text-muted-foreground mb-4">Analytics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {stats.map((s) => (
              <Card key={s.label}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <s.icon className="size-4 text-muted-foreground" /> {s.label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{s.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex gap-6 mt-4 text-sm text-muted-foreground">
            {secondary.map((s) => (
              <span key={s.label}>
                <strong className="text-foreground">{s.value}</strong> {s.label}
              </span>
            ))}
          </div>
        </section>

        {analytics && (analytics.topCreators.length > 0 || analytics.recentSignups.length > 0) && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Top criadores</CardTitle>
                <CardDescription className="text-xs">Mais criativos gerados</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {analytics.topCreators.map((c) => (
                  <div key={c.email} className="flex items-center justify-between text-sm">
                    <span className="truncate">{c.name || c.email}</span>
                    <span className="text-muted-foreground text-xs">{c.count} criativo{c.count !== 1 ? 's' : ''}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Últimos cadastros</CardTitle>
                <CardDescription className="text-xs">Contas mais recentes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {analytics.recentSignups.map((u) => (
                  <div key={u.id} className="flex items-center justify-between text-sm">
                    <span className="truncate">{u.name || u.email}</span>
                    <span className="text-muted-foreground text-xs">{u.createdAt?.slice(0, 10)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        )}

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-muted-foreground">Usuários</h2>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por nome ou email..."
                className="h-8 pl-8 w-64"
              />
            </div>
          </div>

          {loading ? (
            <div className="rounded-lg border bg-white dark:bg-background overflow-hidden">
              <div className="p-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="h-3 w-32 bg-muted animate-pulse rounded" />
                    <div className="h-3 w-48 bg-muted animate-pulse rounded" />
                    <div className="h-3 w-24 bg-muted animate-pulse rounded ml-auto" />
                  </div>
                ))}
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum usuário encontrado.</p>
          ) : (
            <div className="rounded-lg border bg-white dark:bg-background overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="px-4 py-2.5 font-medium">Nome</th>
                    <th className="px-4 py-2.5 font-medium">Email</th>
                    <th className="px-4 py-2.5 font-medium">Cadastro</th>
                    <th className="px-4 py-2.5 font-medium text-center">Criativos</th>
                    <th className="px-4 py-2.5 font-medium">Papel</th>
                    <th className="px-4 py-2.5 font-medium text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => {
                    const isSelf = u.id === currentUser?.id
                    return (
                      <tr key={u.id} className="border-b last:border-b-0">
                        <td className="px-4 py-2.5">
                          {u.name}
                          {isSelf && <span className="ml-1 text-xs text-muted-foreground">(você)</span>}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">{u.email}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">{u.createdAt?.slice(0, 10)}</td>
                        <td className="px-4 py-2.5 text-center">{u.projectCount}</td>
                        <td className="px-4 py-2.5">
                          {u.isAdmin ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs font-medium">
                              <Shield className="size-3" /> Admin
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">Usuário</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 gap-1 text-xs"
                              onClick={() => { setResetTarget(u); setNewPassword('') }}
                            >
                              <RefreshCw className="size-3.5" /> Senha
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              disabled={u.isAdmin}
                              title={u.isAdmin ? 'A conta de administrador não pode ser excluída' : 'Excluir'}
                              onClick={() => setDeleteTarget(u)}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Dialog open={resetTarget !== null} onOpenChange={(open) => { if (!open) setResetTarget(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Redefinir senha</DialogTitle>
            <DialogDescription>
              Defina uma nova senha para <strong>{resetTarget?.name || resetTarget?.email}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="new-password" className="text-xs">Nova senha (mín. 6 caracteres)</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetTarget(null)}>Cancelar</Button>
            <Button onClick={handleResetPassword} disabled={resetting || newPassword.length < 6}>
              {resetting ? 'Salvando...' : 'Salvar senha'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir usuário</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir &ldquo;{deleteTarget?.name || deleteTarget?.email}&rdquo;?
              Todos os criativos, templates, componentes e chaves MCP do usuário também serão removidos.
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Excluindo...' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
