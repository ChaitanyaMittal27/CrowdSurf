import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute() {
  const { session } = useAuth()
  return session ? <Outlet /> : <Navigate to="/login" replace />
}

export default ProtectedRoute
