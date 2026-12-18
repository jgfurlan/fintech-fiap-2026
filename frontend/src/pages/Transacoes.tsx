import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useUsuario } from '../auth/context'
import { Carregando, Confirmacao, Falha } from '../components/Aviso'
import Cabecalho from '../components/Cabecalho'
import Campo from '../components/Campo'
import Dialogo from '../components/Dialogo'
import Icone from '../components/Icone'
import { useDados } from '../hooks/useDados'
import { useFormulario } from '../hooks/useFormulario'
import { api } from '../services/api'
import type { Categoria, DadosTransacao, TipoTransacao, Transacao } from '../types'
import { escreverValor, formatarData, formatarMoeda, hoje, lerValor, recusarTecla, SO_NUMEROS, soValor } from '../utils/format'

const FILTROS = [
  { valor: 'TODAS', rotulo: 'Todas' },
  { valor: 'RECEITA', rotulo: 'Receitas' },
  { valor: 'DESPESA', rotulo: 'Despesas' },
] as const

function Valor({ transacao: t }: { transacao: Transacao }) {
  return (
    <span className={`font-semibold whitespace-nowrap ${t.tipo === 'RECEITA' ? 'text-positive' : 'text-negative'}`}>
      {t.tipo === 'RECEITA' ? '+ ' : '- '}
      {formatarMoeda(t.valor)}
    </span>
  )
}

interface PropsFormulario {
  transacao: Transacao | null
  categorias: Categoria[]
  aoSalvar: (dados: DadosTransacao) => Promise<void>
  aoCancelar: () => void
}

