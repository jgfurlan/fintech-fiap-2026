import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useUsuario } from '../auth/context'
import { Carregando, Falha } from '../components/Aviso'
import Cabecalho from '../components/Cabecalho'
import Icone, { type NomeIcone } from '../components/Icone'
import { useDados } from '../hooks/useDados'
import { api } from '../services/api'
import { formatarData, formatarMoeda } from '../utils/format'

// Todas passam de 3:1 contra surface; a legenda repete nome e valor, então a cor não é o único sinal.
const CORES = ['#e091ae', '#9a9cf0', '#6fd6a3', '#f2c879', '#79c8f2', '#b6b5c8']

function Indicador({ titulo, valor, detalhe, icone, cor = 'text-fg' }: { titulo: string; valor: string; detalhe: string; icone: NomeIcone; cor?: string }) {
  return (
    <li className="panel grid gap-1">
      <h2 className="flex items-center justify-between gap-2 text-sm text-muted">
        {titulo}
        <Icone nome={icone} className="size-5 text-accent" />
      </h2>
      <p className={`text-2xl font-semibold wrap-anywhere ${cor}`}>{valor}</p>
      <p className="text-xs text-muted">{detalhe}</p>
    </li>
  )
}

function Distribuicao({ gastos, total }: { gastos: [string, number][]; total: number }) {
  const fatias = gastos.map(([nome, valor], i) => ({
    nome,
    valor,
    cor: CORES[i % CORES.length],
    parte: (valor / total) * 100,
    inicio: (gastos.slice(0, i).reduce((soma, [, v]) => soma + v, 0) / total) * 100,
  }))
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="relative size-44">
        <svg viewBox="0 0 42 42" className="size-full -rotate-90" aria-hidden="true">
          {fatias.map((f) => (
            <circle key={f.nome} cx="21" cy="21" r="17" fill="none" stroke={f.cor} strokeWidth="6" pathLength="100" strokeDasharray={`${f.parte} ${100 - f.parte}`} strokeDashoffset={-f.inicio} />
          ))}
        </svg>
        <p className="absolute inset-0 grid place-content-center text-center">
          <span className="text-sm font-semibold">{formatarMoeda(total)}</span>
          <span className="text-xs text-muted">em gastos</span>
        </p>
      </div>
      <ul className="grid min-w-0 flex-1 basis-44 gap-2">
        {fatias.map((f) => (
          <li key={f.nome} className="flex gap-2 text-sm">
            <span aria-hidden="true" className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: f.cor }} />
            <span className="min-w-0 wrap-anywhere">
              <span className="block">{f.nome}</span>
              <span className="block text-muted">
                {formatarMoeda(f.valor)} ({Math.round(f.parte)}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Painel() {
  const usuario = useUsuario()
  const carregar = useCallback(() => api.resumo(usuario.id), [usuario.id])
  const { dados, erro, recarregar } = useDados(carregar)
  const gastos = dados && Object.entries(dados.despesasPorCategoria).sort((a, b) => b[1] - a[1])

  return (
    <>
      <Cabecalho titulo={`Olá, ${usuario.nome.split(' ')[0]}`} subtitulo="Que bom te ver por aqui." nomeDaAba="Início">
        <Link to="/transacoes" state={{ nova: true }} className="btn-primary">
          <Icone nome="mais" />
          Nova transação
        </Link>
      </Cabecalho>

      {erro && <Falha mensagem={erro} aoTentar={recarregar} />}
      {!dados && !erro && <Carregando texto="Carregando o painel..." />}

      {dados && gastos && (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Indicador titulo="Saldo" valor={formatarMoeda(dados.saldoAtual)} detalhe="entradas menos saídas" icone="carteira" />
            <Indicador titulo="Entradas" valor={formatarMoeda(dados.totalReceitas)} detalhe="todo o período" icone="entrada" cor="text-positive" />
            <Indicador titulo="Saídas" valor={formatarMoeda(dados.totalDespesas)} detalhe="todo o período" icone="saida" cor="text-negative" />
            <Indicador titulo="Transações" valor={String(dados.quantidadeTransacoes)} detalhe="registradas" icone="transacoes" />
          </ul>

          <div className="grid items-start gap-4 lg:grid-cols-2">
            <section className="panel grid gap-3" aria-labelledby="recentes">
              <div className="flex items-center justify-between gap-3">
                <h2 id="recentes" className="font-semibold">
                  Transações recentes
                </h2>
                <Link to="/transacoes" className="link inline-flex min-h-6 items-center text-sm">
                  Ver todas
                </Link>
              </div>
              {dados.ultimasTransacoes.length === 0 ? (
                <p className="text-muted">Nenhuma transação ainda.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {dados.ultimasTransacoes.map((t) => (
                    <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <span className="min-w-0 flex-1 basis-40 wrap-anywhere">
                        <span className="block text-sm font-medium">{t.descricao}</span>
                        <span className="block text-xs text-muted">
                          {t.categoriaNome} · {formatarData(t.data)}
                        </span>
                      </span>
                      <span className={`shrink-0 text-sm font-semibold ${t.tipo === 'RECEITA' ? 'text-positive' : 'text-negative'}`}>
                        {t.tipo === 'RECEITA' ? '+ ' : '- '}
                        {formatarMoeda(t.valor)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel grid gap-4" aria-labelledby="distribuicao">
              <h2 id="distribuicao" className="font-semibold">
                Distribuição dos gastos
              </h2>
              {gastos.length === 0 ? <p className="text-muted">Nenhum gasto registrado ainda.</p> : <Distribuicao gastos={gastos} total={dados.totalDespesas} />}
            </section>
          </div>
        </>
      )}
    </>
  )
}
