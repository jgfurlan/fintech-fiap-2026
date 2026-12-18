import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useSessao } from '../auth/context'
import { Carregando, Falha } from '../components/Aviso'
import Campo from '../components/Campo'
import Icone, { type NomeIcone } from '../components/Icone'
import Marca from '../components/Marca'
import { useFormulario } from '../hooks/useFormulario'
import { useTitulo } from '../hooks/useTitulo'

const DESTAQUES: { icone: NomeIcone; titulo: string; texto: string }[] = [
  { icone: 'transacoes', titulo: 'Entradas e saídas', texto: 'Tudo o que você recebe e gasta, num lugar só.' },
  { icone: 'categorias', titulo: 'Categorias com teto', texto: 'Um limite mensal para cada tipo de gasto.' },
  { icone: 'grafico', titulo: 'Seu saldo à vista', texto: 'Painel com a distribuição das despesas.' },
]

function Paisagem() {
  return (
    <svg viewBox="0 0 600 260" preserveAspectRatio="xMaxYMax slice" className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 w-full mask-r-from-70%" aria-hidden="true">
      <circle cx="450" cy="92" r="64" className="fill-accent/10" />
      <circle cx="450" cy="92" r="38" className="fill-accent/80" />
      <circle cx="437" cy="82" r="8" className="fill-bg/15" />
      <circle cx="462" cy="106" r="11" className="fill-bg/15" />
      <path d="M0 210 110 120l60 55 90-105 80 100 60-50 90 85 110-60v115H0z" className="fill-raised" />
      <path d="M0 240 90 185l80 45 100-70 110 75 90-40 130 50v15H0z" className="fill-surface" />
    </svg>
  )
}

export default function Login() {
  useTitulo('Entrar')
  const { usuario, carregando, entrar, saidaPendente, tentarSairDeNovo } = useSessao()
  const { state } = useLocation() as { state: { de?: string } | null }
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)

  const { erros, falha, enviando, aoEnviar } = useFormulario<'email' | 'senha'>(
    () => ({
      ...(!/^\S+@\S+\.\S+$/.test(email) && { email: 'Informe um e-mail válido, como nome@exemplo.com.' }),
      ...(!senha && { senha: 'Informe sua senha.' }),
    }),
    () => entrar(email, senha),
  )

  if (carregando) return <Carregando texto="Carregando..." />
  if (usuario) return <Navigate to={state?.de ?? '/'} replace />

  return (
    <main tabIndex={-1} className="grid min-h-dvh content-start lg:grid-cols-2 lg:content-stretch">
      <section className="relative grid content-start gap-6 overflow-hidden p-6 lg:p-12 lg:pb-64">
        <Marca grande />
        <p className="max-w-sm text-3xl font-semibold text-balance lg:mt-6 lg:text-5xl">
          Seu futuro financeiro <span className="text-accent">começa aqui.</span>
        </p>
        <ul className="relative z-1 hidden gap-4 lg:grid">
          {DESTAQUES.map((d) => (
            <li key={d.titulo} className="flex items-center gap-4">
              <Icone nome={d.icone} className="size-7 text-accent" />
              <span>
                <span className="block font-medium">{d.titulo}</span>
                <span className="block text-sm text-muted">{d.texto}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="absolute bottom-4 left-6 z-1 hidden rounded bg-surface px-2 py-1 text-xs text-muted lg:left-12 lg:block">
          © 2026 Furlan · FIAP ADS, turma 1TDSOA, grupo 46
        </p>
        <div className="hidden lg:block">
          <Paisagem />
        </div>
      </section>

      <div className="grid content-center justify-items-center p-4 lg:p-12">
        <div className="panel grid w-full max-w-md gap-5 lg:p-8">
          <h1 className="text-xl font-semibold">Entrar na sua conta</h1>
          {saidaPendente && <Falha mensagem={saidaPendente} aoTentar={() => void tentarSairDeNovo()} />}
          {falha && <Falha mensagem={falha} />}
          <form noValidate onSubmit={(e) => void aoEnviar(e)} className="grid gap-4">
            <Campo id="email" rotulo="E-mail" erro={erros.email}>
              {(controle) => (
                <div className="relative">
                  <input {...controle} type="email" autoComplete="username" className="control pr-11" value={email} onChange={(e) => setEmail(e.target.value)} />
                  <Icone nome="email" className="pointer-events-none absolute top-3 right-3 size-5 text-muted" />
                </div>
              )}
            </Campo>
            <Campo id="senha" rotulo="Senha" erro={erros.senha}>
              {(controle) => (
                <div className="relative">
                  <input {...controle} type={mostrarSenha ? 'text' : 'password'} autoComplete="current-password" className="control pr-12" value={senha} onChange={(e) => setSenha(e.target.value)} />
                  <button type="button" className="btn-icon absolute top-0 right-0" aria-label="Mostrar senha" aria-pressed={mostrarSenha} onClick={() => setMostrarSenha(!mostrarSenha)}>
                    <Icone nome={mostrarSenha ? 'olhoFechado' : 'olho'} />
                  </button>
                </div>
              )}
            </Campo>
            <button type="submit" className="btn-primary" disabled={enviando}>
              {enviando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
          <p className="flex flex-wrap justify-between gap-2 text-sm">
            <Link to="/esqueci-senha" className="link">
              Esqueci minha senha
            </Link>
            <Link to="/cadastro" className="link">
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}
