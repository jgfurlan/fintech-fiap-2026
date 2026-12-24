// Intenção (pedido do front novo): 404, página de erro, falha da API na tela e nada de dado
// falso ou senha guardados no navegador.
import { expect, test } from '@playwright/test'
import { abrirPagina, ADMIN, entrar, linhas, quebrarDesenho } from './apoio'

test('endereço desconhecido mostra a 404', async ({ page }) => {
  await page.goto('/nao-existe')
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await expect(page).toHaveURL('/login')
})

test('API fora do ar vira erro na tela, sem dados, e dá para tentar de novo', async ({ page }) => {
  await entrar(page)
  await page.route('**/api/**', (rota) => rota.abort())
  await abrirPagina(page, 'Gastos')
  await expect(page.getByRole('alert')).toContainText('Não foi possível falar com o servidor')
  await expect(linhas(page, 'gastos')).toHaveCount(0)
  await page.unroute('**/api/**')
  await page.getByRole('button', { name: 'Tentar de novo' }).click()
  await expect(linhas(page, 'gastos').filter({ hasText: 'Cinema com pipoca' })).toBeVisible()
})

test('erro 500 não mostra a mensagem interna do servidor', async ({ page }) => {
  await entrar(page)
  await page.route('**/api/categorias', (rota) =>
    rota.fulfill({ status: 500, json: { message: 'could not execute statement [TB_CATEGORIA]' } }),
  )
  await abrirPagina(page, 'Categorias')
  await expect(page.getByRole('alert')).toContainText('Não foi possível falar com o servidor')
  await expect(page.getByText('TB_CATEGORIA')).toHaveCount(0)
})

test('login com a API fora não entra', async ({ page }) => {
  await page.route('**/api/**', (rota) => rota.abort())
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(ADMIN.email)
  await page.getByLabel('Senha', { exact: true }).fill(ADMIN.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('alert')).toContainText('Não foi possível falar com o servidor')
  await expect(page).toHaveURL('/login')

  await page.unroute('**/api/**')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /^Olá/ })).toBeVisible()
})

test('resposta fora do formato vira erro na tela, sem carregar para sempre', async ({ page }) => {
  await entrar(page)
  await page.route('**/api/me/gastos', (rota) => rota.fulfill({ json: null }))
  await abrirPagina(page, 'Gastos')
  await expect(page.getByRole('alert')).toContainText('resposta inválida')
  await expect(page.getByText('Carregando gastos...')).toHaveCount(0)
})

test('login com resposta fora do formato avisa e não entra', async ({ page }) => {
  await page.route('**/api/auth/login', (rota) => rota.fulfill({ json: {} }))
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(ADMIN.email)
  await page.getByLabel('Senha', { exact: true }).fill(ADMIN.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('alert')).toContainText('resposta inválida')
  await expect(page).toHaveURL('/login')
})

test('falha ao desenhar a tela cai na página de erro, com o menu de pé', async ({ page }) => {
  await quebrarDesenho(page)
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(ADMIN.email)
  await page.getByLabel('Senha', { exact: true }).fill(ADMIN.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { name: 'Algo deu errado' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible()
})

test('com o armazenamento do navegador bloqueado dá para entrar e sair', async ({ page }) => {
  await page.addInitScript(() => {
    for (const nome of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, nome, {
        get: () => {
          throw new DOMException('bloqueado', 'SecurityError')
        },
      })
    }
  })
  await entrar(page)
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL('/login')
})

test('apaga o que as versões antigas guardaram e não guarda senha', async ({ page }) => {
  await page.goto('/login')
  await page.evaluate(() => {
    localStorage.setItem('fintech_usuarios', '[{"email":"aluno@example.com","senha":"fiap2026"}]')
    localStorage.setItem('fintech_initialized', 'true')
  })
  await entrar(page)
  const guardado = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))
  expect(guardado).not.toContain('fintech_')
  expect(guardado).not.toContain(ADMIN.senha)
})
