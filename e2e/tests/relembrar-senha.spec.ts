// Intenção (Quadro 5): relembrar senha com token de uso único de 30 min, cujo link sai no log do
// backend (não há serviço de e-mail); e-mail desconhecido recebe a mesma resposta.
import { expect, test } from '@playwright/test'
import { cadastrar, criarContaPelaApi, entrar, linkDoLog, tamanhoDoLog } from './apoio'

const NOVA = 'nova2027'

async function pedirLink(page: import('@playwright/test').Page, email: string) {
  await page.goto('/esqueci-senha')
  await page.getByLabel('E-mail').fill(email)
  await page.getByRole('button', { name: 'Gerar link' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Se esse e-mail tiver cadastro' })).toBeVisible()
}

test('o link do log cria uma nova senha uma única vez', async ({ page }) => {
  const usuario = await cadastrar(page)
  await page.getByRole('button', { name: 'Sair' }).click()
  const inicio = tamanhoDoLog()
  await pedirLink(page, usuario.email)
  const link = linkDoLog(inicio)
  expect(link, 'link no log do backend').toBeTruthy()

  await page.goto(link!)
  await page.getByLabel('Nova senha', { exact: true }).fill(NOVA)
  await page.getByLabel('Repita a nova senha', { exact: true }).fill(NOVA)
  await page.getByRole('button', { name: 'Salvar nova senha' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Senha alterada.' })).toBeVisible()

  await page.goto('/login')
  await page.getByLabel('E-mail').fill(usuario.email)
  await page.getByLabel('Senha', { exact: true }).fill(NOVA)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /^Olá/ })).toBeVisible()
  await page.getByRole('button', { name: 'Sair' }).click()

  await page.goto(link!)
  await page.getByLabel('Nova senha', { exact: true }).fill('outra2028')
  await page.getByLabel('Repita a nova senha', { exact: true }).fill('outra2028')
  await page.getByRole('button', { name: 'Salvar nova senha' }).click()
  await expect(page.getByRole('alert')).toContainText('O link é inválido ou expirou.')
})

test('e-mail sem cadastro recebe a mesma resposta e nenhum link sai no log', async ({ page }) => {
  const inicio = tamanhoDoLog()
  await pedirLink(page, `ninguem.${Date.now()}@example.org`)
  expect(linkDoLog(inicio)).toBeUndefined()
})

test('link sem token ou adulterado é recusado', async ({ page }) => {
  await page.goto('/redefinir-senha')
  await expect(page.getByRole('alert')).toContainText('O link está incompleto')
  await page.goto('/redefinir-senha?token=adulterado')
  await page.getByLabel('Nova senha', { exact: true }).fill(NOVA)
  await page.getByLabel('Repita a nova senha', { exact: true }).fill(NOVA)
  await page.getByRole('button', { name: 'Salvar nova senha' }).click()
  await expect(page.getByRole('alert')).toContainText('O link é inválido ou expirou.')
})

test('redefinir a senha de outra conta com uma sessão aberta não entra nessa conta', async ({ page, request }) => {
  const outra = await criarContaPelaApi(request)
  await cadastrar(page)
  const inicio = tamanhoDoLog()
  await pedirLink(page, outra.email)
  const link = linkDoLog(inicio)
  expect(link, 'link no log do backend').toBeTruthy()

  await page.goto(link!)
  await page.getByLabel('Nova senha', { exact: true }).fill(NOVA)
  await page.getByLabel('Repita a nova senha', { exact: true }).fill(NOVA)
  await page.getByRole('button', { name: 'Salvar nova senha' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Senha alterada.' })).toBeVisible()

  expect((await page.request.get('/api/me')).status()).toBe(401)
  await page.goto('/')
  await expect(page).toHaveURL('/login')
  await entrar(page, { ...outra, senha: NOVA })
})
