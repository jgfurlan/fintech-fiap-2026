import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { aoPerderASessao, ApiError, api } from '../services/api'
import type { Usuario } from '../types'
import { SessaoContext, type Sessao } from './context'

// Versões anteriores guardavam usuários com senha no localStorage e o usuário no sessionStorage;
// quem já usou o app ainda tem isso no navegador. Com o armazenamento bloqueado até ler a
// propriedade lança, e a limpeza é só um cuidado.
try {
  Object.keys(localStorage)
    .filter((chave) => chave.startsWith('fintech_'))
    .forEach((chave) => localStorage.removeItem(chave))
  sessionStorage.removeItem('furlan_usuario')
} catch {
  // armazenamento bloqueado: não há o que apagar
}

// Nada da sessão fica no navegador (nem localStorage, nem sessionStorage): quem vale é o cookie
// HttpOnly da API, e o usuário vem de GET /api/me.
const SAIDA_NAO_CONFIRMADA =
  'Não foi possível encerrar sua sessão no servidor. Ela pode continuar aberta neste navegador.'

export default function SessaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [falhaNaAbertura, setFalhaNaAbertura] = useState<string | null>(null)
  const [saidaPendente, setSaidaPendente] = useState<string | null>(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let atual = true
    api.eu().then(
      (eu) => atual && setUsuario(eu),
      (erro: unknown) => {
        // 401 é só "não há sessão"; servidor fora do ar ou 5xx não pode passar por isso.
        if (atual && !(erro instanceof ApiError && erro.status === 401)) {
          setFalhaNaAbertura(erro instanceof Error ? erro.message : 'Não foi possível abrir sua sessão.')
        }
      },
    ).finally(() => atual && setCarregando(false))
    aoPerderASessao(() => setUsuario(null))
    return () => {
      atual = false
      aoPerderASessao(undefined)
    }
  }, [tentativa])

  const sessao = useMemo<Sessao>(() => {
    async function encerrar() {
      try {
        await api.sair()
        setSaidaPendente(null)
      } catch (erro) {
        // 401: a sessão já não valia, então não há o que encerrar.
        setSaidaPendente(erro instanceof ApiError && erro.status === 401 ? null : SAIDA_NAO_CONFIRMADA)
      }
    }
    return {
      usuario,
      carregando,
      falhaNaAbertura,
      recarregar: () => {
        setCarregando(true)
        setFalhaNaAbertura(null)
        setTentativa((n) => n + 1)
      },
      saidaPendente,
      tentarSairDeNovo: encerrar,
      entrar: async (email, senha) => {
        setUsuario(await api.entrar(email, senha))
        setSaidaPendente(null)
      },
      sair: async () => {
        // Os dados somem da tela mesmo se o servidor não confirmar (a tela de entrada avisa), mas só depois
        // da resposta: sair da página antes dela cancelaria o pedido e deixaria a sessão aberta.
        await encerrar()
        setUsuario(null)
      },
      definirUsuario: setUsuario,
    }
  }, [usuario, carregando, falhaNaAbertura, saidaPendente])

  return <SessaoContext value={sessao}>{children}</SessaoContext>
}
