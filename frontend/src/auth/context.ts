import { createContext, useContext } from 'react'
import type { Usuario } from '../types'

export interface Sessao {
  usuario: Usuario | null
  /** Verdadeiro enquanto o /api/me da abertura da página não respondeu. */
  carregando: boolean
  entrar: (email: string, senha: string) => Promise<void>
  sair: () => Promise<void>
  /** Para o cadastro e o perfil, que já têm o usuário da resposta do servidor. */
  definirUsuario: (usuario: Usuario) => void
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
