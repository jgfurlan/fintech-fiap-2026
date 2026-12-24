// Intenção (pedido do front novo): WCAG 2.2 AA, teclado e tela estreita.
import { expect, test } from '@playwright/test'
import { abrirPagina, ADMIN, COMO_O_FRONT, entrar, linhas, quebrarDesenho, semRolagemHorizontal, semViolacoes, tabularAte } from './apoio'

for (const [nome, viewport] of [
  ['desktop', { width: 1280, height: 800 }],
  ['celular de 320 px', { width: 320, height: 640 }],
] as const) {
  test(`todas as telas passam no axe e não rolam de lado (${nome})`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.setViewportSize(viewport)
    async function conferir() {
      await semViolacoes(page)
      await semRolagemHorizontal(page)
    }

    await page.goto('/login')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await conferir()
    await page.goto('/nao-existe')
    await conferir()

    await entrar(page)
    await page.getByRole('region', { name: 'Último gasto' }).waitFor()
    await conferir()

    for (const [tela, novo, criar] of [
      ['Receitas', 'Nova receita', 'Criar receita'],
      ['Gastos', 'Novo gasto', 'Criar gasto'],
      ['Investimentos', 'Novo investimento', 'Criar investimento'],
      ['Objetivos', 'Novo objetivo', 'Criar objetivo'],
    ] as const) {
      await abrirPagina(page, tela)
      await page.getByRole('region', { name: `Lista de ${tela.toLowerCase()}` }).getByRole('listitem').first().waitFor()
      await conferir()
      await page.getByRole('button', { name: novo }).click()
      await page.getByRole('button', { name: criar }).click()
      await conferir()
      await page.keyboard.press('Escape')
    }

    await abrirPagina(page, 'Categorias')
    await page.getByRole('heading', { name: 'Transporte' }).waitFor()
    await conferir()
    await page.getByRole('button', { name: 'Nova categoria' }).click()
    await conferir()
    await page.keyboard.press('Escape')

    await abrirPagina(page, 'Perfil')
    await page.getByRole('heading', { name: 'Alterar senha' }).waitFor()
    await conferir()

    await page.route('**/api/**', (rota) => rota.abort())
    await abrirPagina(page, 'Início')
    await page.getByRole('alert').waitFor()
    await conferir()
    await page.unroute('**/api/**')

    await quebrarDesenho(page)
    await page.reload()
    await page.getByRole('heading', { name: 'Algo deu errado' }).waitFor()
    await expect(page.getByRole('main')).toHaveCount(1)
    await conferir()
  })
}

test('pelo teclado: pular ao conteúdo, abrir o diálogo, ficar nele e voltar com Esc', async ({ page }) => {
  await entrar(page)
  await abrirPagina(page, 'Gastos')
  await expect(page.getByRole('main')).toBeFocused()

  await page.reload()
  await linhas(page, 'gastos').first().waitFor()
  await page.keyboard.press('Tab')
  const pular = page.getByRole('link', { name: 'Pular para o conteúdo' })
  await expect(pular).toBeFocused()
  await expect(pular).toBeInViewport()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  const nova = page.getByRole('button', { name: 'Novo gasto' })
  await expect(nova).toBeFocused()
  await expect(nova).toHaveCSS('outline-style', 'solid')

  await page.keyboard.press('Enter')
  const dialogo = page.getByRole('dialog')
  await expect(dialogo).toBeVisible()
  // O foco fica no diálogo; no fim da volta o navegador pode levá-lo à própria barra (body).
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest('dialog[open]'))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialogo).toHaveCount(0)
  await expect(nova).toBeFocused()
})

