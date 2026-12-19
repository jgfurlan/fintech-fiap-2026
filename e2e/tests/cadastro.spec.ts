// Intenção (login seguro, Quadro 5): cadastro com a regra de senha da Fase 2 (6+ caracteres, letras e
// números) e sem CPF nem telefone; a pessoa entra logo depois, e a senha nunca fica no navegador.
import { expect, test } from '@playwright/test'
import { cadastrar, novoUsuario, SENHA_BOA } from './apoio'

test('cadastra, entra no painel e não guarda nada no navegador', async ({ page }) => {
  await cadastrar(page)
  await expect(page).toHaveURL('/')
  const guardado = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))
  expect(guardado).toBe('[{},{}]')
  const cookies = await page.context().cookies()
  expect(cookies.find((c) => c.name === 'FINTECH_SESSAO')).toMatchObject({ httpOnly: true, sameSite: 'Lax' })
})

test('só a senha fraca já impede o cadastro', async ({ page }) => {
  const usuario = novoUsuario()
  await page.goto('/cadastro')
  await page.getByLabel('Nome').fill(usuario.nome)
  await page.getByLabel('E-mail').fill(usuario.email)
  for (const fraca of ['abcdef', 'abc12']) {
    await page.getByLabel('Senha', { exact: true }).fill(fraca)
    await page.getByRole('button', { name: 'Criar conta' }).click()
    await expect(page.getByLabel('Senha', { exact: true })).toBeFocused()
    await expect(page).toHaveURL('/cadastro')
  }
  // Cumpre a regra da Fase 2, mas está entre as mais comuns: só o backend recusa.
  await page.getByLabel('Senha', { exact: true }).fill('abc123')
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await expect(page.getByRole('alert')).toContainText('Essa senha é muito comum')
  await expect(page).toHaveURL('/cadastro')
})

test('senha fraca, nome curto e e-mail inválido ganham mensagem e nada é criado', async ({ page }) => {
  await page.goto('/cadastro')
  await page.getByLabel('Nome').fill('M')
  await page.getByLabel('E-mail').fill('sem-arroba')
  await page.getByLabel('Senha', { exact: true }).fill('abcdef')
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await expect(page.getByLabel('Nome')).toBeFocused()
  await expect(page.getByLabel('Senha', { exact: true })).toHaveAccessibleDescription(/6 a 128 caracteres, com letras e números/)
  await expect(page).toHaveURL('/cadastro')
})

test('e-mail já cadastrado é recusado sem dizer que a conta existe', async ({ page }) => {
  const usuario = await cadastrar(page)
  await page.getByRole('button', { name: 'Sair' }).click()
  await page.goto('/cadastro')
  await page.getByLabel('Nome').fill('Outra Pessoa')
  await page.getByLabel('E-mail').fill(usuario.email)
  await page.getByLabel('Senha', { exact: true }).fill(SENHA_BOA)
  await page.getByRole('button', { name: 'Criar conta' }).click()
  await expect(page.getByRole('alert')).toContainText('Não foi possível criar a conta com esses dados')
  await expect(page.getByRole('alert')).not.toContainText(usuario.email)
  await expect(page).toHaveURL('/cadastro')
})

test('o formulário de cadastro não tem CPF nem telefone', async ({ page }) => {
  await page.goto('/cadastro')
  await expect(page.getByRole('textbox')).toHaveCount(3) // nome, e-mail e senha
  await expect(page.getByLabel(/CPF|Telefone/)).toHaveCount(0)
})
