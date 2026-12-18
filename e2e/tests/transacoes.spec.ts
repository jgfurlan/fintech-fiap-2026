// Intenção (pedido do front novo e regras de formulário do curso): campos obrigatórios, data com
// calendário nativo, valor só numérico, e o CRUD gravando na API.
import { expect, test } from '@playwright/test'
import { abrirPagina, entrar } from './apoio'

test.beforeEach(async ({ page }) => {
  await entrar(page)
  await abrirPagina(page, 'Transações')
})

test('envio incompleto é barrado campo a campo e o valor só aceita números', async ({ page }) => {
  await page.getByRole('button', { name: 'Nova transação' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Nova transação' })
  const data = dialogo.getByLabel('Data')
  await expect(data).toHaveAttribute('type', 'date')
  await data.fill('')
  await dialogo.getByRole('button', { name: 'Criar transação' }).click()

  await expect(dialogo.getByLabel('Descrição')).toBeFocused()
  await expect(dialogo.getByLabel('Descrição')).toHaveAttribute('aria-invalid', 'true')
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveAccessibleDescription('Informe um valor maior que zero, como 1234,56.')
  await expect(data).toHaveAccessibleDescription('Informe uma data válida.')
  await expect(dialogo.getByLabel('Categoria')).toHaveAccessibleDescription('Escolha uma categoria.')
  await expect(dialogo.getByLabel('Observação (opcional)')).not.toHaveAttribute('required')

  await dialogo.getByLabel('Valor (R$)').pressSequentially('R$ 1a2,5x')
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveValue('R$ 1a2,5x')
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveAccessibleDescription('Use só números, como 1234,56.')
})

test('cria, busca, filtra, edita e exclui', async ({ page }) => {
  await page.getByRole('button', { name: 'Nova transação' }).click()
  let dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Descrição').fill('Farmácia do bairro')
  await dialogo.getByLabel('Valor (R$)').fill('1.045,90')
  await dialogo.getByLabel('Data').fill('2026-03-09')
  await dialogo.getByLabel('Categoria').selectOption({ label: 'Alimentação & Mercado' })
  await dialogo.getByRole('button', { name: 'Criar transação' }).click()
  await expect(page.getByText('Transação criada.')).toBeVisible()

  await page.getByLabel('Buscar').fill('farmácia')
  const linha = page.getByRole('row').filter({ hasText: 'Farmácia do bairro' })
  await expect(page.getByRole('row')).toHaveCount(2)
  await expect(linha).toContainText('- R$ 1.045,90')
  await expect(linha).toContainText('09/03/2026')

  await page.getByRole('button', { name: 'Receitas' }).click()
  await expect(page.getByText('0 transações')).toBeVisible()
  await page.getByRole('button', { name: 'Despesas' }).click()
  await expect(page.getByRole('button', { name: 'Despesas' })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Editar Farmácia do bairro' }).click()
  dialogo = page.getByRole('dialog', { name: 'Editar transação' })
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveValue('1045,90')
  await dialogo.getByLabel('Valor (R$)').fill('52,30')
  await dialogo.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.getByText('Transação atualizada.')).toBeVisible()
  await expect(linha).toContainText('- R$ 52,30')

  page.once('dialog', (confirmacao) => void confirmacao.accept())
  await page.getByRole('button', { name: 'Excluir Farmácia do bairro' }).click()
  await expect(page.getByText('Transação excluída.')).toBeVisible()
  await expect(linha).toHaveCount(0)
})

test('valor digitado ou colado com sinal ou separador errado não é convertido nem salvo', async ({ page }) => {
  const gravacoes: string[] = []
  page.on('request', (pedido) => pedido.method() !== 'GET' && gravacoes.push(pedido.url()))
  await page.getByRole('button', { name: 'Nova transação' }).click()
  const dialogo = page.getByRole('dialog')
  const valor = dialogo.getByLabel('Valor (R$)')
  await dialogo.getByLabel('Descrição').fill('Padaria')
  await dialogo.getByLabel('Categoria').selectOption({ label: 'Alimentação & Mercado' })
  await valor.pressSequentially('-50')
  await expect(valor).toHaveValue('-50')
  await dialogo.getByRole('button', { name: 'Criar transação' }).click()
  await expect(valor).toBeFocused()
  await valor.fill('20')
  await valor.fill('-50')
  await expect(valor).toHaveValue('-50')
  await expect(valor).toHaveAccessibleDescription('Use só números, como 1234,56.')
  await dialogo.getByRole('button', { name: 'Criar transação' }).click()
  await expect(valor).toBeFocused()
  await valor.fill('12.34,56')
  await dialogo.getByRole('button', { name: 'Criar transação' }).click()
  await expect(valor).toHaveAccessibleDescription('Informe um valor maior que zero, como 1234,56.')
  await expect(valor).toHaveValue('12.34,56')
  expect(gravacoes).toEqual([])
})

// Intenção (revisão: o Oracle aceita NUMBER(15,2)): um valor válido no limite do banco não trava a edição de outro campo.
test('valor no limite do banco é salvo e mantido ao editar só a descrição; um dígito a mais é barrado', async ({ page }) => {
  await page.getByRole('button', { name: 'Nova transação' }).click()
  let dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Descrição').fill('Compra no limite')
  await dialogo.getByLabel('Valor (R$)').fill('99.999.999.999.999,99')
  await dialogo.getByRole('button', { name: 'Criar transação' }).click()
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveAccessibleDescription('Informe um valor maior que zero, como 1234,56.')
  await dialogo.getByLabel('Valor (R$)').fill('9.999.999.999.999,99')
  await dialogo.getByLabel('Data').fill('2026-03-09')
  await dialogo.getByLabel('Categoria').selectOption({ label: 'Alimentação & Mercado' })
  await dialogo.getByRole('button', { name: 'Criar transação' }).click()
  await expect(page.getByText('Transação criada.')).toBeVisible()
  const linha = page.getByRole('row').filter({ hasText: 'Compra no limite' })
  await expect(linha).toContainText('- R$ 9.999.999.999.999,99')

  await page.getByRole('button', { name: 'Editar Compra no limite' }).click()
  dialogo = page.getByRole('dialog', { name: 'Editar transação' })
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveValue('9999999999999,99')
  await dialogo.getByLabel('Descrição').fill('Compra no limite editada')
  await dialogo.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.getByText('Transação atualizada.')).toBeVisible()
  const editada = page.getByRole('row').filter({ hasText: 'Compra no limite editada' })
  await expect(editada).toContainText('- R$ 9.999.999.999.999,99')

  page.once('dialog', (confirmacao) => void confirmacao.accept())
  await page.getByRole('button', { name: 'Excluir Compra no limite editada' }).click()
  await expect(page.getByText('Transação excluída.')).toBeVisible()
})
