// Intenção (pedido do front novo): tela de perfil com os dados de cadastro de quem entrou. Alterar
// cadastro e senha fica para a entrega do login seguro, então a tela não grava nada.
import { expect, test } from '@playwright/test'
import { abrirPagina, ALUNO, entrar } from './apoio'

test('mostra os dados de quem entrou, sem campos para gravar', async ({ page }) => {
  await entrar(page, ALUNO)
  await abrirPagina(page, 'Perfil')
  const conteudo = page.getByRole('main')
  for (const [rotulo, valor] of [
    ['Nome', ALUNO.nome],
    ['E-mail', ALUNO.email],
    ['CPF', '000.000.000-00'],
    ['Telefone', '(11) 90000-0000'],
  ] as const) {
    await expect(conteudo.locator('dt', { hasText: rotulo }).locator('+ dd')).toHaveText(valor)
  }
  await expect(conteudo.getByRole('textbox')).toHaveCount(0)
  await expect(conteudo.getByRole('button')).toHaveCount(0)
})
