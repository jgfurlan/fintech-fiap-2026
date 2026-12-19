// Intenção (Quadro 5): receitas com valor, data (hoje por padrão, aceita retroativa) e descrição,
// da mais recente para a mais antiga, com editar e remover em cada linha.
import { expect, test } from '@playwright/test'
import { abrirPagina, entrar, excluir, hojeEmSaoPaulo, linhas } from './apoio'

test.beforeEach(async ({ page }) => {
  await entrar(page)
  await abrirPagina(page, 'Receitas')
})

test('envio incompleto é barrado campo a campo', async ({ page }) => {
  await page.getByRole('button', { name: 'Nova receita' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Nova receita' })
  await expect(dialogo.getByLabel('Data')).toHaveValue(hojeEmSaoPaulo())
  await dialogo.getByLabel('Data').fill('')
  await dialogo.getByLabel('Valor (R$)').fill('0')
  await dialogo.getByRole('button', { name: 'Criar receita' }).click()

  await expect(dialogo.getByLabel('Descrição')).toBeFocused()
  await expect(dialogo.getByLabel('Descrição')).toHaveAttribute('aria-invalid', 'true')
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveAccessibleDescription('Informe um valor maior que zero, como 1234,56.')
  await expect(dialogo.getByLabel('Data')).toHaveAccessibleDescription('Informe uma data válida.')
})

test('cria com a data de hoje e retroativa, edita e exclui', async ({ page }) => {
  async function criar(descricao: string, data?: string) {
    await page.getByRole('button', { name: 'Nova receita' }).click()
    const dialogo = page.getByRole('dialog')
    await dialogo.getByLabel('Descrição').fill(descricao)
    await dialogo.getByLabel('Valor (R$)').fill('1.200,50')
    if (data) await dialogo.getByLabel('Data').fill(data)
    await dialogo.getByRole('button', { name: 'Criar receita' }).click()
    await expect(dialogo).toHaveCount(0)
  }
  await criar('Aula particular antiga', '2020-03-09')
  await criar('Venda de hoje')

  const [ano, mes, dia] = hojeEmSaoPaulo().split('-')
  const deHoje = linhas(page, 'receitas').filter({ hasText: 'Venda de hoje' })
  await expect(deHoje).toContainText(`${dia}/${mes}/${ano}`)
  await expect(deHoje).toContainText('+ R$ 1.200,50')
  const antiga = linhas(page, 'receitas').filter({ hasText: 'Aula particular antiga' })
  await expect(antiga).toContainText('09/03/2020')
  // A mais nova vem antes; a retroativa fecha a lista.
  await expect(linhas(page, 'receitas').first()).toContainText('Venda de hoje')
  await expect(linhas(page, 'receitas').last()).toContainText('Aula particular antiga')

  await page.getByRole('button', { name: 'Editar Venda de hoje' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Editar receita' })
  await dialogo.getByLabel('Valor (R$)').fill('99,90')
  await dialogo.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.getByText('Receita atualizada.')).toBeVisible()
  await expect(deHoje).toContainText('+ R$ 99,90')

  for (const nome of ['Venda de hoje', 'Aula particular antiga']) {
    await excluir(page, nome)
    await expect(linhas(page, 'receitas').filter({ hasText: nome })).toHaveCount(0)
  }
})