test('no celular, pelo teclado, o menu abre, navega e devolve o foco', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await entrar(page)
  const menu = page.getByRole('button', { name: 'Menu' })
  const navegacao = page.getByRole('navigation', { name: 'Principal' })
  const categorias = navegacao.getByRole('link', { name: 'Categorias' })
  await expect(navegacao).toBeHidden()
  await tabularAte(page, menu, 'Shift+Tab')
  await page.keyboard.press('Enter')
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await tabularAte(page, categorias)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'Categorias' })).toBeVisible()
  await expect(navegacao).toBeHidden()
  await expect(page.getByRole('main')).toBeFocused()

  await tabularAte(page, menu, 'Shift+Tab')
  await page.keyboard.press('Enter')
  await tabularAte(page, categorias)
  await page.keyboard.press('Enter')
  await expect(navegacao).toBeHidden()
  await expect(menu).toBeFocused()
})

test('entrar, sair e voltar do diálogo aberto pelo painel deixam o foco na tela', async ({ page }) => {
  await entrar(page)
  await expect(page.getByRole('main')).toBeFocused()
  await tabularAte(page, page.getByRole('link', { name: 'Novo gasto' }))
  await page.keyboard.press('Enter')
  await page.getByRole('dialog').waitFor()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('main')).toBeFocused()
  await tabularAte(page, page.getByRole('button', { name: 'Sair' }), 'Shift+Tab')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('main')).toBeFocused()
})

test('voltar pelo histórico à 404 leva o foco para ela', async ({ page }) => {
  await page.goto('/nao-existe')
  await page.getByRole('link', { name: 'Voltar ao início' }).click()
  await expect(page).toHaveURL('/login')
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
  await expect(page.getByRole('main')).toBeFocused()
})

// Os maiores textos que os campos aceitam, sem espaço para quebrar.
test('nomes longos quebram linha em vez de rolar a tela de lado', async ({ page }) => {
  const nomeLongo = 'Manutenção'.repeat(6)
  await page.request.post('/api/auth/login', { headers: COMO_O_FRONT, data: { email: ADMIN.email, senha: ADMIN.senha } })
  const categoria = await page.request.post('/api/categorias', {
    headers: COMO_O_FRONT,
    data: { nome: nomeLongo, descricao: 'Limite do campo', tipo: 'DESPESA', icone: 'tag', limiteMensal: 100 },
  })
  const { id: categoriaId } = (await categoria.json()) as { id: number }
  const longo = 'Condomínio'.repeat(10)
  const registros: string[] = []
  for (const [caminho, data] of [
    ['gastos', { categoriaId, descricao: longo, valor: 9999999.99, dataHora: '2099-12-31T23:59' }],
    ['receitas', { descricao: longo, valor: 9999999.99, data: '2099-12-31' }],
    ['investimentos', { tipo: 'TESOURO', nome: longo, instituicao: longo, valor: 9999999.99, data: '2099-12-30', vencimento: '2099-12-31' }],
    ['objetivos', { nome: longo, descricao: longo.repeat(2), valorNecessario: 9999999.99, dataAlvo: '2000-01-01' }],
  ] as const) {
    const resposta = await page.request.post(`/api/me/${caminho}`, { headers: COMO_O_FRONT, data })
    expect(resposta.status()).toBe(201)
    registros.push(`/api/me/${caminho}/${((await resposta.json()) as { id: number }).id}`)
  }

  try {
    // O login pela API já deixou o cookie da sessão no navegador da página.
    await page.goto('/')
    for (const largura of [320, 1280]) {
      await page.setViewportSize({ width: largura, height: 800 })
      await page.reload()
      await page.getByRole('region', { name: 'Último gasto' }).getByText(longo).waitFor()
      await semRolagemHorizontal(page)
      for (const tela of ['Receitas', 'Gastos', 'Investimentos', 'Objetivos'] as const) {
        await abrirPagina(page, tela)
        await linhas(page, tela.toLowerCase() as 'gastos').filter({ hasText: longo }).waitFor()
        await semRolagemHorizontal(page)
      }
      await abrirPagina(page, 'Categorias')
      await page.getByRole('heading', { name: nomeLongo }).waitFor()
      await semRolagemHorizontal(page)
      await abrirPagina(page, 'Início')
    }
  } finally {
    for (const registro of registros) await page.request.delete(registro, { headers: COMO_O_FRONT })
    await page.request.delete(`/api/categorias/${categoriaId}`, { headers: COMO_O_FRONT })
  }
})
