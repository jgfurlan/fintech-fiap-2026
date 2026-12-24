// Rodada única na Oracle da FIAP: inventário, backend/db/fiap/aplicar.sql, inventário, e `npm run test:fiap`.
// Um programa só, para o cofre de Secrets entregar ORACLE_USER e ORACLE_PASSWORD a um destino conhecido:
//   infinitary-secrets-axi inject --env '{...}' --id rodada-fiap -- node e2e/fiap/rodada.mjs
// Variáveis: ORACLE_URL (a mesma que o backend usa), ORACLE_USER, ORACLE_PASSWORD, RODADA_SAIDA (pasta
// para os logs). Nunca apaga nem repete nada: se o DDL parar no meio, grava o que ficou criado.
// RODADA_CONTAINER=<nome> troca a FIAP por um Oracle descartável local (docker exec, sem test:fiap),
// só para exercitar este programa; o destino precisa ser localhost.
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const { ORACLE_URL = '', ORACLE_USER = '', ORACLE_PASSWORD = '', RODADA_SAIDA = '', RODADA_CONTAINER = '' } = process.env
const raiz = fileURLToPath(new URL('../..', import.meta.url))
const falhar = (mensagem) => {
  console.error(mensagem)
  process.exit(1)
}
if (!ORACLE_USER || !ORACLE_PASSWORD || !RODADA_SAIDA) falhar('Defina ORACLE_USER, ORACLE_PASSWORD e RODADA_SAIDA.')

const partes = /^jdbc:oracle:thin:@(\/\/)?([\w.-]+):(\d+)[:/]([\w.]+)$/.exec(ORACLE_URL)
if (!partes) falhar('ORACLE_URL precisa ter um host só: jdbc:oracle:thin:@//host:porta/servico ou jdbc:oracle:thin:@host:porta:sid.')
const [, porServico, host, porta, nome] = partes
const permitido = RODADA_CONTAINER ? host === 'localhost' : host === 'oracle.fiap.com.br' && porta === '1521'
if (!permitido) falhar(`Destino recusado: ${host}:${porta}.`)
const conexao = porServico
  ? `//${host}:${porta}/${nome}`
  : `(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=${host})(PORT=${porta}))(CONNECT_DATA=(SID=${nome})))`

const sem = (texto) => texto.split(ORACLE_PASSWORD).join('***').split(ORACLE_USER).join('<conta>')
mkdirSync(RODADA_SAIDA, { recursive: true })
const grava = (arquivo, texto) => writeFileSync(join(RODADA_SAIDA, arquivo), sem(texto))

const dirSql = RODADA_CONTAINER ? '/opt/fintech-db' : '/db'
const docker = RODADA_CONTAINER
  ? ['exec', '-i', RODADA_CONTAINER, 'sqlplus', '-L', '-s', '/nolog']
  : ['run', '--rm', '-i', '-v', `${join(raiz, 'backend', 'db')}:/db:ro`, '--entrypoint', 'sqlplus', 'gvenzl/oracle-free:23-slim', '-L', '-s', '/nolog']

// A senha entra pelo stdin do sqlplus, não pela linha de comando.
function sql(script) {
  const entrada = `WHENEVER SQLERROR EXIT FAILURE\nCONNECT ${ORACLE_USER}/"${ORACLE_PASSWORD}"@${conexao}\n${script}\n`
  const r = spawnSync('docker', docker, { input: entrada, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return { status: r.status, saida: sem(`${r.stdout ?? ''}${r.stderr ?? ''}`) }
}

const INVENTARIO = `SET PAGESIZE 0 FEEDBACK OFF HEADING OFF LINESIZE 300 TRIMSPOOL ON
SELECT 'OBJ|' || object_type || '|' || object_name FROM user_objects WHERE NOT REGEXP_LIKE(object_name, '^SYS_') ORDER BY 1;
SELECT 'CON|' || constraint_name FROM user_constraints WHERE NOT REGEXP_LIKE(constraint_name, '^SYS_') ORDER BY 1;
EXIT`

function inventario(rotulo) {
  const r = sql(INVENTARIO)
  grava(`inventario-${rotulo}.txt`, r.saida)
  if (r.status !== 0) falhar(`Inventário ${rotulo} falhou:\n${r.saida}`)
  return new Set(r.saida.split(/\r?\n/).filter((l) => /^(OBJ|CON)\|/.test(l)))
}

const antes = inventario('antes')
console.log(`Destino ${host}:${porta}, ${porServico ? 'serviço' : 'SID'} ${nome}. Objetos antes: ${antes.size}.`)

const aplicar = sql(`@${dirSql}/fiap/aplicar.sql ${dirSql}`)
grava('aplicar.log', aplicar.saida)
console.log(`aplicar.sql terminou com status ${aplicar.status}.`)

// O DDL do Oracle não volta com ROLLBACK: o inventário depois roda mesmo se o aplicar falhou.
const depois = inventario('depois')
{
  const novos = [...depois].filter((l) => !antes.has(l)).sort()
  const sumiram = [...antes].filter((l) => !depois.has(l)).sort()
  grava('objetos-novos.txt', novos.join('\n') + '\n')
  grava('objetos-sumidos.txt', sumiram.join('\n') + '\n')
  console.log(`Objetos novos: ${novos.length}. Objetos que sumiram: ${sumiram.length}. Outras tabelas TB_ ou não FIN criadas: ${novos.filter((l) => !/\|(T|SQ|IX|PK|UN|FK|CK)_FIN_/.test(l)).length}.`)
  if (sumiram.length > 0) falhar('Algum objeto que existia antes sumiu; confira objetos-sumidos.txt.')
  if (novos.some((l) => !/\|(T|SQ|IX|PK|UN|FK|CK)_FIN_/.test(l))) falhar('Foi criado algo fora das famílias FIN; confira objetos-novos.txt.')
}
if (aplicar.status !== 0) falhar('aplicar.sql falhou; o que ficou criado está em objetos-novos.txt. Nada foi apagado nem repetido.')
if (RODADA_CONTAINER) process.exit(0)

const teste = spawnSync('npm', ['run', 'test:fiap'], {
  cwd: join(raiz, 'e2e'),
  env: { ...process.env, E2E_ORACLE_FIAP: 'sim' },
  encoding: 'utf8',
  shell: process.platform === 'win32',
  maxBuffer: 64 * 1024 * 1024,
})
grava('test-fiap.log', `${teste.stdout}${teste.stderr}`)
const log = join(raiz, 'e2e', 'backend.log')
if (existsSync(log)) grava('backend.log', readFileSync(log, 'utf8'))
console.log(`test:fiap terminou com status ${teste.status}.`)
process.exit(teste.status ?? 1)
