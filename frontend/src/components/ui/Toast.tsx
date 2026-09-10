import { useToastStore } from '@/lib/toast'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

const icons = {
  success: <CheckCircle2 className="size-4 text-green-500 shrink-0" />,
  error: <XCircle className="size-4 text-red-500 shrink-0" />,
  info: <Info className="size-4 text-blue-500 shrink-0" />,
}

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)
  const removeToast = useToastStore((s) => s.removeToast)

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]" role="region" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="flex items-start gap-2 rounded-lg border border-border bg-white dark:bg-card shadow-lg px-3 py-2.5 text-sm animate-in fade-in slide-in-from-top-2"
        >
          {icons[t.type]}
          <span className="flex-1 text-foreground break-words">{t.message}</span>
          <button
            type="button"
            aria-label="Fechar notificação"
            className="text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => removeToast(t.id)}
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  )
}