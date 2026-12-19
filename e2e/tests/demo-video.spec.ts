// Grava o vídeo de login e de um gasto para o README; só roda quando DEMO_VIDEO aponta uma pasta.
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

test('login e um gasto novo', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium')

  await page.goto('/login')
  await page.getByLabel('E-mail').fill(ADMIN.email)
  await page.getByLabel('Senha', { exact: true }).fill(ADMIN.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.getByRole('region', { name: 'Último gasto' }).waitFor()

  await abrirPagina(page, 'Gastos')
  await page.getByRole('button', { name: 'Novo gasto' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Novo gasto' })
  await dialogo.getByLabel('Descrição (opcional)').fill('Feira do bairro')
  await dialogo.getByLabel('Valor (R$)').fill('84,50')
  await dialogo.getByLabel('Categoria').selectOption({ label: 'Alimentação & Mercado' })
  await dialogo.getByRole('button', { name: 'Criar gasto' }).click()
  await page.getByText('Feira do bairro').first().waitFor()

  const video = page.video()
  await page.close()
  await video?.saveAs(`${pasta}/demo-login-gasto.webm`)
})
