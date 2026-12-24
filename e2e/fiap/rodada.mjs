// Rodada única na Oracle da FIAP: inventário, backend/db/fiap/aplicar.sql, inventário, backend local e
// `npm run test:fiap`. Um programa só, para o cofre de Secrets entregar ORACLE_URL, ORACLE_USER e
// ORACLE_PASSWORD a um destino conhecido:
//   infinitary-secrets-axi inject --env '{...}' --id rodada-fiap -- node e2e/fiap/rodada.mjs
// RODADA_SAIDA é uma pasta que ainda não existe; só o resultado da rodada vai para ela. Nunca apaga
// nem repete nada: se não der para confirmar o que ficou depois do DDL, o resultado é "desconhecido".
// RODADA_CONTAINER=<nome> troca a FIAP por um Oracle descartável local (docker exec, sem backend nem
// test:fiap), só para exercitar o inventário e o aplicar.sql; o destino precisa ser localhost.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const { ORACLE_URL = '', ORACLE_USER = '', ORACLE_PASSWORD = '', RODADA_SAIDA = '', RODADA_CONTAINER = '' } = process.env
const raiz = fileURLToPath(new URL('../..', import.meta.url))
const IMAGEM = 'gvenzl/oracle-free:23-slim'
const FAMILIA_FIN = /\|(T|SQ|IX|PK|UN|FK|CK)_FIN_/
const TIPO_DA_FAMILIA = { T: 'TABLE', SQ: 'SEQUENCE', IX: 'INDEX', PK: 'INDEX', UN: 'INDEX' }
const portaApi = process.env.E2E_API_PORT ?? '8080'

