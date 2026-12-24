// Intenção: o ZIP da entrega não pode ter node_modules, target, dist, e2e nem .env (pedido da Fase 7).
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { proibidos } from './empacotar.mjs'

test('proibidos aponta cada caminho vetado e deixa passar o resto', () => {
  const caminhos = [
    'fintech/README.md',
    'fintech/backend/.env.example',
    'fintech/backend/src/main/java/App.java',
    'fintech/frontend/node_modules/react/index.js',
    'fintech/backend/target/app.jar',
    'fintech/frontend/dist/index.html',
    'fintech/e2e/tests/login.spec.ts',
    'fintech/backend/.env',
    'fintech\\frontend\\node_modules\\x.js',
  ]
  assert.deepEqual(proibidos(caminhos), [
    'fintech/frontend/node_modules/react/index.js',
    'fintech/backend/target/app.jar',
    'fintech/frontend/dist/index.html',
    'fintech/e2e/tests/login.spec.ts',
    'fintech/backend/.env',
    'fintech\\frontend\\node_modules\\x.js',
  ])
})

test('--conferir sai com erro num ZIP que tem .env e passa num limpo', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'empacotar-'))
  try {
    const raiz = join(pasta, 'p')
    for (const f of ['README.md', 'backend/pom.xml', 'frontend/package.json']) {
      mkdirSync(join(raiz, 'fintech', f, '..'), { recursive: true })
      writeFileSync(join(raiz, 'fintech', f), 'x')
    }
    const limpo = join(pasta, 'limpo.zip')
    assert.equal(spawnSync('tar', ['-a', '-c', '-f', limpo, '-C', raiz, 'fintech']).status, 0)
    const script = fileURLToPath(new URL('./empacotar.mjs', import.meta.url))
    assert.equal(spawnSync('node', [script, '--conferir', limpo]).status, 0)

    writeFileSync(join(raiz, 'fintech', 'backend', '.env'), 'ORACLE_PASSWORD=x')
    const sujo = join(pasta, 'sujo.zip')
    assert.equal(spawnSync('tar', ['-a', '-c', '-f', sujo, '-C', raiz, 'fintech']).status, 0)
    const falha = spawnSync('node', [script, '--conferir', sujo], { encoding: 'utf8' })
    assert.notEqual(falha.status, 0)
    assert.match(falha.stderr, /backend\/\.env/)
  } finally {
    rmSync(pasta, { recursive: true, force: true })
  }
})
