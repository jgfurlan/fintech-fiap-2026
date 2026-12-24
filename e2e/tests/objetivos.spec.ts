// Intenção (Quadro 5): objetivos com nome, descrição opcional, valor necessário e data alvo,
// com criar, editar e remover.
import { expect, test } from '@playwright/test'
import { abrirPagina, entrar, excluir, linhas } from './apoio'

test.beforeEach(async ({ page }) => {
  await entrar(page)
  await abrirPagina(page, 'Objetivos')
})

test('exige nome, valor e data alvo', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo objetivo' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Novo objetivo' })
  await dialogo.getByLabel('Valor necessário (R$)').fill('0')
  await dialogo.getByRole('button', { name: 'Criar objetivo' }).click()
  await expect(dialogo.getByLabel('Nome')).toBeFocused()
  for (const campo of ['Nome', 'Valor necessário (R$)', 'Data alvo']) {
    await expect(dialogo.getByLabel(campo)).toHaveAttribute('aria-invalid', 'true')
  }
  await expect(dialogo.getByLabel('Descrição (opcional)')).not.toHaveAttribute('required')
})

test('cria, edita e exclui', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo objetivo' }).click()
  let dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Nome').fill('Notebook novo')
  await dialogo.getByLabel('Valor necessário (R$)').fill('5.400,00')
  await dialogo.getByLabel('Data alvo').fill('2030-06-30')
  await dialogo.getByRole('button', { name: 'Criar objetivo' }).click()
  await expect(page.getByText('Objetivo criado.')).toBeVisible()
  const linha = linhas(page, 'objetivos').filter({ hasText: 'Notebook novo' })
  await expect(linha).toContainText('até 30/06/2030')
  await expect(linha).toContainText('R$ 5.400,00')

  await page.getByRole('button', { name: 'Editar Notebook novo' }).click()
  dialogo = page.getByRole('dialog', { name: 'Editar objetivo' })
  await dialogo.getByLabel('Descrição (opcional)').fill('Para as aulas')
  await dialogo.getByLabel('Valor necessário (R$)').fill('6.000')
  await dialogo.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.getByText('Objetivo atualizado.')).toBeVisible()
  await expect(linha).toContainText('Para as aulas · até 30/06/2030')
  await expect(linha).toContainText('R$ 6.000,00')

  await excluir(page, 'Notebook novo')
  await expect(page.getByText('Objetivo excluído.')).toBeVisible()
  await expect(linha).toHaveCount(0)
})
