export type TipoTransacao = 'RECEITA' | 'DESPESA'
export type TipoCategoria = TipoTransacao | 'AMBOS'

/** A API não devolve o id: quem está logado é sempre o usuário da sessão. */
export interface Usuario {
  nome: string
  email: string
  dataCadastro: string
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

export interface Transacao {
  id: number
  descricao: string
  valor: number
  data: string
  tipo: TipoTransacao
  categoriaId: number
  categoriaNome: string | null
  observacao: string | null
}

export type DadosTransacao = Omit<Transacao, 'id' | 'categoriaNome'>

export interface Resumo {
  saldoAtual: number
  totalReceitas: number
  totalDespesas: number
  quantidadeTransacoes: number
  ultimasTransacoes: Transacao[]
  despesasPorCategoria: Record<string, number>
}
