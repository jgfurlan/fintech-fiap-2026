// Intenção: o ZIP da entrega não pode ter node_modules, target, dist, e2e nem .env, e falhar sem
// publicar nada se achar algum deles (pedido da Fase 7 do Grand Finale).
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, symlinkSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { gerarZip, proibidos } from './empacotar.mjs'

const SCRIPT = fileURLToPath(new URL('./empacotar.mjs', import.meta.url))
const BASE = ['README.md', '.nvmrc', 'backend/pom.xml', 'backend/.env.example', 'frontend/package.json', 'docs/capturas/login.png']

/** Um repositório Git pequeno com os arquivos dados versionados, num caminho com espaço (como no Windows). */
function repositorio(versionados, soNoDisco = []) {
  const pasta = mkdtempSync(join(tmpdir(), 'empacotar teste-'))
  const raiz = join(pasta, 'repo com espaco')
  for (const arquivo of [...versionados, ...soNoDisco]) {
    mkdirSync(dirname(join(raiz, arquivo)), { recursive: true })
    writeFileSync(join(raiz, arquivo), `conteudo de ${arquivo}`)
  }
  spawnSync('git', ['init', '-q'], { cwd: raiz })
  spawnSync('git', ['add', '--', ...versionados], { cwd: raiz })
  return { pasta, raiz, saida: join(pasta, 'saida com espaco') }
}

const listar = (zip) => spawnSync('tar', ['-tf', zip], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean)

test('proibidos aponta cada caminho vetado, em qualquer caixa, e deixa passar o resto', () => {
  const caminhos = [
    'fintech/README.md',
    'fintech/backend/.env.example',
    'fintech/backend/src/main/java/App.java',
    'fintech/frontend/node_modules/react/index.js',
    'fintech/backend/target/app.jar',
    'fintech/frontend/dist/index.html',
    'fintech/e2e/tests/login.spec.ts',
    'fintech/backend/.env',
    'fintech/backend/.ENV',
    'fintech/frontend/NODE_MODULES/x.js',
    'fintech\\frontend\\node_modules\\x.js',
  ]
  assert.deepEqual(proibidos(caminhos), caminhos.slice(3))
})

test('gerarZip leva só arquivos versionados, mantém o .env.example e funciona com espaços no caminho', () => {
  const { pasta, raiz, saida } = repositorio(BASE, ['frontend/.npmrc', 'backend/app.log'])
  try {
    const { final } = gerarZip(raiz, saida)
    assert.deepEqual(
      listar(final).filter((c) => !c.endsWith('/')).sort(),
      BASE.map((c) => `fintech-fiap-2026/${c}`).sort(),
    )
    assert.deepEqual(readdirSync(saida), ['fintech-fiap-2026.zip'])
  } finally {
    rmSync(pasta, { recursive: true, force: true })
  }
})

test('gerarZip recusa arquivo versionado proibido, não publica ZIP e preserva o anterior', () => {
  for (const proibido of ['backend/.env', 'frontend/.ENV', 'frontend/node_modules/x.js']) {
    const { pasta, raiz, saida } = repositorio([...BASE, proibido])
    try {
      mkdirSync(saida)
      const anterior = join(saida, 'fintech-fiap-2026.zip')
      writeFileSync(anterior, 'zip anterior')
      assert.throws(() => gerarZip(raiz, saida), /proibidos/)
      assert.equal(readFileSync(anterior, 'utf8'), 'zip anterior')
      assert.deepEqual(readdirSync(saida), ['fintech-fiap-2026.zip'])
    } finally {
      rmSync(pasta, { recursive: true, force: true })
    }
  }
})

test('gerarZip recusa link simbólico no arquivo ou na pasta-pai e não leva o conteúdo apontado', () => {
  const { pasta, raiz, saida } = repositorio([...BASE, 'frontend/pacote/a.txt'])
  try {
    const fora = join(pasta, 'fora')
    mkdirSync(fora)
    writeFileSync(join(fora, 'a.txt'), 'segredo local')

    // Pasta-pai trocada por link depois de versionada.
    rmSync(join(raiz, 'frontend', 'pacote'), { recursive: true })
    symlinkSync(fora, join(raiz, 'frontend', 'pacote'))
    assert.throws(() => gerarZip(raiz, saida), /Link simbólico/)
    assert.equal(existsSync(saida) ? readdirSync(saida).length : 0, 0)

    // O próprio arquivo versionado trocado por link.
    rmSync(join(raiz, 'frontend', 'pacote'))
    mkdirSync(join(raiz, 'frontend', 'pacote'))
    symlinkSync(join(fora, 'a.txt'), join(raiz, 'frontend', 'pacote', 'a.txt'))
    assert.throws(() => gerarZip(raiz, saida), /Link simbólico/)
    assert.equal(existsSync(saida) ? readdirSync(saida).length : 0, 0)
  } finally {
    rmSync(pasta, { recursive: true, force: true })
  }
})

test('gerarZip que falha na conferência do ZIP não deixa sobras e preserva o ZIP e os arquivos de terceiros', () => {
  const { pasta, raiz, saida } = repositorio(BASE.filter((c) => c !== 'README.md'))
  try {
    mkdirSync(saida)
    writeFileSync(join(saida, 'fintech-fiap-2026.zip'), 'zip anterior')
    writeFileSync(join(saida, 'fintech-fiap-2026.zip.novo'), 'arquivo de outra pessoa')
    assert.throws(() => gerarZip(raiz, saida), /Falta README\.md/)
    assert.deepEqual(readdirSync(saida).sort(), ['fintech-fiap-2026.zip', 'fintech-fiap-2026.zip.novo'])
    assert.equal(readFileSync(join(saida, 'fintech-fiap-2026.zip'), 'utf8'), 'zip anterior')
    assert.equal(readFileSync(join(saida, 'fintech-fiap-2026.zip.novo'), 'utf8'), 'arquivo de outra pessoa')
  } finally {
    rmSync(pasta, { recursive: true, force: true })
  }
})

test('--conferir sai com erro num ZIP que tem .env e passa num limpo', () => {
  const { pasta, raiz, saida } = repositorio(BASE)
  try {
    const { final } = gerarZip(raiz, saida)
    assert.equal(spawnSync('node', [SCRIPT, '--conferir', final]).status, 0)

    const sujo = join(pasta, 'sujo')
    mkdirSync(join(sujo, 'fintech', 'backend'), { recursive: true })
    for (const f of ['README.md', 'backend/pom.xml', 'backend/.env']) writeFileSync(join(sujo, 'fintech', f), 'x')
    mkdirSync(join(sujo, 'fintech', 'frontend'))
    writeFileSync(join(sujo, 'fintech', 'frontend', 'package.json'), 'x')
    const zipSujo = join(pasta, 'sujo.zip')
    assert.equal(spawnSync('tar', ['-a', '-c', '-f', zipSujo, '-C', sujo, 'fintech']).status, 0)
    const falha = spawnSync('node', [SCRIPT, '--conferir', zipSujo], { encoding: 'utf8' })
    assert.notEqual(falha.status, 0)
    assert.match(falha.stderr, /backend\/\.env/)
    assert.equal(existsSync(zipSujo), true)
  } finally {
    rmSync(pasta, { recursive: true, force: true })
  }
})
