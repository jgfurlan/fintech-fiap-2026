import { createContext, useContext } from 'react'
import type { Usuario } from '../types'

export interface Sessao {
  usuario: Usuario | null
  /** Verdadeiro enquanto o /api/me da abertura da página não respondeu. */
  carregando: boolean
  /** Mensagem quando a abertura falhou por outro motivo que não a falta de sessão (servidor fora do ar). */
  falhaNaAbertura: string | null
  recarregar: () => void
  /** Quando o pedido de sair falhou: a sessão pode seguir aberta no servidor. */
  saidaPendente: string | null
  tentarSairDeNovo: () => Promise<void>
  entrar: (email: string, senha: string) => Promise<void>
  sair: () => Promise<void>
  /** Para o perfil, que já tem o usuário da resposta do servidor; null depois de redefinir a senha. */
  definirUsuario: (usuario: Usuario | null) => void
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
