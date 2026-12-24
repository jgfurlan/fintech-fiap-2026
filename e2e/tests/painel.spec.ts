// Intenção (Quadro 5): o Início mostra o nome de quem entrou, recebimentos, gastos e saldo do mês,
// o último gasto com descrição e data e o total investido, com os números da API.
import { expect, test } from '@playwright/test'
import { ADMIN, cadastrar, entrar } from './apoio'

test('mostra os seis itens e a distribuição dos gastos do mês', async ({ page }) => {
  await entrar(page)
  await expect(page.getByText(`${ADMIN.nome}, este é o seu mês até agora.`)).toBeVisible()
  // Conta do seed, só o mês corrente: recebeu 8.500,00; gastou 650,40 + 2.100,00 + 180,00 + 75,00.
  // Investiu 5.000 + 3.000 + 1.500 + 2.200 + 1.800.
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

test('conta nova começa zerada, sem os números de outra pessoa', async ({ page }) => {
  await cadastrar(page)
  await expect(page.getByRole('region', { name: 'Último gasto' })).toContainText('Nenhum gasto registrado ainda.')
  await expect(page.getByRole('listitem').filter({ hasText: 'R$ 0,00' })).toHaveCount(4)
})

for (const [atalho, pagina] of [
  ['Novo gasto', 'Gastos'],
  ['Nova receita', 'Receitas'],
] as const) {
  test(`"${atalho}" abre o formulário direto`, async ({ page }) => {
    await entrar(page)
    await page.getByRole('link', { name: atalho }).click()
    await expect(page.getByRole('dialog', { name: atalho })).toBeVisible()
    await page.getByRole('button', { name: 'Cancelar' }).click()
    await page.reload()
    await expect(page.getByRole('heading', { level: 1, name: pagina })).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
}
