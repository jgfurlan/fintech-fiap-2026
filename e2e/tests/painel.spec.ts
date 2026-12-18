// Intenção (pedido do front novo): painel no visual do mock, com os números da API e sem dado inventado.
import { expect, test } from '@playwright/test'
import { entrar } from './apoio'

test('mostra saldo, entradas, saídas, distribuição e recentes do usuário', async ({ page }) => {
  await entrar(page)
  // Conta do seed: entrou 8.500,00; saiu 650,40 + 2.100,00 + 180,00 + 75,00 = 3.005,40.
  const cartao = (titulo: string) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: titulo }) })
  await expect(cartao('Saldo')).toContainText('R$ 5.494,60')
  await expect(cartao('Entradas')).toContainText('R$ 8.500,00')
  await expect(cartao('Saídas')).toContainText('R$ 3.005,40')
  await expect(cartao('Transações')).toContainText('5')

  // 2.100,00 de 3.005,40 é 70%.
  await expect(page.getByRole('region', { name: 'Distribuição dos gastos' })).toContainText('R$ 2.100,00 (70%)')
  await expect(page.getByRole('region', { name: 'Transações recentes' })).toContainText('Cinema com Pipoca')
})

test('"Nova transação" abre o formulário direto', async ({ page }) => {
  await entrar(page)
  await page.getByRole('link', { name: 'Nova transação' }).click()
  await expect(page.getByRole('dialog', { name: 'Nova transação' })).toBeVisible()
  await page.getByRole('button', { name: 'Cancelar' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Transações' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
