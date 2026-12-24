// Intenção (Quadro 5): investimentos com tipo, nome, banco ou corretora, valor, data e vencimento
// opcional, com criar, editar e remover.
import { expect, test } from '@playwright/test'
import { abrirPagina, entrar, excluir, linhas } from './apoio'

test.beforeEach(async ({ page }) => {
  await entrar(page)
  await abrirPagina(page, 'Investimentos')
})

test('exige os campos e recusa vencimento antes da data', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo investimento' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Novo investimento' })
  await dialogo.getByRole('button', { name: 'Criar investimento' }).click()
  await expect(dialogo.getByLabel('Tipo')).toBeFocused()
  for (const campo of ['Tipo', 'Nome', 'Banco ou corretora', 'Valor (R$)']) {
    await expect(dialogo.getByLabel(campo)).toHaveAttribute('aria-invalid', 'true')
  }
  await expect(dialogo.getByRole('option')).toHaveText(['Escolha um tipo', 'CDB', 'Tesouro', 'Poupança', 'FIIs', 'Ações'])

  await dialogo.getByLabel('Data').fill('2026-03-10')
  await dialogo.getByLabel('Vencimento (opcional)').fill('2026-03-09')
  await dialogo.getByRole('button', { name: 'Criar investimento' }).click()
  await expect(dialogo.getByLabel('Vencimento (opcional)')).toHaveAccessibleDescription('O vencimento não pode ser antes da data.')
})

test('cria sem vencimento, edita e exclui', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo investimento' }).click()
  let dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Tipo').selectOption({ label: 'FIIs' })
  await dialogo.getByLabel('Nome').fill('Fundo de teste')
  await dialogo.getByLabel('Banco ou corretora').fill('Corretora do teste')
  await dialogo.getByLabel('Valor (R$)').fill('300,00')
  await dialogo.getByLabel('Data').fill('2020-03-09')
  await dialogo.getByRole('button', { name: 'Criar investimento' }).click()
  await expect(page.getByText('Investimento criado.')).toBeVisible()
  const linha = linhas(page, 'investimentos').filter({ hasText: 'Fundo de teste' })
  await expect(linha).toContainText('FIIs · Corretora do teste · 09/03/2020')
  await expect(linha).toContainText('R$ 300,00')
  await expect(linha).not.toContainText('vence em')

  await page.getByRole('button', { name: 'Editar Fundo de teste' }).click()
  dialogo = page.getByRole('dialog', { name: 'Editar investimento' })
  await dialogo.getByLabel('Tipo').selectOption({ label: 'CDB' })
  await dialogo.getByLabel('Vencimento (opcional)').fill('2030-01-15')
  await dialogo.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.getByText('Investimento atualizado.')).toBeVisible()
  await expect(linha).toContainText('CDB · Corretora do teste · 09/03/2020 · vence em 15/01/2030')

  await excluir(page, 'Fundo de teste')
  await expect(page.getByText('Investimento excluído.')).toBeVisible()
  await expect(linha).toHaveCount(0)
})