const falhar = (mensagem, codigo = 1) => {
  console.error(mensagem)
  process.exit(codigo)
}
if (!/^[\w$#]+$/.test(ORACLE_USER) || !ORACLE_PASSWORD || !RODADA_SAIDA) falhar('Defina ORACLE_USER (só letras, números, _, $ e #), ORACLE_PASSWORD e RODADA_SAIDA.')
if (/["\r\n]/.test(ORACLE_PASSWORD)) falhar('Esta rodada não aceita senha com aspa dupla ou quebra de linha.')
if (existsSync(RODADA_SAIDA)) falhar('RODADA_SAIDA já existe; use uma pasta nova.')

// Só as duas formas documentadas no README, e a mesma ORACLE_URL vale para o sqlplus e para o backend.
const partes = /^jdbc:oracle:thin:@(?:\/\/([\w.-]+):(\d+)\/([\w.]+)|([\w.-]+):(\d+):([\w.]+))$/.exec(ORACLE_URL)
if (!partes) falhar('ORACLE_URL precisa ser jdbc:oracle:thin:@//host:porta/servico ou jdbc:oracle:thin:@host:porta:sid.')
const porServico = partes[1] !== undefined
const [host, porta, nome] = porServico ? partes.slice(1, 4) : partes.slice(4, 7)
const permitido = RODADA_CONTAINER ? host === 'localhost' : host === 'oracle.fiap.com.br' && porta === '1521'
if (!permitido) falhar(`Destino recusado: ${host}:${porta}.`)
const conexao = porServico
  ? `//${host}:${porta}/${nome}`
  : `(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=${host})(PORT=${porta}))(CONNECT_DATA=(SID=${nome})))`

const sem = (texto) => texto.split(ORACLE_PASSWORD).join('***').split(ORACLE_USER).join('<conta>')
const doSistema = ['PATH', 'HOME', 'USERPROFILE', 'SystemRoot', 'TEMP', 'TMP', 'TMPDIR', 'LANG', 'LC_ALL']

// O cliente Docker só recebe o que precisa para falar com o Colima, nunca a conta nem a senha.
const envDocker = Object.fromEntries(
  Object.entries(process.env).filter(([nome]) => doSistema.includes(nome) || nome.startsWith('DOCKER_')),
)
const docker = (args, opcoes = {}) => spawnSync('docker', args, { env: envDocker, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opcoes })

if (!RODADA_CONTAINER) {
  // Sem pull implícito durante a rodada: a imagem do cliente já tem de estar no Colima.
  if (docker(['context', 'show']).stdout.trim() !== 'colima') falhar('O contexto do Docker precisa ser o colima.')
  if (docker(['image', 'inspect', IMAGEM]).status !== 0) falhar(`Falta a imagem ${IMAGEM} no Colima; baixe-a antes, sem a credencial.`)
}
// Tentar ligar a porta (como o Spring fará) recusa qualquer ocupante, inclusive um serviço TCP que não fala
// HTTP; só HTTP deixaria o DDL começar e o backend falhar depois. O backend escuta em 127.0.0.1.
const portaLivre = () =>
  new Promise((resolve) => {
    const servidor = createServer()
    servidor.once('error', () => resolve(false))
    servidor.listen(Number(portaApi), '127.0.0.1', () => servidor.close(() => resolve(true)))
  })
if (!RODADA_CONTAINER && !(await portaLivre())) {
  falhar(`A porta ${portaApi} já está em uso; libere-a antes (nada foi alterado).`)
}
const dirSql = RODADA_CONTAINER ? '/opt/fintech-db' : '/db'
const sqlplus = RODADA_CONTAINER
  ? ['exec', '-i', RODADA_CONTAINER, 'sqlplus', '-L', '-s', '/nolog']
  : ['run', '--rm', '--pull=never', '-i', '-v', `${join(raiz, 'backend', 'db')}:/db:ro`, '--entrypoint', 'sqlplus', IMAGEM, '-L', '-s', '/nolog']

// O sqlplus só lê a senha do terminal, não do stdin, então ela vai no CONNECT, entre aspas e com a
// substituição de & desligada só nessa linha: &, ', ; $ # e % passam sem interpretação. A aspa dupla
// não cabe no CONNECT (e o Oracle não a aceita numa senha entre aspas); essa é a única recusa.
// A senha entra pelo stdin, nunca pela linha de comando.
const CONECTADO = 'CONECTADO|'
function sql(script) {
  const entrada = `WHENEVER SQLERROR EXIT FAILURE\nSET DEFINE OFF\nCONNECT ${ORACLE_USER}/"${ORACLE_PASSWORD}"@"${conexao}"\nSET DEFINE ON\nSELECT '${CONECTADO}' || 'sim' FROM dual;\n${script}\n`
  const r = docker(sqlplus, { input: entrada })
  const saida = `${r.stdout ?? ''}${r.stderr ?? ''}`
  // Um erro SP2- do próprio sqlplus não muda o status de saída: sem a marca, não houve conexão.
  return { status: r.status === 0 && saida.includes(`${CONECTADO}sim`) ? 0 : r.status || 1, saida }
}

const INVENTARIO = `SET PAGESIZE 0 FEEDBACK OFF HEADING OFF LINESIZE 300 TRIMSPOOL ON
SELECT 'OBJ|' || object_type || '|' || object_name FROM user_objects WHERE NOT REGEXP_LIKE(object_name, '^SYS_') ORDER BY 1;
SELECT 'CON|' || constraint_name FROM user_constraints WHERE NOT REGEXP_LIKE(constraint_name, '^SYS_') ORDER BY 1;
EXIT`

// O inventário fica só em memória, sem redação, para comparar nomes intactos; nada dele vai para disco.
function inventario() {
  const r = sql(INVENTARIO)
  if (r.status !== 0) return undefined
  return new Set(r.saida.split(/\r?\n/).filter((l) => /^(OBJ|CON)\|/.test(l)))
}

mkdirSync(RODADA_SAIDA, { recursive: true })
const grava = (arquivo, texto) => writeFileSync(join(RODADA_SAIDA, arquivo), sem(texto))

// Candidatos a limpeza futura: só o que as migrações declaram, com o tipo que a família implica.
// Um objeto novo de origem incerta fica só no diagnóstico e nunca entra numa lista de DROP.
const nomesDasMigracoes = new Set(
  ['V1__schema.sql', 'V2__cadastro_sem_cpf.sql', 'V3__quadro5.sql'].flatMap((arquivo) =>
    readFileSync(join(raiz, 'backend', 'db', arquivo), 'utf8').toUpperCase().match(/\b(?:T|SQ|IX|PK|UN|FK|CK)_FIN_\w+/g) ?? [],
  ),
)
function candidato(linha) {
  const [tipo, ...resto] = linha.split('|')
  const nome = resto.pop()
  if (!nomesDasMigracoes.has(nome)) return false
  const familia = nome.split('_')[0]
  if (tipo === 'CON') return ['PK', 'UN', 'FK', 'CK'].includes(familia)
  return resto[0] === TIPO_DA_FAMILIA[familia]
}

// Estado conservador gravado antes do DDL: se o processo morrer no meio, é isto que fica.
grava('resultado.txt', 'DESCONHECIDO: a rodada começou e não terminou; confira o schema antes de qualquer outra ação. Nada foi apagado nem repetido.\n')

const antes = inventario()
if (!antes) {
  grava('resultado.txt', 'NADA ALTERADO: o inventário antes do DDL falhou e o DDL não começou.\n')
  falhar('Não consegui ler o inventário antes do DDL; nada foi alterado.')
}
console.log(`Destino ${host}:${porta}, ${porServico ? 'serviço' : 'SID'} ${nome}. Objetos antes: ${antes.size}.`)

const aplicar = sql(`@${dirSql}/fiap/aplicar.sql "${dirSql}"`)
// O inventário depois não pode depender de o log ter sido gravado.
let logGravado = true
try {
  grava('aplicar.log', aplicar.saida)
} catch {
  logGravado = false
}
// O EXIT final do aplicar.sql só vem depois do V3: sem a frase de sucesso, a aplicação não terminou.
if (aplicar.status === 0 && !aplicar.saida.includes('Schema da Fintech criado.')) aplicar.status = 1
console.log(`aplicar.sql terminou com status ${aplicar.status}${logGravado ? '' : ' (aplicar.log não gravado)'}.`)

// O DDL do Oracle não volta com ROLLBACK: o inventário depois roda mesmo se o aplicar falhou.
const depois = inventario()
if (!depois) falhar('Resultado desconhecido: não consegui ler o inventário depois do DDL. Nada foi apagado nem repetido.', 2)
const novos = [...depois].filter((l) => !antes.has(l)).sort()
const sumiram = [...antes].filter((l) => !depois.has(l)).sort()
const foraDeFin = novos.filter((l) => !FAMILIA_FIN.test(l))
// Só com aplicar.sql inteiro bem-sucedido há prova de origem: a trava recusou colisões antes do DDL e cada
// CREATE falharia diante de um nome existente. Com falha no meio, o delta fica só como diagnóstico.
const candidatos = aplicar.status === 0 ? novos.filter(candidato) : []
const resumo = `antes=${antes.size} depois=${depois.size} novos=${novos.length} candidatos=${candidatos.length} sumiram=${sumiram.length} novos-fora-de-FIN=${foraDeFin.length} aplicar-status=${aplicar.status}`
grava('delta-diagnostico.txt', `# Diferença do inventário, só para diagnóstico. Não é lista de DROP.\n${novos.join('\n')}\n`)
grava('candidatos-limpeza.txt', `# Criados por esta rodada (aplicar.sql terminou com sucesso), com nome e tipo declarados em V1 a V3. Só estes podem ser apagados, e só se o capitão pedir; vazio se a aplicação falhou.\n${candidatos.join('\n')}\n`)
grava('resultado.txt', `${resumo}\n`)
console.log(`Objetos novos: ${novos.length}, candidatos a limpeza: ${candidatos.length}. Sumiram: ${sumiram.length}. Novos fora das famílias FIN: ${foraDeFin.length}.`)
if (sumiram.length > 0 || foraDeFin.length > 0) falhar('Algo que existia sumiu ou algo fora das famílias FIN surgiu; confira resultado.txt e delta-diagnostico.txt. Nada foi apagado nem repetido.')
if (aplicar.status !== 0) falhar('aplicar.sql falhou; o que ficou criado está em delta-diagnostico.txt. Nada foi apagado nem repetido.')
if (RODADA_CONTAINER) process.exit(0)

// O backend é o único processo, além do sqlplus, que recebe a conta e a senha; o navegador e o Vite
// rodam depois sem elas. O log dele sai redigido e direto na pasta da rodada.
const urlApi = `http://127.0.0.1:${portaApi}/api/categorias`
const dormir = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const nomeDoLog = join(RODADA_SAIDA, 'backend.log')
const backend = spawn(process.execPath, ['backend.mjs'], {
  cwd: join(raiz, 'e2e'),
  env: {
    ...Object.fromEntries(Object.entries(process.env).filter(([nome]) => doSistema.includes(nome) || nome === 'JAVA_HOME')),
    ORACLE_URL,
    ORACLE_USER,
    ORACLE_PASSWORD,
    E2E_API_PORT: portaApi,
    E2E_WEB_PORT: process.env.E2E_WEB_PORT ?? '5173',
    E2E_BACKEND_LOG: nomeDoLog,
  },
  stdio: 'ignore',
  detached: process.platform !== 'win32',
})

// Maven, Java, Vite e o navegador são netos dos processos lançados aqui: sinaliza o grupo todo e espera
// o líder fechar e o grupo inteiro sumir, mesmo se o líder já tiver saído. Devolve false se algo sobrou.
const grupoVivo = (proc) => {
  if (!proc?.pid) return false
  if (process.platform === 'win32') return proc.exitCode === null
  try {
    process.kill(-proc.pid, 0)
    return true
  } catch {
    return false
  }
}
const sinalizar = (proc, sinal) => {
  if (!proc?.pid) return
  try {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' })
    else process.kill(-proc.pid, sinal)
  } catch {
    // o grupo já acabou
  }
}
async function pararGrupo(proc) {
  if (!grupoVivo(proc)) return true
  sinalizar(proc, 'SIGTERM')
  for (let i = 0; i < 60 && grupoVivo(proc); i++) await dormir(500)
  if (grupoVivo(proc)) {
    sinalizar(proc, 'SIGKILL')
    for (let i = 0; i < 20 && grupoVivo(proc); i++) await dormir(500)
  }
  return !grupoVivo(proc)
}

let teste
// Primeiro o teste, depois o backend, e a porta por último; false se qualquer processo próprio restou.
async function pararTudo() {
  const testeParou = await pararGrupo(teste)
  const backendParou = await pararGrupo(backend)
  return testeParou && backendParou && (await portaLivre())
}
let parando = false
for (const sinal of ['SIGINT', 'SIGTERM']) {
  process.on(sinal, () => {
    if (parando) return
    parando = true
    pararTudo().finally(() => process.exit(130))
  })
}

// Pronto = o log redigido deste backend diz que o Spring subiu e a API responde sem erro de servidor.
// Se outro processo tomasse a porta durante o DDL, o Spring daqui falharia ao ligar e a linha não sairia.
const subiu = () => existsSync(nomeDoLog) && /Started \w+ in [\d.]+ seconds/.test(readFileSync(nomeDoLog, 'utf8'))
const apiSemErro = () => fetch(urlApi).then((r) => r.status < 500, () => false)

let status = 1
try {
  let pronto = false
  for (let i = 0; i < 120 && !pronto && !parando && backend.exitCode === null; i++) {
    pronto = subiu() && (await apiSemErro())
    if (!pronto) await dormir(2000)
  }
  if (parando) throw new Error('Interrompido antes de iniciar os testes.')
  if (!pronto || backend.exitCode !== null) throw new Error('O backend desta rodada não subiu; veja backend.log na pasta da rodada.')

  const { ORACLE_USER: _u, ORACLE_PASSWORD: _s, ...semSegredo } = process.env
  // Assíncrono: com spawnSync os sinais de interrupção não seriam tratados durante o Playwright.
  teste = spawn('npm', ['run', 'test:fiap'], {
    cwd: join(raiz, 'e2e'),
    env: { ...semSegredo, E2E_ORACLE_FIAP: 'sim' },
    shell: process.platform === 'win32',
    detached: process.platform !== 'win32',
  })
  let saida = ''
  teste.stdout.on('data', (t) => (saida += t))
  teste.stderr.on('data', (t) => (saida += t))
  // Erro de spawn (npm ausente) vira falha tratada: a limpeza do finally roda e o backend não fica solto.
  const codigo = await new Promise((resolve, rejeitar) => {
    teste.once('error', rejeitar)
    teste.once('close', (c) => resolve(c ?? 1))
  })
  // O relatório dos testes é parte do aceite: só há sucesso depois de ele estar gravado.
  grava('test-fiap.log', saida)
  console.log(`test:fiap terminou com status ${codigo}.`)
  status = codigo
} catch (erro) {
  console.error(erro.message)
} finally {
  if (parando) status = 130
  const limpo = await pararTudo()
  console.log(`Backend parado e porta ${portaApi} ${limpo ? 'livre' : 'AINDA OCUPADA ou processo sobrando'}.`)
  if (!limpo) status = 3
}
process.exit(status)
