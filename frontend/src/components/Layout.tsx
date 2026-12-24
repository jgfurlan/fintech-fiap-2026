import { useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useSessao, useUsuario } from '../auth/context'
import Icone, { type NomeIcone } from './Icone'
import Marca from './Marca'

const ITENS: { para: string; rotulo: string; icone: NomeIcone }[] = [
  { para: '/', rotulo: 'Início', icone: 'inicio' },
  { para: '/receitas', rotulo: 'Receitas', icone: 'entrada' },
  { para: '/gastos', rotulo: 'Gastos', icone: 'saida' },
  { para: '/investimentos', rotulo: 'Investimentos', icone: 'grafico' },
  { para: '/objetivos', rotulo: 'Objetivos', icone: 'alvo' },
  { para: '/categorias', rotulo: 'Categorias', icone: 'categorias' },
  { para: '/perfil', rotulo: 'Perfil', icone: 'perfil' },
]

export default function Layout() {
  const usuario = useUsuario()
  const { sair } = useSessao()
  const { pathname } = useLocation()
  // O menu do celular vale só para a página em que foi aberto: navegar o fecha.
  const [abertoEm, setAbertoEm] = useState<string | null>(null)
  const aberto = abertoEm === pathname
  const botaoDoMenu = useRef<HTMLButtonElement>(null)

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[16rem_1fr]">
      <a href="#conteudo" className="sr-only z-10 rounded-lg bg-accent px-4 py-2 text-bg focus:not-sr-only focus:absolute focus:top-2 focus:left-2">
        Pular para o conteúdo
      </a>

      <header className="flex flex-col border-b border-line bg-surface md:sticky md:top-0 md:h-dvh md:border-r md:border-b-0">
        <div className="flex items-center justify-between p-4 md:p-5">
          <Marca />
          <button
            ref={botaoDoMenu}
            type="button"
            className="btn-icon md:hidden"
            aria-expanded={aberto}
            aria-controls="menu"
            aria-label="Menu"
            onClick={() => setAbertoEm(aberto ? null : pathname)}
          >
            <Icone nome={aberto ? 'fechar' : 'menu'} />
          </button>
        </div>

        <div id="menu" className={`flex-1 flex-col justify-between gap-6 px-3 pb-4 md:flex md:overflow-y-auto ${aberto ? 'flex' : 'hidden'}`}>
          <nav aria-label="Principal">
            <ul className="grid gap-1">
              {ITENS.map((item) => (
                <li key={item.para}>
                  <NavLink
                    to={item.para}
                    end={item.para === '/'}
                    onClick={() => {
                      setAbertoEm(null)
                      // Na mesma página o foco não muda sozinho, e o link some com o menu do celular.
                      if (item.para === pathname) botaoDoMenu.current?.focus()
                    }}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center gap-3 rounded-lg border-l-3 px-3 text-sm ${
                        isActive
                          ? 'border-accent bg-raised font-semibold text-fg'
                          : 'border-transparent text-muted hover:bg-raised hover:text-fg'
                      }`
                    }
                  >
                    <Icone nome={item.icone} />
                    {item.rotulo}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 rounded-xl bg-raised p-3">
            <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-bg">
              {usuario.nome.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1 text-sm font-medium wrap-anywhere">{usuario.nome}</span>
            <button type="button" className="btn-icon" onClick={() => void sair()} aria-label="Sair">
              <Icone nome="sair" />
            </button>
          </div>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1} className="mx-auto grid w-full max-w-6xl min-w-0 content-start gap-5 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  )
}
