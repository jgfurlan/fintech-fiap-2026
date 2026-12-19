export type TipoCategoria = 'RECEITA' | 'DESPESA' | 'AMBOS'
export type Genero = 'FEMININO' | 'MASCULINO' | 'OUTRO' | 'NAO_INFORMADO'
export type TipoInvestimento = 'CDB' | 'TESOURO' | 'POUPANCA' | 'FIIS' | 'ACOES'

/** A API não devolve o id: quem está logado é sempre o usuário da sessão. */
export interface Usuario {
  nome: string
  email: string
  dataCadastro: string
  nascimento: string | null
  genero: Genero | null
}

export interface Categoria {
  id: number
  nome: string
  descricao: string | null
  icone: string | null
  limiteMensal: number | null
  tipo: TipoCategoria
}

export type DadosCategoria = Omit<Categoria, 'id'>

export interface Receita {
  id: number
  descricao: string
  valor: number
  data: string
}

export interface Gasto {
  id: number
  descricao: string | null
  valor: number
  dataHora: string
  categoriaId: number
  categoriaNome: string
}

export interface Investimento {
  id: number
  tipo: TipoInvestimento
  nome: string
  instituicao: string
  valor: number
  data: string
  vencimento: string | null
}

export interface Objetivo {
  id: number
  nome: string
  descricao: string | null
  valorNecessario: number
  dataAlvo: string
}

export type DadosReceita = Omit<Receita, 'id'>
export type DadosGasto = Omit<Gasto, 'id' | 'categoriaNome'>
export type DadosInvestimento = Omit<Investimento, 'id'>
export type DadosObjetivo = Omit<Objetivo, 'id'>

export interface Painel {
  nome: string
  recebimentosDoMes: number
  gastosDoMes: number
  saldoDoMes: number
  ultimoGasto: Gasto | null
  totalInvestido: number
  gastosPorCategoria: Record<string, number>
}
