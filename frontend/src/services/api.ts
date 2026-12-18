import type {
  Categoria,
  DadosCategoria,
  DadosTransacao,
  Transacao,
} from '../types'
import * as formas from './formas'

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

async function pedir<T>(
  forma: formas.Forma<T>,
  caminho: string,
  metodo = 'GET',
  dados?: unknown,
  vinculo?: RegExp,
): Promise<T> {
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

  const corpo: unknown = resposta.status === 204 ? formas.SEM_CORPO : await resposta.json().catch(() => undefined)

  if (resposta.status === 500 && vinculo?.test(mensagemDoCorpo(corpo) ?? '')) {
    throw new ApiError('A operação conflita com um registro vinculado.', 409)
  }
  // Um 5xx pode trazer mensagem interna do servidor; ela não vai para a tela.
  if (resposta.status >= 500) throw new ApiError(SEM_SERVIDOR, resposta.status)
  if (!resposta.ok) {
    throw new ApiError(mensagemDoCorpo(corpo) ?? `O pedido falhou (erro ${resposta.status}).`, resposta.status)
  }
  if (!forma(corpo)) throw new ApiError('O servidor mandou uma resposta inválida.', resposta.status)
  return corpo
}

export const api = {
  entrar: (email: string, senha: string) => pedir(formas.login, '/auth/login', 'POST', { email, senha }),

  usuario: (id: number) => pedir(formas.usuario, `/usuarios/${id}`),

  categorias: () => pedir(formas.lista<Categoria>(formas.categoria), '/categorias'),
  criarCategoria: (dados: DadosCategoria) => pedir(formas.categoria, '/categorias', 'POST', dados),
  salvarCategoria: (id: number, dados: DadosCategoria) => pedir(formas.categoria, `/categorias/${id}`, 'PUT', dados),
  // O backend com message e details responde 500, e não 409, à categoria com transações; só o
  // texto do banco (H2 ou Oracle) mostra o vínculo.
  excluirCategoria: (id: number) =>
    pedir(formas.vazio, `/categorias/${id}`, 'DELETE', undefined, /referential integrity|ORA-02292/i),

  resumo: (usuarioId: number) => pedir(formas.resumo, `/transacoes/dashboard/${usuarioId}`),
  transacoes: (usuarioId: number) => pedir(formas.lista<Transacao>(formas.transacao), `/transacoes/usuario/${usuarioId}`),
  criarTransacao: (dados: DadosTransacao) => pedir(formas.transacao, '/transacoes', 'POST', dados),
  salvarTransacao: (id: number, dados: DadosTransacao) => pedir(formas.transacao, `/transacoes/${id}`, 'PUT', dados),
  excluirTransacao: (id: number) => pedir(formas.vazio, `/transacoes/${id}`, 'DELETE'),
}
