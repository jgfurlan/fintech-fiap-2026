import type {
  Categoria,
  DadosCategoria,
  DadosGasto,
  DadosInvestimento,
  DadosObjetivo,
  DadosReceita,
  Gasto,
  Genero,
  Investimento,
  Objetivo,
  Receita,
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

// Lê o ProblemDetail da RFC 9457: detail e, na validação, errors por campo.
function mensagemDoCorpo(corpo: unknown): string | undefined {
  if (typeof corpo !== 'object' || corpo === null) return undefined
  const { errors, detail } = corpo as Record<string, unknown>
  if (typeof errors === 'object' && errors !== null && Object.keys(errors).length > 0) return Object.values(errors).join(' ')
  return typeof detail === 'string' ? detail : undefined
}

async function pedir<T>(
  forma: formas.Forma<T>,
  caminho: string,
  metodo = 'GET',
  dados?: unknown,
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
  // Um 5xx pode trazer mensagem interna do servidor; ela não vai para a tela.
  if (resposta.status >= 500) throw new ApiError(SEM_SERVIDOR, resposta.status)
  if (!resposta.ok) {
    throw new ApiError(mensagemDoCorpo(corpo) ?? `O pedido falhou (erro ${resposta.status}).`, resposta.status)
  }
  if (!forma(corpo)) throw new ApiError('O servidor mandou uma resposta inválida.', resposta.status)
  return corpo
}

function registros<T, D>(caminho: string, forma: formas.Forma<T>) {
  return {
    listar: () => pedir(formas.lista<T>(forma), caminho),
    criar: (dados: D) => pedir(forma, caminho, 'POST', dados),
    salvar: (id: number, dados: D) => pedir(forma, `${caminho}/${id}`, 'PUT', dados),
    excluir: (id: number) => pedir(formas.vazio, `${caminho}/${id}`, 'DELETE'),
  }
}

export const api = {
  eu: () => pedir(formas.usuario, '/me'),
  atualizarPerfil: (dados: { nome: string; email: string; nascimento: string; genero: Genero }) => pedir(formas.usuario, '/me', 'PUT', dados),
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
  excluirCategoria: (id: number) => pedir(formas.vazio, `/categorias/${id}`, 'DELETE'),

  painel: () => pedir(formas.painel, '/me/painel'),
  receitas: registros<Receita, DadosReceita>('/me/receitas', formas.receita),
  gastos: registros<Gasto, DadosGasto>('/me/gastos', formas.gasto),
  investimentos: registros<Investimento, DadosInvestimento>('/me/investimentos', formas.investimento),
  objetivos: registros<Objetivo, DadosObjetivo>('/me/objetivos', formas.objetivo),
}
