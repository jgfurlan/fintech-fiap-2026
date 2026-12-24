import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useUsuario } from '../auth/context'
import { Carregando, Falha } from '../components/Aviso'
import Cabecalho from '../components/Cabecalho'
import Icone, { type NomeIcone } from '../components/Icone'
import { useDados } from '../hooks/useDados'
import { api } from '../services/api'
import { formatarDataHora, formatarMoeda } from '../utils/format'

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
  const carregar = useCallback(() => api.painel(), [])
  const { dados, erro, recarregar } = useDados(carregar)
  const gastos = dados && Object.entries(dados.gastosPorCategoria).sort((a, b) => b[1] - a[1])
  const ultimo = dados?.ultimoGasto

  return (
    <>
      <Cabecalho titulo={`Olá, ${usuario.nome.split(' ')[0]}`} subtitulo={`${usuario.nome}, este é o seu mês até agora.`} nomeDaAba="Início">
        <div className="flex flex-wrap gap-3">
          <Link to="/receitas" state={{ novo: true }} className="btn-secondary">
            <Icone nome="mais" />
            Nova receita
          </Link>
          <Link to="/gastos" state={{ novo: true }} className="btn-primary">
            <Icone nome="mais" />
            Novo gasto
          </Link>
        </div>
      </Cabecalho>

      {erro && <Falha mensagem={erro} aoTentar={recarregar} />}
      {!dados && !erro && <Carregando texto="Carregando o painel..." />}

      {dados && gastos && (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Indicador titulo="Recebimentos do mês" valor={formatarMoeda(dados.recebimentosDoMes)} detalhe="receitas deste mês" icone="entrada" cor="text-positive" />
            <Indicador titulo="Gastos do mês" valor={formatarMoeda(dados.gastosDoMes)} detalhe="gastos deste mês" icone="saida" cor="text-negative" />
            <Indicador titulo="Saldo do mês" valor={formatarMoeda(dados.saldoDoMes)} detalhe="recebimentos menos gastos" icone="carteira" />
            <Indicador titulo="Total investido" valor={formatarMoeda(dados.totalInvestido)} detalhe="todos os investimentos" icone="grafico" />
          </ul>

          <div className="grid items-start gap-4 lg:grid-cols-2">
            <section className="panel grid gap-3" aria-labelledby="ultimo-gasto">
              <div className="flex items-center justify-between gap-3">
                <h2 id="ultimo-gasto" className="font-semibold">
                  Último gasto
                </h2>
                <Link to="/gastos" className="link inline-flex min-h-6 items-center text-sm">
                  Ver gastos
                </Link>
              </div>
              {ultimo ? (
                <div className="wrap-anywhere">
                  <p className="font-medium">{ultimo.descricao ?? ultimo.categoriaNome}</p>
                  <p className="text-sm text-muted">
                    {ultimo.categoriaNome} · {formatarDataHora(ultimo.dataHora)}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-negative">{formatarMoeda(ultimo.valor)}</p>
                </div>
              ) : (
                <p className="text-muted">Nenhum gasto registrado ainda.</p>
              )}
            </section>

            <section className="panel grid gap-4" aria-labelledby="distribuicao">
              <h2 id="distribuicao" className="font-semibold">
                Gastos do mês por categoria
              </h2>
              {gastos.length === 0 ? <p className="text-muted">Nenhum gasto neste mês.</p> : <Distribuicao gastos={gastos} total={dados.gastosDoMes} />}
            </section>
          </div>
        </>
      )}
    </>
  )
}
