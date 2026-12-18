import { useState } from 'react'
import { Carregando, Confirmacao, Falha } from '../components/Aviso'
import Cabecalho from '../components/Cabecalho'
import Campo from '../components/Campo'
import Dialogo from '../components/Dialogo'
import Icone, { type NomeIcone } from '../components/Icone'
import { useDados } from '../hooks/useDados'
import { useFormulario } from '../hooks/useFormulario'
import { api, type ApiError } from '../services/api'
import type { Categoria, DadosCategoria, TipoCategoria } from '../types'
import { escreverValor, formatarMoeda, lerValor, recusarTecla, SO_NUMEROS, soValor } from '../utils/format'

const TIPOS: Record<TipoCategoria, string> = { DESPESA: 'Despesa', RECEITA: 'Receita', AMBOS: 'Receita e despesa' }

const ICONES = {
  tag: 'Geral',
  'shopping-cart': 'Mercado e compras',
  home: 'Moradia',
  car: 'Transporte',
  smile: 'Lazer',
  briefcase: 'Trabalho',
  'dollar-sign': 'Finanças',
} satisfies Partial<Record<NomeIcone, string>>

// A API aceita qualquer texto como ícone.
const iconeDaCategoria = (icone: string | null): NomeIcone =>
  icone && Object.hasOwn(ICONES, icone) ? (icone as keyof typeof ICONES) : 'tag'

interface PropsFormulario {
  categoria: Categoria | null
  aoSalvar: (dados: DadosCategoria) => Promise<void>
  aoCancelar: () => void
}

