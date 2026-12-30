// Sobe o backend de teste com um ambiente montado do zero, e não herdado: o Spring aceita o
// datasource por variável de ambiente, por propriedade da JVM e por JSON, e o Hikari ainda aplica
// as próprias propriedades depois. Só entra aqui o que o Maven e o Java precisam para rodar.
import { spawn } from 'node:child_process'
import { createWriteStream } from 'node:fs'

const { ORACLE_URL, ORACLE_USER, ORACLE_PASSWORD, E2E_API_PORT = '8080', E2E_WEB_PORT = '5173' } = process.env
const doSistema = ['PATH', 'HOME', 'USERPROFILE', 'JAVA_HOME', 'SystemRoot', 'TEMP', 'TMP', 'TMPDIR', 'LANG', 'LC_ALL']

const env = Object.fromEntries(doSistema.filter((nome) => process.env[nome]).map((nome) => [nome, process.env[nome]]))
Object.assign(env, {
  ORACLE_URL,
  ORACLE_USER,
  ORACLE_PASSWORD,
  SERVER_PORT: E2E_API_PORT,
  // A API de teste não escuta fora desta máquina.
  SERVER_ADDRESS: '127.0.0.1',
  // A única origem aceita pelo CORS e pela defesa contra CSRF, e a base do link de redefinir senha.
  FINTECH_ORIGEM_DO_FRONT: `http://localhost:${E2E_WEB_PORT}`,
  // O perfil dev carrega os usuários sintéticos num banco vazio.
  SPRING_PROFILES_ACTIVE: 'dev',
  // Sem isto o script do Maven lê mavenrc (/etc, ~/.mavenrc, mavenrc_pre no Windows) e um arquivo
  // da máquina poderia reintroduzir opções de JVM e do Spring depois do filtro acima.
  MAVEN_SKIP_RC: '1',
})

// Com E2E_BACKEND_LOG o log vai para esse arquivo e, com ele, a saída do terminal, sem a conta nem a
// senha do banco (a rodada na Oracle da FIAP). Sem a variável, o log cru de sempre vai para backend.log.
const arquivoDoLog = process.env.E2E_BACKEND_LOG
const redigido = Boolean(arquivoDoLog)
const sem = (texto) => (redigido ? texto.split(ORACLE_PASSWORD).join('***').split(ORACLE_USER).join('<conta>') : texto)

const windows = process.platform === 'win32'
const filho = spawn(windows ? 'mvnw.cmd' : './mvnw', ['-q', 'spring-boot:run'], {
  cwd: new URL('../backend', import.meta.url),
  env,
  stdio: ['inherit', 'pipe', redigido ? 'pipe' : 'inherit'],
  shell: windows,
})
// O link de "Esqueci minha senha" só existe no log do backend; o teste o lê deste arquivo.
const log = createWriteStream(arquivoDoLog ?? new URL('./backend.log', import.meta.url))
// Por linha: uma senha cortada entre dois pedaços da saída escaparia da redação.
function encaminhar(fluxo, destino) {
  let resto = ''
  fluxo.setEncoding('utf8')
  fluxo.on('data', (trecho) => {
    const linhas = (resto + trecho).split('\n')
    resto = linhas.pop() ?? ''
    for (const linha of linhas) {
      destino.write(`${sem(linha)}\n`)
      log.write(`${sem(linha)}\n`)
    }
  })
  fluxo.on('end', () => {
    if (resto) {
      destino.write(sem(resto))
      log.write(sem(resto))
    }
  })
}
encaminhar(filho.stdout, process.stdout)
if (redigido) encaminhar(filho.stderr, process.stderr)
for (const sinal of ['SIGINT', 'SIGTERM']) process.on(sinal, () => filho.kill(sinal))
// Sair só depois de a saída do filho fechar e o log esvaziar, senão o fim do log se perde.
filho.on('close', (codigo) => log.end(() => process.exit(codigo ?? 1)))
