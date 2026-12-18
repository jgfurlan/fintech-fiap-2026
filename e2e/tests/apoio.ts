import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page } from '@playwright/test'

// Usuários sintéticos criados pelo seed do backend. O admin tem as transações de exemplo.
export const ADMIN = { email: 'admin@fintech.com', senha: 'admin123', nome: 'Administrador Fintech' }
export const ALUNO = { email: 'aluno@example.com', senha: 'fiap2026', nome: 'Aluno Teste' }

export async function entrar(page: Page, usuario = ADMIN) {
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(usuario.email)
  await page.getByLabel('Senha', { exact: true }).fill(usuario.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /^Olá/ })).toBeVisible()
}

/** Navega pelo menu: a sessão fica na aba, como para o usuário. */
export async function abrirPagina(page: Page, nome: 'Início' | 'Transações' | 'Categorias' | 'Perfil') {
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
