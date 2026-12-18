export type TipoTransacao = 'RECEITA' | 'DESPESA'
export type TipoCategoria = TipoTransacao | 'AMBOS'

export interface Usuario {
  id: number
  nome: string
  email: string
  cpf: string
  telefone: string | null
  dataCadastro: string
}

export interface DadosUsuario {
  nome: string
  email: string
  senha: string
  cpf: string
  telefone: string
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
  usuarioId: number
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
