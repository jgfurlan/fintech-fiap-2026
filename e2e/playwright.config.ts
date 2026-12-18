import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

// Vale para os workers e o Vite; o executor recebe o mesmo limite no script de teste do package.json.
// Vem por último para vencer um limite maior herdado do terminal.
process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS ?? ''} --max-old-space-size=2048`.trim()

// Só localhost. As portas mudam por variável quando as padrão estão ocupadas.
const portaApi = process.env.E2E_API_PORT ?? '8080'
const portaWeb = process.env.E2E_WEB_PORT ?? '5173'

// Os testes semeiam, gravam e apagam dados (o perfil dev carrega o seed, e categorias.spec.ts tenta
// excluir uma categoria em uso): só rodam num Oracle descartável, em loopback, que a pessoa declara.
// Escutar a API em 127.0.0.1 não protege o banco, que o Spring alcança pela URL do datasource.
const urlOracle = process.env.ORACLE_URL ?? ''
// Um único host e um único serviço: uma lista de endereços ou uma descrição TNS poderia incluir um host remoto.
const oracleEmLoopback = /^jdbc:oracle:thin:@\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\/[\w.]+$/.test(urlOracle)
// Estas entradas vencem o application.properties e as variáveis que o webServer define:
// qualquer uma delas poderia trocar o datasource depois da guarda.
const trocamDatasource = [
  'SPRING_APPLICATION_JSON',
  'SPRING_CONFIG_LOCATION',
  'SPRING_CONFIG_ADDITIONAL_LOCATION',
  'SPRING_CONFIG_NAME',
  'JAVA_TOOL_OPTIONS',
  'JDK_JAVA_OPTIONS',
  '_JAVA_OPTIONS',
  'MAVEN_OPTS',
  'MAVEN_ARGS',
].filter((nome) => process.env[nome])
if (process.env.SPRING_DATASOURCE_URL && process.env.SPRING_DATASOURCE_URL !== urlOracle) {
  trocamDatasource.push('SPRING_DATASOURCE_URL')
}
if (process.env.E2E_ORACLE_DESCARTAVEL !== 'sim' || !oracleEmLoopback || trocamDatasource.length > 0) {
  throw new Error(
    'Os E2E recusam rodar: defina ORACLE_URL (jdbc:oracle:thin:@//localhost:porta/servico) e ' +
      'E2E_ORACLE_DESCARTAVEL=sim, confirmando que esse Oracle é descartável (veja e2e/README.md)' +
      (trocamDatasource.length > 0 ? `, e remova do ambiente: ${trocamDatasource.join(', ')}` : '') +
      '.',
  )
}

const temEdge = [
  '/Applications/Microsoft Edge.app',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/microsoft-edge',
].some((caminho) => existsSync(caminho))

export default defineConfig({
  testDir: './tests',
  // Os testes dividem o mesmo banco: um de cada vez.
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
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        launchOptions: { firefoxUserPrefs: { 'layers.acceleration.disabled': true, 'gfx.webrender.software': true } },
      },
    },
    ...(temEdge
      ? [{ name: 'msedge', use: { ...devices['Desktop Edge'], channel: 'msedge', launchOptions: { args: ['--disable-gpu'] } } }]
      : []),
  ],
  webServer: [
    {
      command: process.platform === 'win32' ? 'mvnw.cmd -q spring-boot:run' : './mvnw -q spring-boot:run',
      cwd: '../backend',
      // O perfil dev carrega os usuários sintéticos num banco vazio. ORACLE_URL, ORACLE_USER e
      // ORACLE_PASSWORD vêm do ambiente de quem roda; a API não escuta fora desta máquina.
      env: {
        SERVER_PORT: portaApi,
        SERVER_ADDRESS: '127.0.0.1',
        SPRING_PROFILES_ACTIVE: 'dev',
        // Fixa o datasource no destino validado acima, em vez do que o ambiente herdado trouxer.
        SPRING_DATASOURCE_URL: urlOracle,
      },
      url: `http://127.0.0.1:${portaApi}/api/categorias`,
      timeout: 180_000,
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