function Formulario({ transacao, categorias, aoSalvar, aoCancelar }: PropsFormulario) {
  const usuario = useUsuario()
  const [tipo, setTipo] = useState<TipoTransacao>(transacao?.tipo ?? 'DESPESA')
  const [descricao, setDescricao] = useState(transacao?.descricao ?? '')
  const [valor, setValor] = useState(transacao ? escreverValor(transacao.valor) : '')
  const [data, setData] = useState(transacao?.data ?? hoje())
  const [categoriaId, setCategoriaId] = useState(transacao ? String(transacao.categoriaId) : '')
  const [observacao, setObservacao] = useState(transacao?.observacao ?? '')
  const opcoes = categorias.filter((c) => c.tipo === tipo || c.tipo === 'AMBOS' || String(c.id) === categoriaId)

  const { erros, falha, enviando, aoEnviar } = useFormulario<'descricao' | 'valor' | 'data' | 'categoria'>(
    () => ({
      ...(descricao.trim().length < 2 && { descricao: 'Informe uma descrição com pelo menos 2 letras.' }),
      ...(!lerValor(valor) && { valor: 'Informe um valor maior que zero, como 1234,56.' }),
      ...(!data && { data: 'Informe uma data válida.' }),
      ...(!categoriaId && { categoria: 'Escolha uma categoria.' }),
    }),
    () =>
      aoSalvar({
        descricao: descricao.trim(),
        valor: lerValor(valor)!,
        data,
        tipo,
        usuarioId: usuario.id,
        categoriaId: Number(categoriaId),
        observacao: observacao.trim(),
      }),
  )

  return (
    <form noValidate onSubmit={(e) => void aoEnviar(e)} className="grid gap-4">
      {falha && <Falha mensagem={falha} />}
      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="mb-1.5 text-sm font-medium">Tipo</legend>
        {(['DESPESA', 'RECEITA'] as const).map((opcao) => (
          <label key={opcao} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-control px-3 has-checked:border-accent has-checked:bg-raised">
            <input
              type="radio"
              name="tipo"
              className="accent-accent"
              checked={tipo === opcao}
              onChange={() => {
                setTipo(opcao)
                setCategoriaId('')
              }}
            />
            {opcao === 'RECEITA' ? 'Receita' : 'Despesa'}
          </label>
        ))}
      </fieldset>

      <Campo id="descricao" rotulo="Descrição" erro={erros.descricao}>
        {(controle) => <input {...controle} maxLength={150} className="control" value={descricao} onChange={(e) => setDescricao(e.target.value)} />}
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="valor" rotulo="Valor (R$)" erro={soValor(valor) ? erros.valor : SO_NUMEROS}>
          {(controle) => <input {...controle} inputMode="decimal" autoComplete="off" placeholder="0,00" className="control" value={valor} onKeyDown={recusarTecla} onChange={(e) => setValor(e.target.value)} />}
        </Campo>
        <Campo id="data" rotulo="Data" erro={erros.data}>
          {(controle) => <input {...controle} type="date" className="control" value={data} onChange={(e) => setData(e.target.value)} />}
        </Campo>
      </div>

      <Campo id="categoria" rotulo="Categoria" erro={erros.categoria}>
        {(controle) => (
          <select {...controle} className="control" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
            <option value="">Escolha uma categoria</option>
            {opcoes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        )}
      </Campo>

      <Campo id="observacao" rotulo="Observação" opcional>
        {(controle) => <input {...controle} maxLength={255} className="control" value={observacao} onChange={(e) => setObservacao(e.target.value)} />}
      </Campo>

      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={aoCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={enviando}>
          {transacao ? 'Salvar alterações' : 'Criar transação'}
        </button>
      </div>
    </form>
  )
}

export default function Transacoes() {
  const usuario = useUsuario()
  const carregar = useCallback(() => Promise.all([api.transacoes(usuario.id), api.categorias()]), [usuario.id])
  const { dados, erro, recarregar } = useDados(carregar)

  const local = useLocation()
  const navegar = useNavigate()
  const pediuNova = Boolean((local.state as { nova?: boolean } | null)?.nova)

  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]['valor']>('TODAS')
  const [busca, setBusca] = useState('')
  // undefined: diálogo fechado; null: transação nova.
  const [editando, setEditando] = useState<Transacao | null | undefined>(pediuNova ? null : undefined)
  const [confirmacao, setConfirmacao] = useState('')
  const [falha, setFalha] = useState('')

  const [transacoes, categorias] = dados ?? [[], []]
  const termo = busca.trim().toLowerCase()
  const visiveis = transacoes.filter(
    (t) => (filtro === 'TODAS' || t.tipo === filtro) && `${t.descricao} ${t.categoriaNome ?? ''}`.toLowerCase().includes(termo),
  )

  function abrir(transacao: Transacao | null) {
    setConfirmacao('')
    setFalha('')
    setEditando(transacao)
  }

  function fechar() {
    setEditando(undefined)
    // Sem limpar o estado, recarregar a página reabriria o formulário.
    if (pediuNova) void navegar('.', { replace: true, state: null })
  }

  async function salvar(novos: DadosTransacao) {
    if (editando) await api.salvarTransacao(editando.id, novos)
    else await api.criarTransacao(novos)
    fechar()
    setConfirmacao(editando ? 'Transação atualizada.' : 'Transação criada.')
    recarregar()
  }

  async function excluir(transacao: Transacao) {
    if (!window.confirm(`Excluir a transação "${transacao.descricao}"?`)) return
    setConfirmacao('')
    setFalha('')
    try {
      await api.excluirTransacao(transacao.id)
      setConfirmacao('Transação excluída.')
      recarregar()
    } catch (e) {
      setFalha((e as Error).message)
    }
  }

  return (
    <>
      <Cabecalho titulo="Transações" subtitulo="Suas entradas e saídas, da mais recente para a mais antiga.">
        <button type="button" className="btn-primary" disabled={!dados} onClick={() => abrir(null)}>
          <Icone nome="mais" />
          Nova transação
        </button>
      </Cabecalho>

      <Confirmacao mensagem={confirmacao} />
      {falha && <Falha mensagem={falha} />}
      {erro && <Falha mensagem={erro} aoTentar={recarregar} />}
      {!dados && !erro && <Carregando texto="Carregando transações..." />}

      {dados && (
        <section className="panel grid gap-4" aria-label="Lista de transações">
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid min-w-0 flex-1 basis-56 gap-1.5 text-sm font-medium">
              Buscar
              <input type="search" className="control font-normal" placeholder="Descrição ou categoria" value={busca} onChange={(e) => setBusca(e.target.value)} />
            </label>
            <div role="group" aria-label="Filtrar por tipo" className="flex flex-wrap gap-2">
              {FILTROS.map((f) => (
                <button key={f.valor} type="button" aria-pressed={filtro === f.valor} onClick={() => setFiltro(f.valor)} className="btn-secondary aria-pressed:border-accent aria-pressed:bg-raised aria-pressed:text-accent">
                  {f.rotulo}
                </button>
              ))}
            </div>
          </div>

          <p role="status" className="text-sm text-muted">
            {visiveis.length === 1 ? '1 transação' : `${visiveis.length} transações`}
          </p>

          {visiveis.length > 0 && (
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr className="border-b border-line">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Descrição
                  </th>
                  <th scope="col" className="hidden py-2 pr-3 font-medium lg:table-cell">
                    Categoria
                  </th>
                  <th scope="col" className="hidden py-2 pr-3 font-medium lg:table-cell">
                    Data
                  </th>
                  <th scope="col" className="hidden py-2 pr-3 text-right font-medium sm:table-cell">
                    Valor
                  </th>
                  <th scope="col" className="py-2">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visiveis.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2 pr-3 wrap-anywhere">
                      <span className="block font-medium">{t.descricao}</span>
                      {t.observacao && <span className="block text-muted">{t.observacao}</span>}
                      <span className="block text-muted lg:hidden">
                        {t.categoriaNome} · {formatarData(t.data)}
                      </span>
                      <span className="block sm:hidden">
                        <Valor transacao={t} />
                      </span>
                    </td>
                    <td className="hidden py-2 pr-3 wrap-anywhere lg:table-cell">{t.categoriaNome}</td>
                    <td className="hidden py-2 pr-3 lg:table-cell">{formatarData(t.data)}</td>
                    <td className="hidden py-2 pr-3 text-right sm:table-cell">
                      <Valor transacao={t} />
                    </td>
                    <td className="w-0 py-2">
                      <div className="flex flex-col justify-end sm:flex-row">
                        <button type="button" className="btn-icon" aria-label={`Editar ${t.descricao}`} onClick={() => abrir(t)}>
                          <Icone nome="editar" />
                        </button>
                        <button type="button" className="btn-icon" aria-label={`Excluir ${t.descricao}`} onClick={() => void excluir(t)}>
                          <Icone nome="excluir" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {dados && editando !== undefined && (
        <Dialogo titulo={editando ? 'Editar transação' : 'Nova transação'} aoFechar={fechar}>
          <Formulario transacao={editando} categorias={categorias} aoSalvar={salvar} aoCancelar={fechar} />
        </Dialogo>
      )}
    </>
  )
}
