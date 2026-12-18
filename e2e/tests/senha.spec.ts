// Intenção (Quadro 5): alterar senha pedindo a antiga e a nova duas vezes; quem sai ou troca a
// senha não entra mais com a antiga.
import { expect, test } from '@playwright/test'
import { abrirPagina, cadastrar } from './apoio'

const NOVA = 'nova2027'

async function preencher(page: import('@playwright/test').Page, atual: string, nova: string, repetida: string) {
  await page.getByLabel('Senha atual', { exact: true }).fill(atual)
  await page.getByLabel('Nova senha', { exact: true }).fill(nova)
  await page.getByLabel('Repita a nova senha', { exact: true }).fill(repetida)
  await page.getByRole('button', { name: 'Alterar senha' }).click()
}

test('altera a senha e só a nova entra depois', async ({ page }) => {
  const usuario = await cadastrar(page)
  await abrirPagina(page, 'Perfil')
  await preencher(page, usuario.senha, NOVA, NOVA)
  await expect(page.getByRole('status').filter({ hasText: 'Senha alterada.' })).toBeVisible()

  await page.getByRole('button', { name: 'Sair' }).click()
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(usuario.email)
  await page.getByLabel('Senha', { exact: true }).fill(usuario.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('alert')).toContainText('E-mail ou senha incorretos.')

  await page.getByLabel('Senha', { exact: true }).fill(NOVA)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /^Olá/ })).toBeVisible()
})

test('senha atual errada, confirmação diferente e senha fraca não alteram nada', async ({ page }) => {
  const usuario = await cadastrar(page)
  await abrirPagina(page, 'Perfil')

  await preencher(page, 'errada123', NOVA, NOVA)
  await expect(page.getByRole('alert')).toContainText('A senha atual está incorreta.')

  await preencher(page, usuario.senha, NOVA, 'outra2028')
  await expect(page.getByLabel('Repita a nova senha', { exact: true })).toHaveAccessibleDescription('A confirmação não é igual à nova senha.')

  await preencher(page, usuario.senha, '123456', '123456')
  await expect(page.getByLabel('Nova senha', { exact: true })).toHaveAccessibleDescription(/letras e números/)

  await page.getByRole('button', { name: 'Sair' }).click()
  await page.goto('/login')
  await page.getByLabel('E-mail').fill(usuario.email)
  await page.getByLabel('Senha', { exact: true }).fill(usuario.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /^Olá/ })).toBeVisible()
})

test('a troca desconecta o outro navegador do mesmo usuário', async ({ page, browser }) => {
  const usuario = await cadastrar(page)
  const outra = await browser.newContext()
  const outraAba = await outra.newPage()
  await outraAba.goto('/login')
  await outraAba.getByLabel('E-mail').fill(usuario.email)
  await outraAba.getByLabel('Senha', { exact: true }).fill(usuario.senha)
  await outraAba.getByRole('button', { name: 'Entrar' }).click()
  await expect(outraAba.getByRole('heading', { level: 1, name: /^Olá/ })).toBeVisible()

  await abrirPagina(page, 'Perfil')
  await preencher(page, usuario.senha, NOVA, NOVA)
  await expect(page.getByRole('status').filter({ hasText: 'Senha alterada.' })).toBeVisible()

  await outraAba.reload()
  await expect(outraAba).toHaveURL('/login')
  await outra.close()
})
