import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { expect, type APIRequestContext, type Locator, type Page } from '@playwright/test'

// Usuários sintéticos criados pelo seed do backend. O admin tem os lançamentos de exemplo.
export const ADMIN = { email: 'admin@fintech.com', senha: 'admin123', nome: 'Administrador Fintech' }
export const ALUNO = { email: 'aluno@example.com', senha: 'fiap2026', nome: 'Aluno Teste' }

/** Cabeçalhos de um pedido à API feito fora da tela, como o front o faria: origem dele e JSON. */
export const COMO_O_FRONT = {
  Origin: `http://localhost:${process.env.E2E_WEB_PORT ?? '5173'}`,
  'Content-Type': 'application/json',
}

export const SENHA_BOA = 'senha2026'

/** Um usuário que ainda não existe: os testes que mudam senha não mexem nos usuários do seed. */
export function novoUsuario() {
  const sufixo = `${Date.now()}${Math.floor(Math.random() * 1000)}`
  return { nome: 'Marina Souza', email: `marina.${sufixo}@example.org`, senha: SENHA_BOA }
}

export async function cadastrar(page: Page, usuario = novoUsuario()) {
  await page.goto('/cadastro')
  await page.getByLabel('Nome').fill(usuario.nome)
  await page.getByLabel('E-mail').fill(usuario.email)
  await page.getByLabel('Senha', { exact: true }).fill(usuario.senha)
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /^Olá/ })).toBeVisible()
  return usuario
}

/** O backend escreve o link de redefinição no log; devolve o último link escrito depois de `desde`. */
export function linkDoLog(desde: number): string | undefined {
  const log = readFileSync(new URL('../backend.log', import.meta.url), 'utf8').slice(desde)
  return [...log.matchAll(/https?:\/\/\S+\/redefinir-senha\?token=[\w-]+/g)].at(-1)?.[0]
}

export function tamanhoDoLog(): number {
  return readFileSync(new URL('../backend.log', import.meta.url), 'utf8').length
}

export async function entrar(page: Page, usuario = ADMIN) {
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(usuario.email)
  await page.getByLabel('Senha', { exact: true }).fill(usuario.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /^Olá/ })).toBeVisible()
}

/** As linhas da lista de um cadastro, na ordem da tela. */
export function linhas(page: Page, lista: 'receitas' | 'gastos' | 'investimentos' | 'objetivos') {
  return page.getByRole('region', { name: `Lista de ${lista}` }).getByRole('listitem')
}

/** A data de hoje como o campo a guarda, no fuso em que os testes rodam. */
export function hojeEmSaoPaulo() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())
}

/** Aceita a confirmação do navegador e exclui. */
export async function excluir(page: Page, nome: string) {
  page.once('dialog', (confirmacao) => void confirmacao.accept())
  await page.getByRole('button', { name: `Excluir ${nome}` }).click()
}

/** Navega pelo menu, sem recarregar a página, como a pessoa faz. */
export async function abrirPagina(page: Page, nome: 'Início' | 'Receitas' | 'Gastos' | 'Investimentos' | 'Objetivos' | 'Categorias' | 'Perfil') {
  const menu = page.getByRole('button', { name: 'Menu' })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: nome }).click()
  await expect(page.getByRole('heading', { level: 1, name: nome === 'Início' ? /^Olá/ : nome })).toBeVisible()
}

export async function semViolacoes(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
}

export async function semRolagemHorizontal(page: Page) {
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(sobra).toBe(0)
}

/** Faz o desenho da tela lançar, como uma falha de código: é o que leva à página "Algo deu errado". */
export async function quebrarDesenho(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(Intl.NumberFormat.prototype, 'format', {
      get: () => {
        throw new Error('falha provocada pelo teste')
      },
    })
  })
}

/** Chega ao controle pela ordem de tabulação, como quem não usa o mouse. */
export async function tabularAte(page: Page, alvo: Locator, tecla: 'Tab' | 'Shift+Tab' = 'Tab') {
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press(tecla)
    if (await alvo.evaluate((elemento) => elemento === document.activeElement)) return
  }
  await expect(alvo).toBeFocused()
}

// Cada rodada usa uma conta própria: o limite de tentativas é por e-mail e acumularia falhas no admin.
export async function criarContaPelaApi(request: APIRequestContext) {
  const usuario = novoUsuario()
  const resposta = await request.post('/api/auth/cadastro', {
    headers: COMO_O_FRONT,
    data: { nome: usuario.nome, email: usuario.email, senha: usuario.senha },
  })
  expect(resposta.status()).toBe(201)
  return usuario
}
