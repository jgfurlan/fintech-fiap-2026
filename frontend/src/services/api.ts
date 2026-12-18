import type {
  Categoria,
  DadosCategoria,
  DadosTransacao,
  Transacao,
  Usuario,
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

// Um 401 destes caminhos é resposta a credenciais erradas, não sessão perdida.
const CAMINHOS_COM_CREDENCIAL = new Set(['/auth/login', '/me/senha'])

let aoPerderSessao: (() => void) | undefined

/** O SessaoProvider registra aqui o que fazer quando a API responde 401 a uma tela protegida. */
export function aoPerderASessao(acao: (() => void) | undefined) {
  aoPerderSessao = acao
}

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
      // O backend só aceita pedido que muda estado em JSON (defesa contra CSRF), até o que não tem corpo.
      headers: metodo === 'GET' ? undefined : { 'Content-Type': 'application/json' },
      body: dados === undefined ? undefined : JSON.stringify(dados),
    })
  } catch {
    throw new ApiError(SEM_SERVIDOR, 0)
  }

  const corpo: unknown = resposta.status === 204 || resposta.status === 202 ? formas.SEM_CORPO : await resposta.json().catch(() => undefined)

  if (resposta.status === 401 && !CAMINHOS_COM_CREDENCIAL.has(caminho)) aoPerderSessao?.()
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
  eu: () => pedir(formas.usuario, '/me'),
  atualizarPerfil: (dados: { nome: string; email: string }) => pedir(formas.usuario, '/me', 'PUT', dados),
  alterarSenha: (dados: { senhaAtual: string; novaSenha: string; confirmacao: string }) =>
    pedir(formas.vazio, '/me/senha', 'PUT', dados),

  cadastrar: (dados: { nome: string; email: string; senha: string }) =>
    pedir<Usuario>(formas.usuario, '/auth/cadastro', 'POST', dados),
  entrar: (email: string, senha: string) => pedir(formas.usuario, '/auth/login', 'POST', { email, senha }),
  sair: () => pedir(formas.vazio, '/auth/logout', 'POST'),
  relembrarSenha: (email: string) => pedir(formas.vazio, '/auth/senha/relembrar', 'POST', { email }),
  redefinirSenha: (dados: { token: string; novaSenha: string; confirmacao: string }) =>
    pedir(formas.vazio, '/auth/senha/redefinir', 'POST', dados),

  categorias: () => pedir(formas.lista<Categoria>(formas.categoria), '/categorias'),
  criarCategoria: (dados: DadosCategoria) => pedir(formas.categoria, '/categorias', 'POST', dados),
  salvarCategoria: (id: number, dados: DadosCategoria) => pedir(formas.categoria, `/categorias/${id}`, 'PUT', dados),
  // O backend com message e details responde 500, e não 409, à categoria com transações; só o
  // texto do banco (H2 ou Oracle) mostra o vínculo.
  excluirCategoria: (id: number) =>
    pedir(formas.vazio, `/categorias/${id}`, 'DELETE', undefined, /referential integrity|ORA-02292/i),

  resumo: () => pedir(formas.resumo, '/me/resumo'),
  transacoes: () => pedir(formas.lista<Transacao>(formas.transacao), '/me/transacoes'),
  criarTransacao: (dados: DadosTransacao) => pedir(formas.transacao, '/me/transacoes', 'POST', dados),
  salvarTransacao: (id: number, dados: DadosTransacao) => pedir(formas.transacao, `/me/transacoes/${id}`, 'PUT', dados),
  excluirTransacao: (id: number) => pedir(formas.vazio, `/me/transacoes/${id}`, 'DELETE'),
}
