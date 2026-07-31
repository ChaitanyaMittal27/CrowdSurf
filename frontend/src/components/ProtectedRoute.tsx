import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../types/auth'

type ProtectedRouteProps = {
  allowedRoles?: Role[]
}

function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { session } = useAuth()

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
