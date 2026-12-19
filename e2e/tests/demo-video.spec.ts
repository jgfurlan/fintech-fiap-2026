// Grava o vídeo de login e de uma transação para o README; só roda quando DEMO_VIDEO aponta uma pasta.
import { test } from '@playwright/test'
import { abrirPagina, ADMIN } from './apoio'

const pasta = process.env.DEMO_VIDEO

test.skip(!pasta, 'defina DEMO_VIDEO=<pasta> para gravar o vídeo')

test.use({
  viewport: { width: 1280, height: 720 },
  locale: 'pt-BR',
  launchOptions: { args: ['--disable-gpu', '--lang=pt-BR'] },
  video: { mode: 'on', size: { width: 1280, height: 720 } },
})

test('login e uma transação nova', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium')

  await page.goto('/login')
  await page.getByLabel('E-mail').fill(ADMIN.email)
  await page.getByLabel('Senha', { exact: true }).fill(ADMIN.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.getByRole('region', { name: 'Transações recentes' }).waitFor()

  await abrirPagina(page, 'Transações')
  await page.getByRole('button', { name: 'Nova transação' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Nova transação' })
  await dialogo.getByLabel('Descrição').fill('Feira do bairro')
  await dialogo.getByLabel('Valor (R$)').fill('84,50')
  await dialogo.getByLabel('Categoria').selectOption({ label: 'Alimentação & Mercado' })
  await dialogo.getByRole('button', { name: 'Criar transação' }).click()
  await page.getByText('Feira do bairro').first().waitFor()

  const video = page.video()
  await page.close()
  await video?.saveAs(`${pasta}/demo-login-transacao.webm`)
})
