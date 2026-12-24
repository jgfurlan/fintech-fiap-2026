import { useCallback, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useDados } from '../hooks/useDados'
import { Carregando, Confirmacao, Falha } from './Aviso'
import Cabecalho from './Cabecalho'
import Dialogo from './Dialogo'
import Icone from './Icone'

interface Registro {
  id: number
}

export interface PropsDoFormulario<T, D> {
  item: T | null
  aoSalvar: (dados: D) => Promise<void>
  aoCancelar: () => void
}

interface Props<T extends Registro, D> {
  titulo: string
  subtitulo: string
  /** Precisa ser estável, como as funções de `api`. */
  listar: () => Promise<T[]>
  criar: (dados: D) => Promise<T>
  salvar: (id: number, dados: D) => Promise<T>
  excluir: (id: number) => Promise<void>
  textos: {
    novo: string
    editar: string
    criado: string
    atualizado: string
    excluido: string
    vazio: string
    carregando: string
  }
  /** Como o registro é chamado nos botões e na confirmação de exclusão. */
  nome: (item: T) => string
  /** O texto em que o campo Buscar procura. */
  busca: (item: T) => string
  linha: (item: T) => ReactNode
  formulario: (props: PropsDoFormulario<T, D>) => ReactNode
}

/** A tela de um cadastro: lista na ordem da API, com editar e remover em cada linha. */
export default function PaginaDeRegistros<T extends Registro, D>(props: Props<T, D>) {
  const { titulo, subtitulo, listar, textos, nome } = props
  const carregar = useCallback(() => listar(), [listar])
  const { dados, erro, recarregar } = useDados(carregar)

  const local = useLocation()
  const navegar = useNavigate()
  const pediuNovo = Boolean((local.state as { novo?: boolean } | null)?.novo)

  // undefined: diálogo fechado; null: registro novo.
  const [editando, setEditando] = useState<T | null | undefined>(pediuNovo ? null : undefined)
  const [confirmacao, setConfirmacao] = useState('')
  const [falha, setFalha] = useState('')
  const [buscado, setBuscado] = useState('')
  const visiveis = dados?.filter((item) => props.busca(item).toLocaleLowerCase('pt-BR').includes(buscado.trim().toLocaleLowerCase('pt-BR')))

  function abrir(item: T | null) {
    setConfirmacao('')
    setFalha('')
    setEditando(item)
  }

  function fechar() {
    setEditando(undefined)
    // Sem limpar o estado, recarregar a página reabriria o formulário.
    if (pediuNovo) void navegar('.', { replace: true, state: null })
  }

  async function gravar(novos: D) {
    if (editando) await props.salvar(editando.id, novos)
    else await props.criar(novos)
    fechar()
    setConfirmacao(editando ? textos.atualizado : textos.criado)
    recarregar()
  }

  async function remover(item: T) {
    if (!window.confirm(`Excluir "${nome(item)}"?`)) return
    setConfirmacao('')
    setFalha('')
    try {
      await props.excluir(item.id)
      setConfirmacao(textos.excluido)
      recarregar()
    } catch (e) {
      setFalha((e as Error).message)
    }
  }

  return (
    <>
      <Cabecalho titulo={titulo} subtitulo={subtitulo}>
        <button type="button" className="btn-primary" disabled={!dados} onClick={() => abrir(null)}>
          <Icone nome="mais" />
          {textos.novo}
        </button>
      </Cabecalho>

      <Confirmacao mensagem={confirmacao} />
      {falha && <Falha mensagem={falha} />}
      {erro && <Falha mensagem={erro} aoTentar={recarregar} />}
      {!dados && !erro && <Carregando texto={textos.carregando} />}

      {visiveis && (
        <section className="panel" aria-label={`Lista de ${titulo.toLowerCase()}`}>
          {dados!.length > 0 && (
            <label className="mb-4 grid gap-1.5 text-sm font-medium">
              Buscar
              <input type="search" className="control" value={buscado} onChange={(e) => setBuscado(e.target.value)} />
            </label>
          )}
          {visiveis.length === 0 ? (
            <p className="text-muted">{dados!.length === 0 ? textos.vazio : 'Nada encontrado para essa busca.'}</p>
          ) : (
            <ul className="divide-y divide-line">
              {visiveis.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1 wrap-anywhere">{props.linha(item)}</div>
                  <div className="flex shrink-0 flex-col sm:flex-row">
                    <button type="button" className="btn-icon" aria-label={`Editar ${nome(item)}`} onClick={() => abrir(item)}>
                      <Icone nome="editar" />
                    </button>
                    <button type="button" className="btn-icon" aria-label={`Excluir ${nome(item)}`} onClick={() => void remover(item)}>
                      <Icone nome="excluir" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {dados && editando !== undefined && (
        <Dialogo titulo={editando ? textos.editar : textos.novo} aoFechar={fechar}>
          {props.formulario({ item: editando, aoSalvar: gravar, aoCancelar: fechar })}
        </Dialogo>
      )}
    </>
  )
}
