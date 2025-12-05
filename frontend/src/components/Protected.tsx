import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'

export function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <p>Checking authentication…</p>
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

