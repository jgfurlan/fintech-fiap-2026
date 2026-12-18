// O mínimo que as telas leem de cada resposta. Um 2xx fora disto vira erro na tela, em vez de
// carregamento sem fim ou falha no meio do desenho.
import type { Categoria, Resumo, Transacao, Usuario } from '../types'

export type Forma<T> = (valor: unknown) => valor is T

const texto = (v: unknown): v is string => typeof v === 'string'
const numero = (v: unknown): v is number => typeof v === 'number'
const textoOuNulo = (v: unknown) => v === null || texto(v)
const numeroOuNulo = (v: unknown) => v === null || numero(v)
const um = (...valores: string[]) => (v: unknown) => texto(v) && valores.includes(v)

function objeto<T>(campos: Record<keyof T, (v: unknown) => boolean>): Forma<T> {
  return (v): v is T =>
    typeof v === 'object' &&
    v !== null &&
    Object.entries<(v: unknown) => boolean>(campos).every(([campo, vale]) => vale((v as Record<string, unknown>)[campo]))
}

export function lista<T>(item: Forma<T>): Forma<T[]> {
  return (v): v is T[] => Array.isArray(v) && v.every(item)
}

export const usuario = objeto<Usuario>({
  id: numero,
  nome: texto,
  email: texto,
  cpf: texto,
  telefone: textoOuNulo,
  dataCadastro: texto,
})

export const login = objeto<{ usuario: Usuario }>({ usuario })

export const categoria = objeto<Categoria>({
  id: numero,
  nome: texto,
  descricao: textoOuNulo,
  icone: textoOuNulo,
  limiteMensal: numeroOuNulo,
  tipo: um('RECEITA', 'DESPESA', 'AMBOS'),
})

export const transacao = objeto<Transacao>({
  id: numero,
  descricao: texto,
  valor: numero,
  data: texto,
  tipo: um('RECEITA', 'DESPESA'),
  usuarioId: numero,
  categoriaId: numero,
  categoriaNome: textoOuNulo,
  observacao: textoOuNulo,
})

export const resumo = objeto<Resumo>({
  saldoAtual: numero,
  totalReceitas: numero,
  totalDespesas: numero,
  quantidadeTransacoes: numero,
  ultimasTransacoes: lista(transacao),
  despesasPorCategoria: (v) => typeof v === 'object' && v !== null && Object.values(v).every(numero),
})

/** O corpo de um 204. Um 200 vazio ou ilegível não conta como exclusão feita. */
export const SEM_CORPO = Symbol('204')
export const vazio = (valor: unknown): valor is void => valor === SEM_CORPO
