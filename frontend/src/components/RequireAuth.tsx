import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSessao } from '../auth/context'
import { Carregando } from './Aviso'

export default function RequireAuth() {
  const { usuario, carregando } = useSessao()
  const local = useLocation()
  if (carregando) return <Carregando texto="Carregando..." />
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />
  return <Outlet />
}
