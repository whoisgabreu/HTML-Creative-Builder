import { useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/useEditorStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function Header() {
  const navigate = useNavigate()
  const { project, setProjectName, saveProject } = useEditorStore()

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-white border-b shrink-0">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" className="text-xs" onClick={() => { saveProject(); navigate('/') }}>
          &larr; Dashboard
        </Button>
        <h1 className="text-sm font-bold text-primary">HTML Creative Builder</h1>
        <Input
          className="h-7 w-48 text-xs"
          value={project.name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProjectName(e.target.value)}
        />
      </div>
    </header>
  )
}
