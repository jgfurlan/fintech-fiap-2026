// Intenção: rota protegida, sair e o Início do mês (Quadro 5), só com a conta do seed. Nenhum teste
// deste arquivo cadastra conta nem grava lançamento: a suíte normal e playwright.fiap.config.ts (a
// rodada na Oracle da FIAP, que não é descartável) rodam este mesmo arquivo. Quem acrescentar um
// teste aqui não pode escrever.
import { expect, test } from '@playwright/test'
import { ADMIN, entrar } from './apoio'

test('rota protegida pede login, volta para a página pedida e sair encerra a sessão', async ({ page }) => {
  await page.goto('/gastos')
  await expect(page).toHaveURL('/login')
  await page.getByLabel('E-mail').fill(ADMIN.email)
  await page.getByLabel('Senha', { exact: true }).fill(ADMIN.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL('/gastos')

  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL('/login')
  await page.goto('/')
  await expect(page).toHaveURL('/login')
})

test('depois de sair, o cookie antigo não abre mais a API', async ({ page }) => {
  await entrar(page)
  const cookieAntigo = (await page.context().cookies()).find((c) => c.name === 'FINTECH_SESSAO')
  expect(cookieAntigo).toMatchObject({ httpOnly: true, sameSite: 'Lax' })
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL('/login')

  await page.context().addCookies([cookieAntigo!])
  expect((await page.request.get('/api/me')).status()).toBe(401)
})

test('o Início mostra os seis itens do mês com os números do seed', async ({ page }) => {
  await entrar(page)
  await expect(page.getByText(`${ADMIN.nome}, este é o seu mês até agora.`)).toBeVisible()
  const cartao = (titulo: string) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: titulo }) })
  await expect(cartao('Recebimentos do mês')).toContainText('R$ 8.500,00')
  await expect(cartao('Gastos do mês')).toContainText('R$ 3.005,40')
  await expect(cartao('Saldo do mês')).toContainText('R$ 5.494,60')
  await expect(cartao('Total investido')).toContainText('R$ 13.500,00')
  const ultimo = page.getByRole('region', { name: 'Último gasto' })
  await expect(ultimo).toContainText('Cinema com pipoca')
  await expect(ultimo).toContainText(/\d{2}\/\d{2}\/\d{4} às 19:40/)
  await expect(ultimo).toContainText('R$ 75,00')
  // 2.100,00 de 3.005,40 é 70%.
  await expect(page.getByRole('region', { name: 'Gastos do mês por categoria' })).toContainText('R$ 2.100,00 (70%)')
})