function Formulario({ categoria, aoSalvar, aoCancelar }: PropsFormulario) {
  const [nome, setNome] = useState(categoria?.nome ?? '')
  const [descricao, setDescricao] = useState(categoria?.descricao ?? '')
  const [tipo, setTipo] = useState<TipoCategoria>(categoria?.tipo ?? 'DESPESA')
  const [icone, setIcone] = useState(categoria?.icone ?? '')
  const [limite, setLimite] = useState(categoria?.limiteMensal != null ? escreverValor(categoria.limiteMensal) : '')
  const temTeto = tipo !== 'RECEITA'

  const { erros, falha, enviando, aoEnviar } = useFormulario<'nome' | 'descricao' | 'icone' | 'limite'>(
    () => ({
      ...(nome.trim().length < 2 && { nome: 'Informe um nome com pelo menos 2 letras.' }),
      ...(!descricao.trim() && { descricao: 'Informe uma descrição.' }),
      ...(!icone && { icone: 'Escolha um ícone.' }),
      ...(temTeto && !lerValor(limite) && { limite: 'Informe um teto maior que zero, como 500,00.' }),
    }),
    () =>
      aoSalvar({
        nome: nome.trim(),
        descricao: descricao.trim(),
        tipo,
        icone,
        // Receita não mostra o campo, então o teto que já estava salvo não é mexido.
        limiteMensal: temTeto ? lerValor(limite) : (categoria?.limiteMensal ?? null),
      }),
  )

  return (
    <form noValidate onSubmit={(e) => void aoEnviar(e)} className="grid gap-4">
      {falha && <Falha mensagem={falha} />}
      <Campo id="nome" rotulo="Nome" erro={erros.nome}>
        {(controle) => <input {...controle} maxLength={60} className="control" value={nome} onChange={(e) => setNome(e.target.value)} />}
      </Campo>
      <Campo id="descricao" rotulo="Descrição" erro={erros.descricao}>
        {(controle) => <input {...controle} maxLength={255} className="control" value={descricao} onChange={(e) => setDescricao(e.target.value)} />}
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="tipo" rotulo="Tipo">
          {(controle) => (
            <select {...controle} className="control" value={tipo} onChange={(e) => setTipo(e.target.value as TipoCategoria)}>
              {Object.entries(TIPOS).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
          )}
        </Campo>
        <Campo id="icone" rotulo="Ícone" erro={erros.icone}>
          {(controle) => (
            <select {...controle} className="control" value={icone} onChange={(e) => setIcone(e.target.value)}>
              <option value="">Escolha um ícone</option>
              {Object.entries(ICONES).map(([valor, rotulo]) => (
                <option key={valor} value={valor}>
                  {rotulo}
                </option>
              ))}
            </select>
          )}
        </Campo>
      </div>
      {temTeto && (
        <Campo id="limite" rotulo="Teto mensal (R$)" erro={soValor(limite) ? erros.limite : SO_NUMEROS}>
          {(controle) => <input {...controle} inputMode="decimal" autoComplete="off" placeholder="0,00" className="control" value={limite} onKeyDown={recusarTecla} onChange={(e) => setLimite(e.target.value)} />}
        </Campo>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={aoCancelar}>
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={enviando}>
          {categoria ? 'Salvar alterações' : 'Criar categoria'}
        </button>
      </div>
    </form>
  )
}

export default function Categorias() {
  const { dados, erro, recarregar } = useDados(api.categorias)
  // undefined: diálogo fechado; null: categoria nova.
  const [editando, setEditando] = useState<Categoria | null>()
  const [confirmacao, setConfirmacao] = useState('')
  const [falha, setFalha] = useState('')

  function abrir(categoria: Categoria | null) {
    setConfirmacao('')
    setFalha('')
    setEditando(categoria)
  }

  async function salvar(novos: DadosCategoria) {
    if (editando) await api.salvarCategoria(editando.id, novos)
    else await api.criarCategoria(novos)
    setEditando(undefined)
    setConfirmacao(editando ? 'Categoria atualizada.' : 'Categoria criada.')
    recarregar()
  }

  async function excluir(categoria: Categoria) {
    if (!window.confirm(`Excluir a categoria "${categoria.nome}"?`)) return
    setConfirmacao('')
    setFalha('')
    try {
      await api.excluirCategoria(categoria.id)
      setConfirmacao('Categoria excluída.')
      recarregar()
    } catch (e) {
      const erro = e as ApiError
      // Categoria com transações é um conflito, com um detalhe genérico; os outros erros já explicam.
      const motivo = erro.status === 409 ? 'Se houver transações nela, mude a categoria delas antes.' : erro.message
      setFalha(`Não foi possível excluir "${categoria.nome}". ${motivo}`)
    }
  }

  return (
    <>
      <Cabecalho titulo="Categorias" subtitulo="Como você organiza entradas e saídas, com o teto de cada gasto.">
        <button type="button" className="btn-primary" disabled={!dados} onClick={() => abrir(null)}>
          <Icone nome="mais" />
          Nova categoria
        </button>
      </Cabecalho>

      <Confirmacao mensagem={confirmacao} />
      {falha && <Falha mensagem={falha} />}
      {erro && <Falha mensagem={erro} aoTentar={recarregar} />}
      {!dados && !erro && <Carregando texto="Carregando categorias..." />}
      {dados?.length === 0 && <p className="text-muted">Nenhuma categoria cadastrada.</p>}

      {dados && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {dados.map((c) => (
            <li key={c.id} className="panel grid content-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Icone nome={iconeDaCategoria(c.icone)} className="mt-2.5 size-5 text-accent" />
                  <h2 className="min-w-0 flex-1 pt-2 font-semibold wrap-anywhere">{c.nome}</h2>
                  <div className="flex">
                    <button type="button" className="btn-icon" aria-label={`Editar ${c.nome}`} onClick={() => abrir(c)}>
                      <Icone nome="editar" />
                    </button>
                    <button type="button" className="btn-icon" aria-label={`Excluir ${c.nome}`} onClick={() => void excluir(c)}>
                      <Icone nome="excluir" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-muted wrap-anywhere">{c.descricao}</p>
              </div>
              <dl className="flex justify-between gap-3 border-t border-line pt-3 text-sm">
                <div>
                  <dt className="text-muted">Tipo</dt>
                  <dd className={c.tipo === 'RECEITA' ? 'text-positive' : c.tipo === 'DESPESA' ? 'text-negative' : ''}>{TIPOS[c.tipo]}</dd>
                </div>
                <div className="text-right">
                  <dt className="text-muted">Teto mensal</dt>
                  <dd>{c.limiteMensal == null ? 'Sem teto' : formatarMoeda(c.limiteMensal)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}

      {editando !== undefined && (
        <Dialogo titulo={editando ? 'Editar categoria' : 'Nova categoria'} aoFechar={() => setEditando(undefined)}>
          <Formulario categoria={editando} aoSalvar={salvar} aoCancelar={() => setEditando(undefined)} />
        </Dialogo>
      )}
    </>
  )
}
