import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

// Vale para o executor, os workers e o Vite; aqui para funcionar também no CMD do Windows.
process.env.NODE_OPTIONS ??= '--max-old-space-size=2048'

// Só localhost. As portas mudam por variável quando as padrão estão ocupadas.
const portaApi = process.env.E2E_API_PORT ?? '8080'
const portaWeb = process.env.E2E_WEB_PORT ?? '5173'

const temEdge = [
  '/Applications/Microsoft Edge.app',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/microsoft-edge',
].some((caminho) => existsSync(caminho))

export default defineConfig({
  testDir: './tests',
  // Os testes dividem o banco em memória da API: um de cada vez.
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${portaWeb}`,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--disable-gpu'] } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    ...(temEdge ? [{ name: 'msedge', use: { ...devices['Desktop Edge'], channel: 'msedge' } }] : []),
  ],
  webServer: [
    {
      command: process.platform === 'win32' ? 'mvnw.cmd -q spring-boot:run' : './mvnw -q spring-boot:run',
      cwd: '../backend',
      env: { SERVER_PORT: portaApi },
      url: `http://localhost:${portaApi}/api/categorias`,
      timeout: 180_000,
      reuseExistingServer: false,
    },
    {
      command: `npm run dev -- --port ${portaWeb} --strictPort`,
      cwd: '../frontend',
      env: { API_TARGET: `http://localhost:${portaApi}` },
      url: `http://localhost:${portaWeb}`,
      reuseExistingServer: false,
    },
  ],
})
