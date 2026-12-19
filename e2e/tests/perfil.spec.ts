// Intenção (login seguro, Quadro 5): ver e alterar os dados do próprio cadastro; a tela só mostra
// e grava os dados de quem entrou.
import { expect, test } from '@playwright/test'
import { abrirPagina, cadastrar, entrar } from './apoio'

test('mostra e altera nome e e-mail de quem entrou', async ({ page }) => {
  const usuario = await cadastrar(page)
  await abrirPagina(page, 'Perfil')
  await expect(page.getByLabel('Nome')).toHaveValue(usuario.nome)
  await expect(page.getByLabel('E-mail')).toHaveValue(usuario.email)

  const novoEmail = `lima.${Date.now()}@example.org`
  await page.getByLabel('Nome').fill('Marina de Souza Lima')
  await page.getByLabel('E-mail').fill(novoEmail)
  await page.getByRole('button', { name: 'Salvar dados' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Dados salvos.' })).toBeVisible()

  await page.reload()
  await expect(page.getByLabel('Nome')).toHaveValue('Marina de Souza Lima')
  await expect(page.getByLabel('E-mail')).toHaveValue(novoEmail)
  await expect(page.locator('header').getByText('Marina de Souza Lima').first()).toBeVisible()
})

test('dado inválido fica sem gravar e ganha mensagem no campo', async ({ page }) => {
  await cadastrar(page)
  await abrirPagina(page, 'Perfil')
  await page.getByLabel('E-mail').fill('sem-arroba')
  await page.getByRole('button', { name: 'Salvar dados' }).click()
  await expect(page.getByLabel('E-mail')).toHaveAccessibleDescription('Informe um e-mail válido, como nome@exemplo.com.')
})

test('falha na leitura da sessão mostra o erro e deixa tentar de novo', async ({ page }) => {
  await entrar(page)
  await page.route('**/api/me', (rota) => rota.abort())
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('Não foi possível falar com o servidor')
  await expect(page).not.toHaveURL('/login')
  await page.unroute('**/api/me')
  await page.getByRole('button', { name: 'Tentar de novo' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /^Olá/ })).toBeVisible()
})

test('sem sessão, abrir uma página protegida leva ao login', async ({ page }) => {
  await page.goto('/perfil')
  await expect(page).toHaveURL('/login')
})
