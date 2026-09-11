import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/lib/toast'
import { toggleTheme } from '@/lib/theme'
import { Camera, Moon, Sun } from 'lucide-react'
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

export function Header() {
  const navigate = useNavigate()
  const { project, setProjectName, saveProject, saveCover, isSaving, isDirty, isPersisted } = useEditorStore()
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [savedFlash, setSavedFlash] = useState(false)
  const [coverLoading, setCoverLoading] = useState(false)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const handleSave = async () => {
    try {
      await saveProject()
      setSavedFlash(true)
      setTimeout(() => setSavedFlash(false), 2000)
      toast.success('Projeto salvo.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Falha ao salvar o projeto.')
    }
  }

  const handleCover = async () => {
    if (coverLoading) return
    setCoverLoading(true)
    try {
      if (!isPersisted) await saveProject()
      await saveCover()
      toast.success('Capa atualizada.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Falha ao gerar a capa.')
    } finally {
      setCoverLoading(false)
    }
  }

  const handleDashboard = () => {
    if (isDirty) {
      setLeaveOpen(true)
    } else {
      navigate('/')
    }
  }

  const handleToggleTheme = () => {
    const next = toggleTheme()
    setDark(next === 'dark')
  }

  return (
    <>
      <div className="fixed top-3 left-3 z-40 flex items-center gap-2 px-2 py-1.5 bg-white/80 dark:bg-background/80 backdrop-blur-md border border-border rounded-lg shadow-sm">
        <Button variant="ghost" size="icon-sm" onClick={handleDashboard} title="Dashboard" aria-label="Voltar ao Dashboard">
          <span className="text-xs">&larr;</span>
        </Button>
        <Input
          className="h-6 w-36 text-xs bg-transparent border-none focus:ring-0 p-0"
          value={project.name}
          onChange={(e) => setProjectName(e.target.value)}
          aria-label="Nome do projeto"
        />
        <Button size="sm" variant={isDirty ? 'default' : 'ghost'} className="text-[10px] h-6 px-2" onClick={handleSave} disabled={isSaving || !isDirty}>
          {savedFlash ? '✓' : isSaving ? '…' : 'Salvar'}
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handleCover}
          disabled={coverLoading}
          title="Atualizar capa do criativo"
          aria-label="Atualizar capa do criativo"
        >
          {coverLoading ? <span className="text-[10px]">…</span> : <Camera className="size-3.5" />}
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handleToggleTheme}
          title={dark ? 'Modo claro' : 'Modo escuro'}
          aria-label={dark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
        >
          {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
        </Button>
      </div>

      <AlertDialog open={leaveOpen} onOpenChange={(open) => { if (!open) setLeaveOpen(false) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sair sem salvar?</AlertDialogTitle>
            <AlertDialogDescription>
              Alterações não salvas serão descartadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setLeaveOpen(false)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setLeaveOpen(false); navigate('/') }}>Sair</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}