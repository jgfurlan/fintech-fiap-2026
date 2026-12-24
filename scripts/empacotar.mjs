// Gera o ZIP da entrega: compila o backend e o frontend, copia só o que vai na entrega e confere o
// resultado. Uso: node scripts/empacotar.mjs [pasta-de-saida]   (padrão: ./entrega)
//                 node scripts/empacotar.mjs --conferir arquivo.zip
// Funciona igual no macOS e no Windows: usa o tar de cada sistema (bsdtar) para criar e listar o ZIP.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs'
import { basename, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const PASTAS_PROIBIDAS = ['node_modules', 'target', 'dist', 'e2e']
// A entrega leva só estes caminhos da raiz; o resto (CI, notas de agentes, testes e2e) fica de fora.
const INCLUIR = ['README.md', '.nvmrc', 'backend', 'frontend', 'docs/capturas']
const NOME_DO_ZIP = 'fintech-fiap-2026.zip'

/** Caminhos de um ZIP que não podem estar nele: node_modules, target, dist, e2e e arquivos .env. */
export function proibidos(caminhos) {
  return caminhos.filter((caminho) =>
    caminho.split(/[\\/]/).some((parte) => PASTAS_PROIBIDAS.includes(parte) || (parte.startsWith('.env') && parte !== '.env.example')),
  )
}

function rodar(comando, args, opcoes = {}) {
  const resultado = spawnSync(comando, args, { stdio: 'inherit', shell: process.platform === 'win32', ...opcoes })
  if (resultado.status !== 0) throw new Error(`Falhou (${resultado.status}): ${comando} ${args.join(' ')}`)
}

function listarZip(zip) {
  const resultado = spawnSync('tar', ['-tf', zip], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (resultado.status !== 0) throw new Error(`Não consegui listar ${zip}: ${resultado.stderr}`)
  return resultado.stdout.split(/\r?\n/).filter(Boolean)
}

export function conferir(zip) {
  const caminhos = listarZip(zip)
  const achados = proibidos(caminhos)
  if (achados.length > 0) throw new Error(`O ZIP tem caminhos proibidos:\n${achados.slice(0, 20).join('\n')}`)
  for (const obrigatorio of ['README.md', 'backend/pom.xml', 'frontend/package.json']) {
    if (!caminhos.some((c) => c.replace(/\\/g, '/').endsWith(`/${obrigatorio}`))) throw new Error(`Falta ${obrigatorio} no ZIP`)
  }
  return caminhos
}

function copiarSemProibidos(origem, destino) {
  cpSync(origem, destino, {
    recursive: true,
    filter: (caminho) => proibidos([relative(origem, caminho)].filter(Boolean)).length === 0,
  })
}

function empacotar(raiz, saida) {
  console.log('1/4 Compilando o backend')
  rodar(process.platform === 'win32' ? 'mvnw.cmd' : './mvnw', ['-B', '-q', '-DskipTests', 'package'], { cwd: join(raiz, 'backend') })
  console.log('2/4 Compilando o frontend')
  rodar('npm', ['ci'], { cwd: join(raiz, 'frontend') })
  rodar('npm', ['run', 'build'], { cwd: join(raiz, 'frontend') })

  console.log('3/4 Montando a pasta da entrega')
  mkdirSync(saida, { recursive: true })
  const preparo = join(saida, 'preparo')
  const pasta = join(preparo, 'fintech-fiap-2026')
  rmSync(preparo, { recursive: true, force: true })
  mkdirSync(pasta, { recursive: true })
  for (const item of INCLUIR) {
    const destino = join(pasta, ...item.split('/'))
    mkdirSync(join(destino, '..'), { recursive: true })
    copiarSemProibidos(join(raiz, ...item.split('/')), destino)
  }

  console.log('4/4 Criando e conferindo o ZIP')
  const zip = join(saida, NOME_DO_ZIP)
  rmSync(zip, { force: true })
  rodar('tar', ['-a', '-c', '-f', zip, '-C', preparo, 'fintech-fiap-2026'])
  rmSync(preparo, { recursive: true, force: true })
  try {
    const caminhos = conferir(zip)
    console.log(`ZIP conferido: ${caminhos.length} entradas, nenhuma proibida. ${zip}`)
  } catch (erro) {
    rmSync(zip, { force: true })
    throw erro
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv[2] === '--conferir') {
      conferir(resolve(process.argv[3]))
      console.log('ZIP conferido: nenhum caminho proibido.')
    } else {
      const raiz = resolve(fileURLToPath(import.meta.url), '..', '..')
      empacotar(raiz, resolve(process.argv[2] ?? join(raiz, 'entrega')))
    }
  } catch (erro) {
    console.error(erro.message)
    process.exit(1)
  }
}
