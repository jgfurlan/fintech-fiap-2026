import { createContext, useContext } from 'react'
import type { Usuario } from '../types'

export interface Sessao {
  usuario: Usuario | null
  entrar: (email: string, senha: string) => Promise<void>
  sair: () => void
  atualizarUsuario: (usuario: Usuario) => void
}

export const SessaoContext = createContext<Sessao | null>(null)

export function useSessao() {
  const sessao = useContext(SessaoContext)
  if (!sessao) throw new Error('useSessao precisa estar dentro de SessaoProvider')
  return sessao
}

/** Para as telas protegidas, onde RequireAuth já garantiu o usuário. */
export function useUsuario() {
  const { usuario } = useSessao()
  if (!usuario) throw new Error('Tela protegida aberta sem usuário')
  return usuario
}
