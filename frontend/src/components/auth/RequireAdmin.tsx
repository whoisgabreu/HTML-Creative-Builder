import { type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import RequireAuth from '@/components/auth/RequireAuth'
import { useAuthStore } from '@/store/useAuthStore'

function RequireAdmin({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user)

  if (!user?.isAdmin) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export default function RequireAdminWrapper({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <RequireAdmin>{children}</RequireAdmin>
    </RequireAuth>
  )
}
