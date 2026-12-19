// Intenção (pedido do front novo): rotas protegidas, login sem botões de acesso rápido com senha,
// formulário com mensagens acessíveis.
import { expect, test } from '@playwright/test'
import { abrirPagina, ADMIN, COMO_O_FRONT, criarContaPelaApi, entrar, novoUsuario } from './apoio'

test('rota protegida pede login e volta para a página pedida; sair encerra', async ({ page }) => {
  await page.goto('/transacoes')
  await expect(page).toHaveURL('/login')
  await page.getByLabel('E-mail').fill(ADMIN.email)
  await page.getByLabel('Senha', { exact: true }).fill(ADMIN.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL('/transacoes')

  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL('/login')
  await page.goto('/')
  await expect(page).toHaveURL('/login')
})

test('depois de sair, voltar no histórico não mostra dados da conta', async ({ page }) => {
  await entrar(page)
  await abrirPagina(page, 'Transações')
  await abrirPagina(page, 'Perfil')
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL('/login')
  await page.goBack()
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('navigation', { name: 'Principal' })).toHaveCount(0)
  await expect(page.getByLabel('E-mail')).toBeVisible()
})

test('se o servidor não confirma o sair, a tela avisa e deixa tentar de novo', async ({ page }) => {
  await entrar(page)
  await page.route('**/api/auth/logout', (rota) => rota.abort())
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL('/login')
  await expect(page.getByRole('alert')).toContainText('Não foi possível encerrar sua sessão')
  await page.unroute('**/api/auth/logout')
  await page.getByRole('button', { name: 'Tentar de novo' }).click()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.reload()
  await expect(page).toHaveURL('/login')
})

test('campos vazios ganham mensagem e o foco vai para o primeiro', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByLabel('E-mail')).toBeFocused()
  await expect(page.getByLabel('E-mail')).toHaveAccessibleDescription('Informe um e-mail válido, como nome@exemplo.com.')
  await expect(page.getByLabel('Senha', { exact: true })).toHaveAccessibleDescription('Informe sua senha.')
})

test('senha errada é anunciada e não há atalho com senha na tela', async ({ page, request }) => {
  const conta = await criarContaPelaApi(request)
  await page.goto('/login')
  await expect(page.getByRole('button')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Mostrar senha' })).toBeVisible()
  await page.getByLabel('E-mail').fill(conta.email)
  await page.getByLabel('Senha', { exact: true }).fill('errada123')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('alert')).toHaveText(/E-mail ou senha incorretos\./)
  await expect(page).toHaveURL('/login')
})

test('o botão do olho mostra e esconde a senha', async ({ page }) => {
  await page.goto('/login')
  const senha = page.getByLabel('Senha', { exact: true })
  await expect(senha).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Mostrar senha' }).click()
  await expect(senha).toHaveAttribute('type', 'text')
})

test('quem já entrou não vê o login de novo', async ({ page }) => {
  await entrar(page)
  await page.goto('/login')
  await expect(page).toHaveURL('/')
})

test('e-mail inexistente e senha errada mostram a mesma mensagem, sem pista de qual errou', async ({ page, request }) => {
  const conta = await criarContaPelaApi(request)
  await page.goto('/login')
  const mensagens: string[] = []
  for (const email of [novoUsuario().email, conta.email]) {
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill('errada2026')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.getByRole('alert')).toBeVisible()
    mensagens.push((await page.getByRole('alert').textContent()) ?? '')
  }
  expect(mensagens[0]).toBe(mensagens[1])
  expect(mensagens[0]).toContain('E-mail ou senha incorretos.')
})

test('depois de sair, o cookie antigo não abre mais a API', async ({ page }) => {
  await entrar(page)
  const cookieAntigo = (await page.context().cookies()).find((c) => c.name === 'FINTECH_SESSAO')
  expect(cookieAntigo).toMatchObject({ httpOnly: true, sameSite: 'Lax' })
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL('/login')

  await page.context().addCookies([cookieAntigo!])
  const resposta = await page.request.get('/api/me')
  expect(resposta.status()).toBe(401)
})

test('o cookie de sessão muda a cada login, mesmo com a sessão anterior ainda aberta', async ({ page }) => {
  await entrar(page)
  const primeiro = (await page.context().cookies()).find((c) => c.name === 'FINTECH_SESSAO')?.value
  const resposta = await page.request.post('/api/auth/login', {
    headers: COMO_O_FRONT,
    data: { email: ADMIN.email, senha: ADMIN.senha },
  })
  expect(resposta.status()).toBe(200)
  const segundo = (await page.context().cookies()).find((c) => c.name === 'FINTECH_SESSAO')?.value
  expect(primeiro).toBeTruthy()
  expect(segundo).toBeTruthy()
  expect(segundo).not.toBe(primeiro)
})
