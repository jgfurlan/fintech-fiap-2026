import { useMemo, useState, type ReactNode } from 'react'
import { api } from '../services/api'
import type { Usuario } from '../types'
import { SessaoContext, type Sessao } from './context'

const CHAVE = 'furlan_usuario'

// As versões anteriores guardavam usuários com senha no localStorage; quem já usou o app
// ainda tem isso no navegador.
Object.keys(localStorage)
  .filter((chave) => chave.startsWith('fintech_'))
  .forEach((chave) => localStorage.removeItem(chave))

function lerSessao(): Usuario | null {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null') as Usuario | null
  } catch {
    return null
  }
}

export default function SessaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState(lerSessao)

  const sessao = useMemo<Sessao>(() => {
    const guardar = (novo: Usuario) => {
      sessionStorage.setItem(CHAVE, JSON.stringify(novo))
      setUsuario(novo)
    }
    return {
      usuario,
      entrar: async (email, senha) => guardar((await api.entrar(email, senha)).usuario),
      sair: () => {
        sessionStorage.removeItem(CHAVE)
        setUsuario(null)
      },
      atualizarUsuario: guardar,
    }
  }, [usuario])

  return <SessaoContext value={sessao}>{children}</SessaoContext>
}
