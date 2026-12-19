// Gera as capturas de tela para revisão visual; só roda quando CAPTURAS aponta uma pasta.
import { test } from '@playwright/test'
import { abrirPagina, entrar, quebrarDesenho } from './apoio'

const pasta = process.env.CAPTURAS

test.skip(!pasta, 'defina CAPTURAS=<pasta> para gerar as imagens')

// O calendário nativo segue o idioma do navegador, não o da página.
test.use({ launchOptions: { args: ['--disable-gpu', '--lang=pt-BR'], env: { ...process.env, LANG: 'pt_BR.UTF-8' } }, locale: 'pt-BR' })
for (const [nome, viewport] of [
  ['desktop', { width: 1280, height: 800 }],
  ['celular', { width: 360, height: 740 }],
] as const) {
  test(`capturas ${nome}`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium')
    await page.setViewportSize(viewport)
    const foto = (tela: string, inteira = nome === 'celular') =>
      page.screenshot({ path: `${pasta}/depois-${tela}-${nome}.png`, fullPage: inteira })

    await page.goto('/login')
    await foto('login')
    await page.goto('/nao-existe')
    await foto('nao-existe')

    await entrar(page)
    await page.getByRole('region', { name: 'Transações recentes' }).waitFor()
    await foto('painel')
    await abrirPagina(page, 'Transações')
    await page.getByRole('row').nth(1).waitFor()
    await foto('transacoes')
    await page.getByRole('button', { name: 'Nova transação' }).click()
    await page.getByRole('button', { name: 'Criar transação' }).click()
    // Com o diálogo aberto, só a janela: o fundo escurecido não passa dela.
    await foto('formulario', false)
    await page.keyboard.press('Escape')
    await abrirPagina(page, 'Categorias')
    await page.getByRole('heading', { name: 'Transporte' }).waitFor()
    await foto('categorias')
    await abrirPagina(page, 'Perfil')
    await page.getByRole('heading', { name: 'Alterar senha' }).waitFor()
    await foto('perfil')

    await page.route('**/api/**', (rota) => rota.abort())
    await abrirPagina(page, 'Início')
    await page.getByRole('alert').waitFor()
    await foto('api-fora')

    await page.unroute('**/api/**')
    await quebrarDesenho(page)
    await page.reload()
    await page.getByRole('heading', { name: 'Algo deu errado' }).waitFor()
    await foto('erro')
  })
}
