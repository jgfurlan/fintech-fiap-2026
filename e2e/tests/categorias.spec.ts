// Intenção (pedido do front novo): categorias com todos os campos obrigatórios e erro da API na tela.
import { expect, test } from '@playwright/test'
import { abrirPagina, entrar } from './apoio'

test.beforeEach(async ({ page }) => {
  await entrar(page)
  await abrirPagina(page, 'Categorias')
})

test('exige os campos, cria, edita e exclui', async ({ page }) => {
  await page.getByRole('button', { name: 'Nova categoria' }).click()
  let dialogo = page.getByRole('dialog', { name: 'Nova categoria' })
  await dialogo.getByRole('button', { name: 'Criar categoria' }).click()
  await expect(dialogo.getByLabel('Nome')).toBeFocused()
  for (const campo of ['Nome', 'Descrição', 'Ícone', 'Teto mensal (R$)']) {
    await expect(dialogo.getByLabel(campo)).toHaveAttribute('aria-invalid', 'true')
  }

  await dialogo.getByLabel('Nome').fill('Saúde')
  await dialogo.getByLabel('Descrição').fill('Consultas e remédios')
  await dialogo.getByLabel('Ícone').selectOption({ label: 'Geral' })
  await dialogo.getByLabel('Teto mensal (R$)').fill('350,00')
  await dialogo.getByRole('button', { name: 'Criar categoria' }).click()
  await expect(page.getByText('Categoria criada.')).toBeVisible()
  const cartao = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Saúde' }) })
  await expect(cartao).toContainText('R$ 350,00')

  await page.getByRole('button', { name: 'Editar Saúde' }).click()
  dialogo = page.getByRole('dialog', { name: 'Editar categoria' })
  // Receita não tem teto: o campo some.
  await dialogo.getByLabel('Tipo').selectOption({ label: 'Receita' })
  await expect(dialogo.getByLabel('Teto mensal (R$)')).toHaveCount(0)
  await dialogo.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(cartao).toContainText('Sem teto')

  page.once('dialog', (confirmacao) => void confirmacao.accept())
  await page.getByRole('button', { name: 'Excluir Saúde' }).click()
  await expect(page.getByText('Categoria excluída.')).toBeVisible()
  await expect(cartao).toHaveCount(0)
})

test('nome repetido mostra o erro da API dentro do formulário', async ({ page }) => {
  await page.getByRole('button', { name: 'Nova categoria' }).click()
  const dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Nome').fill('Transporte')
  await dialogo.getByLabel('Descrição').fill('Passagens')
  await dialogo.getByLabel('Ícone').selectOption({ label: 'Transporte' })
  await dialogo.getByLabel('Teto mensal (R$)').fill('100')
  await dialogo.getByRole('button', { name: 'Criar categoria' }).click()
  await expect(dialogo.getByRole('alert')).toContainText('Já existe uma categoria')
})

test('categoria com transações não é excluída e a tela explica', async ({ page }) => {
  page.once('dialog', (confirmacao) => void confirmacao.accept())
  await page.getByRole('button', { name: 'Excluir Transporte' }).click()
  await expect(page.getByRole('alert')).toContainText('Não foi possível excluir "Transporte"')
  await expect(page.getByRole('heading', { name: 'Transporte' })).toBeVisible()
})

// Intenção: ler o erro novo da API (ProblemDetail, RFC 9457). Os corpos repetem o que o backend manda.
test('conflito ao excluir explica o que fazer', async ({ page }) => {
  await page.route('**/api/categorias/*', (rota) =>
    rota.fulfill({
      status: 409,
      contentType: 'application/problem+json',
      json: { title: 'Conflict', status: 409, detail: 'A operação conflita com um registro existente ou vinculado' },
    }),
  )
  page.once('dialog', (confirmacao) => void confirmacao.accept())
  await page.getByRole('button', { name: 'Excluir Transporte' }).click()
  await expect(page.getByRole('alert')).toContainText('mude a categoria delas antes')
})

test('erro de validação da API mostra a mensagem de cada campo', async ({ page }) => {
  await page.route('**/api/categorias', (rota) =>
    rota.request().method() === 'POST'
      ? rota.fulfill({
          status: 400,
          contentType: 'application/problem+json',
          json: {
            title: 'Bad Request',
            status: 400,
            detail: 'Dados inválidos na requisição',
            errors: { nome: 'O nome da categoria é obrigatório' },
          },
        })
      : rota.continue(),
  )
  await page.getByRole('button', { name: 'Nova categoria' }).click()
  const dialogo = page.getByRole('dialog')
  await dialogo.getByLabel('Nome').fill('Saúde')
  await dialogo.getByLabel('Descrição').fill('Consultas')
  await dialogo.getByLabel('Ícone').selectOption({ label: 'Geral' })
  await dialogo.getByLabel('Teto mensal (R$)').fill('100')
  await dialogo.getByRole('button', { name: 'Criar categoria' }).click()
  await expect(dialogo.getByRole('alert')).toContainText('O nome da categoria é obrigatório')
})
