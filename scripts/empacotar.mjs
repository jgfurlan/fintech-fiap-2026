// Gera o ZIP da entrega: compila o backend e o frontend, copia só o que vai na entrega e confere o
// resultado. Uso: node scripts/empacotar.mjs [pasta-de-saida]   (padrão: ./entrega)
//                 node scripts/empacotar.mjs --conferir arquivo.zip
// Funciona igual no macOS e no Windows: usa o tar de cada sistema (bsdtar) para criar e listar o ZIP.
import { spawnSync } from 'node:child_process'
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const PASTAS_PROIBIDAS = ['node_modules', 'target', 'dist', 'e2e']
// A entrega leva só estes caminhos da raiz; o resto (CI, notas de agentes, testes e2e) fica de fora.
const INCLUIR = ['README.md', '.nvmrc', 'backend', 'frontend', 'docs/capturas']
const NOME_DO_ZIP = 'fintech-fiap-2026.zip'

/** Caminhos que não podem estar no ZIP: node_modules, target, dist, e2e e arquivos .env (o .env.example pode). */
export function proibidos(caminhos) {
  return caminhos.filter((caminho) =>
    // Em disco do Windows e do macOS o nome vale sem distinguir caixa: .ENV e NODE_MODULES são os mesmos.
    caminho
      .toLowerCase()
      .split(/[\\/]/)
      .some((parte) => PASTAS_PROIBIDAS.includes(parte) || (parte.startsWith('.env') && parte !== '.env.example')),
  )
}

// shell só para os wrappers .cmd do Windows (mvnw.cmd, npm): o tar recebe caminhos com espaços e roda sem shell.
function rodar(comando, args, { shell = false, ...opcoes } = {}) {
  const resultado = spawnSync(comando, args, { stdio: 'inherit', shell, ...opcoes })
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

/** Só arquivos versionados: o que o Git ignora (.npmrc local, logs) ou ainda não conhece não entra. */
function fontesDaEntrega(raiz) {
  const resultado = spawnSync('git', ['ls-files', '-z', '--', ...INCLUIR], { cwd: raiz, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (resultado.status !== 0) throw new Error(`git ls-files falhou: ${resultado.stderr}`)
  const arquivos = resultado.stdout.split('\0').filter(Boolean)
  const achados = proibidos(arquivos)
  if (achados.length > 0) throw new Error(`Há caminhos proibidos entre os arquivos versionados:\n${achados.slice(0, 20).join('\n')}`)
  for (const arquivo of arquivos) recusarLinks(raiz, arquivo)
  return arquivos
}

/** copyFileSync segue links: um link no arquivo ou numa pasta-pai poria conteúdo não versionado sob um nome permitido. */
function recusarLinks(raiz, arquivo) {
  const partes = arquivo.split('/')
  for (let i = 1; i <= partes.length; i++) {
    const caminho = join(raiz, ...partes.slice(0, i))
    if (lstatSync(caminho).isSymbolicLink()) throw new Error(`Link simbólico na entrega: ${partes.slice(0, i).join('/')}`)
  }
}

/**
 * Monta tudo numa pasta exclusiva dentro da própria saída (mesmo volume, então o rename é atômico),
 * confere o ZIP e só então o põe no nome final. Se algo falhar, a saída fica como estava.
 */
export function gerarZip(raiz, saida) {
  const arquivos = fontesDaEntrega(raiz)
  mkdirSync(saida, { recursive: true })
  const area = mkdtempSync(join(saida, '.empacotar-'))
  try {
    const pasta = join(area, 'fintech-fiap-2026')
    for (const arquivo of arquivos) {
      const destino = join(pasta, ...arquivo.split('/'))
      mkdirSync(dirname(destino), { recursive: true })
      copyFileSync(join(raiz, ...arquivo.split('/')), destino)
    }
    const zip = join(area, NOME_DO_ZIP)
    rodar('tar', ['-a', '-c', '-f', zip, '-C', area, 'fintech-fiap-2026'])
    const caminhos = conferir(zip)
    const final = join(saida, NOME_DO_ZIP)
    renameSync(zip, final)
    return { final, entradas: caminhos.length }
  } finally {
    rmSync(area, { recursive: true, force: true })
  }
}

function empacotar(raiz, saida) {
  const windows = process.platform === 'win32'
  console.log('1/3 Compilando o backend')
  rodar(windows ? 'mvnw.cmd' : './mvnw', ['-B', '-q', '-DskipTests', 'package'], { cwd: join(raiz, 'backend'), shell: windows })
  console.log('2/3 Compilando o frontend')
  rodar('npm', ['ci'], { cwd: join(raiz, 'frontend'), shell: windows })
  rodar('npm', ['run', 'build'], { cwd: join(raiz, 'frontend'), shell: windows })
  console.log('3/3 Criando e conferindo o ZIP')
  const { final, entradas } = gerarZip(raiz, saida)
  console.log(`ZIP conferido: ${entradas} entradas, nenhuma proibida. ${final}`)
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
