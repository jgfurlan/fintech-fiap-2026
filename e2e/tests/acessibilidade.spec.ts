// Intenção (pedido do front novo): WCAG 2.2 AA, teclado e tela estreita.
import { expect, test } from '@playwright/test'
import { abrirPagina, entrar, semRolagemHorizontal, semViolacoes } from './apoio'

for (const [nome, viewport] of [
  ['desktop', { width: 1280, height: 800 }],
  ['celular de 320 px', { width: 320, height: 640 }],
] as const) {
  test(`todas as telas passam no axe e não rolam de lado (${nome})`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.setViewportSize(viewport)
    async function conferir() {
      await semViolacoes(page)
      await semRolagemHorizontal(page)
    }

    await page.goto('/login')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await conferir()
    await page.goto('/nao-existe')
    await conferir()

    await entrar(page)
    await page.getByRole('region', { name: 'Transações recentes' }).waitFor()
    await conferir()

    await abrirPagina(page, 'Transações')
    await page.getByRole('row').nth(1).waitFor()
    await conferir()
    await page.getByRole('button', { name: 'Nova transação' }).click()
    await page.getByRole('button', { name: 'Criar transação' }).click()
    await conferir()
    await page.keyboard.press('Escape')

    await abrirPagina(page, 'Categorias')
    await page.getByRole('heading', { name: 'Transporte' }).waitFor()
    await conferir()
    await page.getByRole('button', { name: 'Nova categoria' }).click()
    await conferir()
    await page.keyboard.press('Escape')

    await abrirPagina(page, 'Perfil')
    await page.getByLabel('Nome').waitFor()
    await conferir()
  })
}

test('pelo teclado: pular ao conteúdo, abrir o diálogo, ficar nele e voltar com Esc', async ({ page }) => {
  await entrar(page)
  await abrirPagina(page, 'Transações')
  await expect(page.getByRole('main')).toBeFocused()

  await page.reload()
  await page.getByRole('row').nth(1).waitFor()
  await page.keyboard.press('Tab')
  const pular = page.getByRole('link', { name: 'Pular para o conteúdo' })
  await expect(pular).toBeFocused()
  await expect(pular).toBeInViewport()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  const nova = page.getByRole('button', { name: 'Nova transação' })
  await expect(nova).toBeFocused()
  await expect(nova).toHaveCSS('outline-style', 'solid')

  await page.keyboard.press('Enter')
  const dialogo = page.getByRole('dialog')
  await expect(dialogo).toBeVisible()
  // O foco nunca chega à página atrás do diálogo.
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.querySelector('header nav')!.contains(document.activeElement))).toBe(false)
  }
  await page.keyboard.press('Escape')
  await expect(dialogo).toHaveCount(0)
  await expect(nova).toBeFocused()
})

test('no celular o menu abre, navega e fecha', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await entrar(page)
  const menu = page.getByRole('button', { name: 'Menu' })
  const navegacao = page.getByRole('navigation', { name: 'Principal' })
  await expect(navegacao).toBeHidden()
  await menu.click()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await navegacao.getByRole('link', { name: 'Categorias' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Categorias' })).toBeVisible()
  await expect(navegacao).toBeHidden()
})
