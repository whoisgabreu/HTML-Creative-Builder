import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { apiFetch } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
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
import { Copy, KeyRound, Trash2, LogOut } from 'lucide-react'
import { toast } from '@/lib/toast'

interface McpKey {
  id: string
  name: string
  prefix: string
  createdAt: string
  lastUsedAt: string | null
}

export function Settings() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const [keys, setKeys] = useState<McpKey[]>([])
  const [origin, setOrigin] = useState('http://localhost:8000')
  const [keyName, setKeyName] = useState('Claude')
  const [newKey, setNewKey] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [revokeTarget, setRevokeTarget] = useState<McpKey | null>(null)

  const loadKeys = async () => {
    try {
      const [k, o] = await Promise.all([
        apiFetch<{ keys: McpKey[] }>('/api/auth/keys'),
        apiFetch<{ origin: string }>('/api/auth/mcp-origin'),
      ])
      setKeys(k.keys)
      setOrigin(o.origin.replace(/\/+$/, ''))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar chaves')
    }
  }

  useEffect(() => {
    loadKeys()
  }, [])

  const handleCreate = async () => {
    setError('')
    try {
      const r = await apiFetch<{ key: string }>('/api/auth/keys', {
        method: 'POST',
        body: JSON.stringify({ name: keyName || 'MCP Key' }),
      })
      setNewKey(r.key)
      await loadKeys()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao criar chave')
    }
  }

  const handleRevoke = async () => {
    if (!revokeTarget) return
    try {
      await apiFetch(`/api/auth/keys/${revokeTarget.id}`, { method: 'DELETE' })
      toast.success('Chave revogada.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Falha ao revogar chave')
    }
    setRevokeTarget(null)
    setNewKey(null)
    await loadKeys()
  }

  const mcpConfig = newKey
    ? JSON.stringify(
        {
          mcpServers: {
            'html-creative-builder': {
              type: 'remote',
              url: `${origin}/mcp`,
              headers: {
                Authorization: `Bearer ${newKey}`,
              },
            },
          },
        },
        null,
        2,
      )
    : ''

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${label} copiado!`)
    } catch {
      toast.error('Não foi possível copiar.')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background">
      <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-background border-b">
        <h1 className="text-lg font-bold text-primary">Configurações</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/')}>
            Voltar
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut /> Sair
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Perfil</CardTitle>
            <CardDescription>Seus dados de acesso</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">Nome:</span> {user?.name}
            </p>
            <p>
              <span className="font-medium text-foreground">Email:</span> {user?.email}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="size-4" /> Chaves do MCP Server
            </CardTitle>
            <CardDescription>
              Cada chave conecta um MCP Server à sua conta. Os criativos gerados por ele são
              salvos automaticamente na sua biblioteca.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input value={keyName} onChange={(e) => setKeyName(e.target.value)} placeholder="Nome da chave (ex: Claude)" className="max-w-60" />
              <Button onClick={handleCreate}>Gerar nova chave</Button>
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            {keys.length > 0 ? (
              <div className="space-y-2">
                {keys.map((k) => (
                  <div key={k.id} className="flex items-center justify-between border rounded-lg px-3 py-2 text-sm">
                    <div>
                      <p className="font-medium">{k.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {k.prefix}… · criada em {k.createdAt?.slice(0, 10)}
                        {k.lastUsedAt ? ` · último uso ${k.lastUsedAt?.slice(0, 10)}` : ' · nunca usada'}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => setRevokeTarget(k)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nenhuma chave ainda. Gere uma para conectar seu MCP Server.
              </p>
            )}

            {newKey && (
              <div className="border border-primary/30 bg-primary/5 rounded-lg p-4 space-y-3">
                <p className="text-sm font-medium">Sua nova chave (guarde agora — não será mostrada novamente)</p>
                <div className="flex gap-2">
                  <code className="flex-1 text-xs bg-black/5 dark:bg-white/10 rounded px-2 py-1.5 break-all">{newKey}</code>
                  <Button size="sm" variant="outline" onClick={() => copy(newKey, 'Chave')}>
                    <Copy /> Copiar
                  </Button>
                </div>
                <div className="space-y-2">
                  <Label>Config para Claude Desktop / opencode (salve como mcp.json)</Label>
                  <Textarea readOnly value={mcpConfig} rows={10} className="font-mono text-xs" />
                  <Button size="sm" variant="outline" onClick={() => copy(mcpConfig, 'Config MCP')}>
                    <Copy /> Copiar config
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <AlertDialog open={revokeTarget !== null} onOpenChange={(open) => { if (!open) setRevokeTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revogar chave MCP</AlertDialogTitle>
            <AlertDialogDescription>
              A chave &ldquo;{revokeTarget?.name}&rdquo; será desativada imediatamente. Servidores MCP que a usam
              não conseguirão mais conectar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setRevokeTarget(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleRevoke}>Revogar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
