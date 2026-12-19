// O mínimo que as telas leem de cada resposta. Um 2xx fora disto vira erro na tela, em vez de
// carregamento sem fim ou falha no meio do desenho.
import type { Categoria, Gasto, Investimento, Objetivo, Painel, Receita, Usuario } from '../types'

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
  nome: texto,
  email: texto,
  dataCadastro: texto,
  nascimento: textoOuNulo,
  genero: (v) => v === null || um('FEMININO', 'MASCULINO', 'OUTRO', 'NAO_INFORMADO')(v),
})

export const categoria = objeto<Categoria>({
  id: numero,
  nome: texto,
  descricao: textoOuNulo,
  icone: textoOuNulo,
  limiteMensal: numeroOuNulo,
  tipo: um('RECEITA', 'DESPESA', 'AMBOS'),
})

export const receita = objeto<Receita>({
  id: numero,
  descricao: texto,
  valor: numero,
  data: texto,
})

export const gasto = objeto<Gasto>({
  id: numero,
  descricao: textoOuNulo,
  valor: numero,
  dataHora: texto,
  categoriaId: numero,
  categoriaNome: texto,
})

export const investimento = objeto<Investimento>({
  id: numero,
  tipo: um('CDB', 'TESOURO', 'POUPANCA', 'FIIS', 'ACOES'),
  nome: texto,
  instituicao: texto,
  valor: numero,
  data: texto,
  vencimento: textoOuNulo,
})

export const objetivo = objeto<Objetivo>({
  id: numero,
  nome: texto,
  descricao: textoOuNulo,
  valorNecessario: numero,
  dataAlvo: texto,
})

export const painel = objeto<Painel>({
  nome: texto,
  recebimentosDoMes: numero,
  gastosDoMes: numero,
  saldoDoMes: numero,
  ultimoGasto: (v) => v === null || gasto(v),
  totalInvestido: numero,
  gastosPorCategoria: (v) => typeof v === 'object' && v !== null && Object.values(v).every(numero),
})

/** O corpo de um 204 (ou 202, como o de relembrar senha). Um 200 vazio ou ilegível não conta como exclusão feita. */
export const SEM_CORPO = Symbol('204')
export const vazio = (valor: unknown): valor is void => valor === SEM_CORPO
