// Intenção (pedido do front novo): tela de perfil com todos os campos obrigatórios.
import { expect, test } from '@playwright/test'
import { abrirPagina, ALUNO, entrar } from './apoio'

test.beforeEach(async ({ page }) => {
  await entrar(page, ALUNO)
  await abrirPagina(page, 'Perfil')
})

test('salva o nome novo e atualiza o menu', async ({ page }) => {
  async function salvar(nome: string) {
    await page.getByLabel('Nome').fill(nome)
    await page.getByLabel('Senha', { exact: true }).fill(ALUNO.senha)
    await page.getByLabel('Repita a senha').fill(ALUNO.senha)
    await page.getByRole('button', { name: 'Salvar alterações' }).click()
    await expect(page.getByText('Dados salvos.')).toBeVisible()
  }
  await salvar('Aluna Exemplo')
  await expect(page.getByRole('banner')).toContainText('Aluna Exemplo')
  await page.reload()
  await expect(page.getByLabel('Nome')).toHaveValue('Aluna Exemplo')
  await salvar(ALUNO.nome)
})

test('campo vazio ou senhas diferentes barram o envio', async ({ page }) => {
  await page.getByLabel('Telefone').fill('')
  await page.getByLabel('Senha', { exact: true }).fill('nova1234')
  await page.getByLabel('Repita a senha').fill('nova1235')
  await page.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.getByLabel('Telefone')).toBeFocused()
  await expect(page.getByLabel('Telefone')).toHaveAccessibleDescription('Informe o telefone com DDD.')
  await expect(page.getByLabel('Repita a senha')).toHaveAccessibleDescription('Repita a mesma senha.')
  await expect(page.getByText('Dados salvos.')).toHaveCount(0)
})
