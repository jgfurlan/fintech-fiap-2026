import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from '../services/api'
import { usuario as formaDoUsuario } from '../services/formas'
import type { Usuario } from '../types'
import { SessaoContext, type Sessao } from './context'

const CHAVE = 'furlan_usuario'

// Com o armazenamento bloqueado pelo navegador, até ler a propriedade lança; a sessão segue só
// na memória.
function noArmazenamento(acao: () => void) {
  try {
    acao()
  } catch {
    return
  }
}

// As versões anteriores guardavam usuários com senha no localStorage; quem já usou o app
// ainda tem isso no navegador.
noArmazenamento(() =>
  Object.keys(localStorage)
    .filter((chave) => chave.startsWith('fintech_'))
    .forEach((chave) => localStorage.removeItem(chave)),
)

function lerSessao(): Usuario | null {
  let guardado: unknown = null
  noArmazenamento(() => {
    guardado = JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null')
  })
  return formaDoUsuario(guardado) ? guardado : null
}

export default function SessaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState(lerSessao)

  useEffect(() => {
    noArmazenamento(() => {
      if (usuario) sessionStorage.setItem(CHAVE, JSON.stringify(usuario))
      else sessionStorage.removeItem(CHAVE)
    })
  }, [usuario])

  const sessao = useMemo<Sessao>(
    () => ({
      usuario,
      entrar: async (email, senha) => setUsuario((await api.entrar(email, senha)).usuario),
      sair: () => setUsuario(null),
    }),
    [usuario],
  )

  return <SessaoContext value={sessao}>{children}</SessaoContext>
}
