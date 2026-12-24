import { defineConfig, devices } from '@playwright/test'

// Rodada única de conferência contra a Oracle da FIAP: só o login e o Início, só com a conta do seed
// e sem nenhum cadastro. A suíte normal (playwright.config.ts) segue recusando qualquer Oracle que
// não seja descartável e local.
process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS ?? ''} --max-old-space-size=2048`.trim()

const portaApi = process.env.E2E_API_PORT ?? '8080'
const portaWeb = process.env.E2E_WEB_PORT ?? '5173'

// Um único host (oracle.fiap.com.br) e a porta 1521, por nome de serviço ou por SID: uma lista de
// endereços ou uma descrição TNS poderia incluir outro host.
const urlOracle = process.env.ORACLE_URL ?? ''
const destinoFiap = /^jdbc:oracle:thin:@(\/\/)?oracle\.fiap\.com\.br:1521[:/][\w.]+$/.test(urlOracle)
if (process.env.E2E_ORACLE_FIAP !== 'sim' || !destinoFiap) {
  throw new Error(
    'Esta rodada recusa rodar: defina ORACLE_URL apontando para oracle.fiap.com.br:1521 e E2E_ORACLE_FIAP=sim, ' +
      'confirmando que o schema da conta já foi criado com backend/db/fiap/aplicar.sql.',
  )
}

// Os testes que não cadastram conta nem gravam lançamento. Ficam de fora os que criam conta
// (login.spec.ts: "senha errada…" e "e-mail inexistente…"; painel.spec.ts: "conta nova…") e os
// atalhos do painel, que abrem formulários.
const SEM_ESCRITA = [
  'rota protegida pede login',
  'depois de sair, voltar no histórico',
  'se o servidor não confirma o sair',
  'campos vazios ganham mensagem',
  'o botão do olho',
  'quem já entrou não vê o login',
  'depois de sair, o cookie antigo',
  'o cookie de sessão muda',
  'mostra os seis itens',
]

export default defineConfig({
  testDir: './tests',
  testMatch: ['login.spec.ts', 'painel.spec.ts'],
  grep: new RegExp(SEM_ESCRITA.join('|')),
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${portaWeb}`, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--disable-gpu'] } } }],
  webServer: [
    {
      // backend.mjs escuta a API só em 127.0.0.1 e monta o ambiente do zero.
      command: 'node backend.mjs',
      url: `http://127.0.0.1:${portaApi}/api/categorias`,
      timeout: 240_000,
      reuseExistingServer: false,
    },
    {
      command: `npm run dev -- --port ${portaWeb} --strictPort`,
      cwd: '../frontend',
      env: { API_TARGET: `http://127.0.0.1:${portaApi}` },
      url: `http://localhost:${portaWeb}`,
      reuseExistingServer: false,
    },
  ],
})
