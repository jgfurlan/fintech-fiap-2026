// Intenção (Quadro 5): gastos com categoria de despesa, descrição opcional, valor, data e hora,
// do mais recente para o mais antigo, com editar e remover. Do front novo: campos obrigatórios,
// valor só numérico e o CRUD gravando na API.
import { expect, test } from '@playwright/test'
import { abrirPagina, entrar, excluir, linhas } from './apoio'

test.beforeEach(async ({ page }) => {
  await entrar(page)
  await abrirPagina(page, 'Gastos')
})

test('envio incompleto é barrado campo a campo e o valor só aceita números', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo gasto' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Novo gasto' })
  const dataHora = dialogo.getByLabel('Data e hora')
  await expect(dataHora).toHaveAttribute('type', 'datetime-local')
  await dataHora.fill('')
  await dialogo.getByRole('button', { name: 'Criar gasto' }).click()

  await expect(dialogo.getByLabel('Categoria')).toBeFocused()
  await expect(dialogo.getByLabel('Categoria')).toHaveAccessibleDescription('Escolha uma categoria.')
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveAccessibleDescription('Informe um valor maior que zero, como 1234,56.')
  await expect(dataHora).toHaveAccessibleDescription('Informe a data e a hora.')
  await expect(dialogo.getByLabel('Descrição (opcional)')).not.toHaveAttribute('required')

  await dialogo.getByLabel('Valor (R$)').pressSequentially('R$ 1a2,5x')
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveValue('R$ 1a2,5x')
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveAccessibleDescription('Use só números, como 1234,56.')

  // Só categorias de despesa: a de receita do seed não aparece.
  await expect(dialogo.getByRole('option', { name: 'Alimentação & Mercado' })).toHaveCount(1)
  await expect(dialogo.getByRole('option', { name: 'Salário' })).toHaveCount(0)
})

test('cria, busca, edita e exclui, do mais recente para o mais antigo', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo gasto' }).click()
  let dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Categoria').selectOption({ label: 'Alimentação & Mercado' })
  await dialogo.getByLabel('Descrição (opcional)').fill('Farmácia do bairro')
  await dialogo.getByLabel('Valor (R$)').fill('1.045,90')
  await dialogo.getByLabel('Data e hora').fill('2020-03-09T18:45')
  await dialogo.getByRole('button', { name: 'Criar gasto' }).click()
  await expect(page.getByText('Gasto criado.')).toBeVisible()

  const linha = linhas(page, 'gastos').filter({ hasText: 'Farmácia do bairro' })
  await expect(linha).toContainText('- R$ 1.045,90')
  await expect(linha).toContainText('09/03/2020 às 18:45')
  await expect(linhas(page, 'gastos').last()).toContainText('Farmácia do bairro')

  await page.getByLabel('Buscar').fill('farmácia')
  await expect(linhas(page, 'gastos')).toHaveCount(1)
  await page.getByLabel('Buscar').fill('')

  await page.getByRole('button', { name: 'Editar Farmácia do bairro' }).click()
  dialogo = page.getByRole('dialog', { name: 'Editar gasto' })
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveValue('1045,90')
  await expect(dialogo.getByLabel('Data e hora')).toHaveValue('2020-03-09T18:45')
  await dialogo.getByLabel('Valor (R$)').fill('52,30')
  await dialogo.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.getByText('Gasto atualizado.')).toBeVisible()
  await expect(linha).toContainText('- R$ 52,30')

  await excluir(page, 'Farmácia do bairro')
  await expect(page.getByText('Gasto excluído.')).toBeVisible()
  await expect(linha).toHaveCount(0)
})

test('sem descrição, a linha leva o nome da categoria', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo gasto' }).click()
  const dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Categoria').selectOption({ label: 'Transporte' })
  await dialogo.getByLabel('Valor (R$)').fill('7,77')
  await dialogo.getByLabel('Data e hora').fill('2020-01-02T08:05')
  await dialogo.getByRole('button', { name: 'Criar gasto' }).click()
  const linha = linhas(page, 'gastos').filter({ hasText: '- R$ 7,77' })
  await expect(linha).toContainText('Transporte · 02/01/2020 às 08:05')
  await excluir(page, 'Transporte')
  await expect(linha).toHaveCount(0)
})

test('valor digitado ou colado com sinal ou separador errado não é convertido nem salvo', async ({ page }) => {
  const gravacoes: string[] = []
  page.on('request', (pedido) => pedido.method() !== 'GET' && gravacoes.push(pedido.url()))
  await page.getByRole('button', { name: 'Novo gasto' }).click()
  const dialogo = page.getByRole('dialog')
  const valor = dialogo.getByLabel('Valor (R$)')
  await dialogo.getByLabel('Categoria').selectOption({ label: 'Alimentação & Mercado' })
  await valor.pressSequentially('-50')
  await expect(valor).toHaveValue('-50')
  await dialogo.getByRole('button', { name: 'Criar gasto' }).click()
  await expect(valor).toBeFocused()
  await valor.fill('20')
  await valor.fill('-50')
  await expect(valor).toHaveValue('-50')
  await expect(valor).toHaveAccessibleDescription('Use só números, como 1234,56.')
  await dialogo.getByRole('button', { name: 'Criar gasto' }).click()
  await expect(valor).toBeFocused()
  await valor.fill('12.34,56')
  await dialogo.getByRole('button', { name: 'Criar gasto' }).click()
  await expect(valor).toHaveAccessibleDescription('Informe um valor maior que zero, como 1234,56.')
  await expect(valor).toHaveValue('12.34,56')
  expect(gravacoes).toEqual([])
})

// Intenção (o Oracle aceita NUMBER(15,2)): um valor válido no limite do banco não trava a edição de outro campo.
test('valor no limite do banco é salvo e mantido ao editar só a descrição; um dígito a mais é barrado', async ({ page }) => {
  await page.getByRole('button', { name: 'Novo gasto' }).click()
  let dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Categoria').selectOption({ label: 'Alimentação & Mercado' })
  await dialogo.getByLabel('Descrição (opcional)').fill('Compra no limite')
  await dialogo.getByLabel('Valor (R$)').fill('99.999.999.999.999,99')
  await dialogo.getByRole('button', { name: 'Criar gasto' }).click()
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveAccessibleDescription('Informe um valor maior que zero, como 1234,56.')
  await dialogo.getByLabel('Valor (R$)').fill('9.999.999.999.999,99')
  await dialogo.getByRole('button', { name: 'Criar gasto' }).click()
  await expect(page.getByText('Gasto criado.')).toBeVisible()
  await expect(linhas(page, 'gastos').filter({ hasText: 'Compra no limite' })).toContainText('- R$ 9.999.999.999.999,99')

  await page.getByRole('button', { name: 'Editar Compra no limite' }).click()
  dialogo = page.getByRole('dialog', { name: 'Editar gasto' })
  await expect(dialogo.getByLabel('Valor (R$)')).toHaveValue('9999999999999,99')
  await dialogo.getByLabel('Descrição (opcional)').fill('Compra no limite editada')
  await dialogo.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.getByText('Gasto atualizado.')).toBeVisible()
  await expect(linhas(page, 'gastos').filter({ hasText: 'Compra no limite editada' })).toContainText('- R$ 9.999.999.999.999,99')

  await excluir(page, 'Compra no limite editada')
  await expect(page.getByText('Gasto excluído.')).toBeVisible()
})
