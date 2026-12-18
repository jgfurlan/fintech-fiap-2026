import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSessao } from '../auth/context'
import { Carregando, Falha } from './Aviso'

export default function RequireAuth() {
  const { usuario, carregando, falhaNaAbertura, recarregar } = useSessao()
  const local = useLocation()
  if (carregando) return <Carregando texto="Carregando..." />
  if (falhaNaAbertura) {
    return (
      <div className="p-6">
        <Falha mensagem={falhaNaAbertura} aoTentar={recarregar} />
      </div>
    )
  }
  if (!usuario) return <Navigate to="/login" replace state={{ de: local.pathname }} />
  return <Outlet />
}
