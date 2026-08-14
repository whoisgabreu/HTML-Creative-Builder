import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
  const { project, setProjectName, saveProject, isSaving, isDirty } = useEditorStore()
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [savedFlash, setSavedFlash] = useState(false)

  const handleSave = async () => {
    try {
      await saveProject()
      setSavedFlash(true)
      setTimeout(() => setSavedFlash(false), 2000)
    } catch {
      /* apiFetch já exibe o erro via redirect/throw */
    }
  }

  const handleDashboard = () => {
    if (isDirty) {
      setLeaveOpen(true)
    } else {
      navigate('/')
    }
  }

  const handleLeave = () => {
    setLeaveOpen(false)
    navigate('/')
  }

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-white border-b shrink-0">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="text-xs" onClick={handleDashboard}>
          &larr; Dashboard
        </Button>
        <h1 className="text-sm font-bold text-primary">HTML Creative Builder</h1>
        <Input
          className="h-7 w-48 text-xs"
          value={project.name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProjectName(e.target.value)}
        />
        <Button size="sm" onClick={handleSave} disabled={isSaving || !isDirty} className="text-xs">
          {savedFlash ? 'Salvo ✓' : isSaving ? 'Salvando…' : 'Salvar'}
        </Button>
      </div>

      <AlertDialog open={leaveOpen} onOpenChange={(open) => { if (!open) setLeaveOpen(false) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sair sem salvar?</AlertDialogTitle>
            <AlertDialogDescription>
              Você tem alterações não salvas neste criativo. Sair agora descartará essas alterações.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setLeaveOpen(false)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleLeave}>Sair sem salvar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  )
}
