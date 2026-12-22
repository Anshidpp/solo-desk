import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

export default function ProtectedRoute({ guest = false }) {
  const { session, loading } = useAuth()
  if (loading) return <p className="p-6 text-center text-muted-foreground">Loading…</p>
  if (guest) return session ? <Navigate to="/" replace /> : <Outlet />
  return session ? <Outlet /> : <Navigate to="/login" replace />
}
