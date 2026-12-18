import type {
  Categoria,
  DadosCategoria,
  DadosTransacao,
  DadosUsuario,
  Resumo,
  Transacao,
  Usuario,
} from '../types'

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

const SEM_SERVIDOR = 'Não foi possível falar com o servidor. Confira se ele está no ar e tente de novo.'

// Lê o ProblemDetail da RFC 9457 (detail e, na validação, errors por campo) e também o formato
// com message e details, para o front funcionar com as duas versões do backend.
function mensagemDoCorpo(corpo: unknown): string | undefined {
  if (typeof corpo !== 'object' || corpo === null) return undefined
  const { errors, details, detail, message } = corpo as Record<string, unknown>
  const porCampo = typeof errors === 'object' && errors !== null ? Object.values(errors) : details
  if (Array.isArray(porCampo) && porCampo.length > 0) return porCampo.join(' ')
  if (typeof detail === 'string') return detail
  return typeof message === 'string' ? message : undefined
}

async function pedir<T>(caminho: string, metodo = 'GET', dados?: unknown): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(`/api${caminho}`, {
      method: metodo,
      headers: dados === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: dados === undefined ? undefined : JSON.stringify(dados),
    })
  } catch {
    throw new ApiError(SEM_SERVIDOR, 0)
  }

  // Um 5xx pode trazer mensagem interna do servidor; ela não vai para a tela.
  if (resposta.status >= 500) throw new ApiError(SEM_SERVIDOR, resposta.status)
  if (resposta.status === 204) return undefined as T

  const corpo: unknown = await resposta.json().catch(() => undefined)
  if (!resposta.ok) {
    throw new ApiError(mensagemDoCorpo(corpo) ?? `O pedido falhou (erro ${resposta.status}).`, resposta.status)
  }
  if (corpo === undefined) throw new ApiError('O servidor mandou uma resposta inválida.', resposta.status)
  return corpo as T
}

export const api = {
  entrar: (email: string, senha: string) =>
    pedir<{ usuario: Usuario }>('/auth/login', 'POST', { email, senha }),

  usuario: (id: number) => pedir<Usuario>(`/usuarios/${id}`),
  salvarUsuario: (id: number, dados: DadosUsuario) => pedir<Usuario>(`/usuarios/${id}`, 'PUT', dados),

  categorias: () => pedir<Categoria[]>('/categorias'),
  criarCategoria: (dados: DadosCategoria) => pedir<Categoria>('/categorias', 'POST', dados),
  salvarCategoria: (id: number, dados: DadosCategoria) => pedir<Categoria>(`/categorias/${id}`, 'PUT', dados),
  excluirCategoria: (id: number) => pedir<void>(`/categorias/${id}`, 'DELETE'),

  resumo: (usuarioId: number) => pedir<Resumo>(`/transacoes/dashboard/${usuarioId}`),
  transacoes: (usuarioId: number) => pedir<Transacao[]>(`/transacoes/usuario/${usuarioId}`),
  criarTransacao: (dados: DadosTransacao) => pedir<Transacao>('/transacoes', 'POST', dados),
  salvarTransacao: (id: number, dados: DadosTransacao) => pedir<Transacao>(`/transacoes/${id}`, 'PUT', dados),
  excluirTransacao: (id: number) => pedir<void>(`/transacoes/${id}`, 'DELETE'),
}
