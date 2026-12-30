// Intenção (Quadro 5): o Início mostra o nome de quem entrou, recebimentos, gastos e saldo do mês,
// o último gasto com descrição e data e o total investido, com os números da API. O caso da conta
// do seed está em login-e-inicio.spec.ts.
import { expect, test } from '@playwright/test'
import { cadastrar, entrar } from './apoio'

test('conta nova começa zerada, sem os números de outra pessoa', async ({ page }) => {
  await cadastrar(page)
  await expect(page.getByRole('region', { name: 'Último gasto' })).toContainText('Nenhum gasto registrado ainda.')
  await expect(page.getByRole('listitem').filter({ hasText: 'R$ 0,00' })).toHaveCount(99)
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
