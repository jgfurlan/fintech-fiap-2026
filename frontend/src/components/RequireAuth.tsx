import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSessao } from '../auth/context'

export default function RequireAuth() {
  const { usuario } = useSessao()
  const local = useLocation()
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />
  return <Outlet />
}
