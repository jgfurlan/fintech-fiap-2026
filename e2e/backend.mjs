// Sobe o backend de teste com um ambiente montado do zero, e não herdado: o Spring aceita o
// datasource por variável de ambiente, por propriedade da JVM e por JSON, e o Hikari ainda aplica
// as próprias propriedades depois. Só entra aqui o que o Maven e o Java precisam para rodar.
import { spawn } from 'node:child_process'

const { ORACLE_URL, ORACLE_USER, ORACLE_PASSWORD, E2E_API_PORT = '8080' } = process.env
const doSistema = ['PATH', 'HOME', 'USERPROFILE', 'JAVA_HOME', 'SystemRoot', 'TEMP', 'TMP', 'TMPDIR', 'LANG', 'LC_ALL']

const env = Object.fromEntries(doSistema.filter((nome) => process.env[nome]).map((nome) => [nome, process.env[nome]]))
Object.assign(env, {
  ORACLE_URL,
  ORACLE_USER,
  ORACLE_PASSWORD,
  SERVER_PORT: E2E_API_PORT,
  // A API de teste não escuta fora desta máquina.
  SERVER_ADDRESS: '127.0.0.1',
  // O perfil dev carrega os usuários sintéticos num banco vazio.
  SPRING_PROFILES_ACTIVE: 'dev',
  // Sem isto o script do Maven lê mavenrc (/etc, ~/.mavenrc, mavenrc_pre no Windows) e um arquivo
  // da máquina poderia reintroduzir opções de JVM e do Spring depois do filtro acima.
  MAVEN_SKIP_RC: '1',
})

const windows = process.platform === 'win32'
const filho = spawn(windows ? 'mvnw.cmd' : './mvnw', ['-q', 'spring-boot:run'], {
  cwd: new URL('../backend', import.meta.url),
  env,
  stdio: 'inherit',
  shell: windows,
})
for (const sinal of ['SIGINT', 'SIGTERM']) process.on(sinal, () => filho.kill(sinal))
filho.on('exit', (codigo) => process.exit(codigo ?? 1))
