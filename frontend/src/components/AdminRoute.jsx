import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import LoadingSpinner from './common/LoadingSpinner'

export default function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()

  if (loading) return <LoadingSpinner fullPage label="Checking your session..." />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}
