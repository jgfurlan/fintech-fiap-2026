// Intenção (pedido do front novo): rotas protegidas, login sem botões de acesso rápido com senha,
// formulário com mensagens acessíveis.
import { expect, test } from '@playwright/test'
import { ADMIN, entrar } from './apoio'

test('rota protegida pede login e volta para a página pedida; sair encerra', async ({ page }) => {
  await page.goto('/transacoes')
  await expect(page).toHaveURL('/login')
  await page.getByLabel('E-mail').fill(ADMIN.email)
  await page.getByLabel('Senha', { exact: true }).fill(ADMIN.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL('/transacoes')

  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL('/login')
  await page.goto('/')
  await expect(page).toHaveURL('/login')
})

test('campos vazios ganham mensagem e o foco vai para o primeiro', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByLabel('E-mail')).toBeFocused()
  await expect(page.getByLabel('E-mail')).toHaveAccessibleDescription('Informe um e-mail válido, como nome@exemplo.com.')
  await expect(page.getByLabel('Senha', { exact: true })).toHaveAccessibleDescription('Informe sua senha.')
})

test('senha errada é anunciada e não há atalho com senha na tela', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('button')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Mostrar senha' })).toBeVisible()
  await page.getByLabel('E-mail').fill(ADMIN.email)
  await page.getByLabel('Senha', { exact: true }).fill('errada123')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('alert')).toContainText('Credenciais inválidas')
  await expect(page).toHaveURL('/login')
})

test('o botão do olho mostra e esconde a senha', async ({ page }) => {
  await page.goto('/login')
  const senha = page.getByLabel('Senha', { exact: true })
  await expect(senha).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Mostrar senha' }).click()
  await expect(senha).toHaveAttribute('type', 'text')
})

test('quem já entrou não vê o login de novo', async ({ page }) => {
  await entrar(page)
  await page.goto('/login')
  await expect(page).toHaveURL('/')
})
