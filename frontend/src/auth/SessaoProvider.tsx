import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { aoPerderASessao, api } from '../services/api'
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
export default function SessaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let atual = true
    // Qualquer falha na abertura (401, servidor fora do ar) deixa a pessoa na tela de entrada.
    api.eu().then(
      (eu) => atual && setUsuario(eu),
      () => undefined,
    ).finally(() => atual && setCarregando(false))
    aoPerderASessao(() => setUsuario(null))
    return () => {
      atual = false
      aoPerderASessao(undefined)
    }
  }, [])

  const sessao = useMemo<Sessao>(
    () => ({
      usuario,
      carregando,
      entrar: async (email, senha) => setUsuario(await api.entrar(email, senha)),
      sair: async () => {
        // O servidor invalida a sessão; mesmo se o pedido falhar, esta aba deixa de mostrar a conta.
        await api.sair().catch(() => undefined)
        setUsuario(null)
      },
      definirUsuario: setUsuario,
    }),
    [usuario, carregando],
  )

  return <SessaoContext value={sessao}>{children}</SessaoContext>
}
