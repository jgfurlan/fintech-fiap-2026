import { defineConfig, devices } from '@playwright/test'

// Rodada única de conferência contra a Oracle da FIAP: só tests/login-e-inicio.spec.ts (login e Início, só com a
// conta do seed, sem cadastro nem lançamento). A suíte normal (playwright.config.ts) segue recusando qualquer Oracle que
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

// O launcher (fiap/rodada.mjs) tira a conta e a senha do ambiente antes de chamar este comando; avulso, o
// terminal poderia repassá-las ao Vite e ao navegador, então a rodada recusa se elas ainda estiverem aí.
if (process.env.ORACLE_USER || process.env.ORACLE_PASSWORD) {
  throw new Error('Esta rodada recusa rodar com ORACLE_USER ou ORACLE_PASSWORD no ambiente; use e2e/fiap/rodada.mjs, que os mantém fora do navegador.')
}

export default defineConfig({
  testDir: './tests',
  // Um único arquivo, escrito para não gravar nada; argumentos a mais do test:fiap só estreitam a escolha.
  testMatch: 'login-e-inicio.spec.ts',
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${portaWeb}`, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--disable-gpu'] } } }],
  // Só o front: o backend é subido por fiap/rodada.mjs, que é quem recebe a conta e a senha do banco.
  // Aqui nada tem ORACLE_USER nem ORACLE_PASSWORD, nem o navegador nem o Vite.
  webServer: {
    command: `npm run dev -- --port ${portaWeb} --strictPort`,
    cwd: '../frontend',
    env: { API_TARGET: `http://127.0.0.1:${portaApi}` },
    url: `http://localhost:${portaWeb}`,
    reuseExistingServer: false,
  },
})
