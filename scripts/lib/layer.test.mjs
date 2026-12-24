import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { layerProblems } from './layer.mjs'
import { pieces } from './pieces.mjs'

test('un control dibujado a mano es un problema', () => {
  assert.equal(layerProblems('<button>Hola</button>').length, 1)
  assert.equal(layerProblems('<dialog open>').length, 1)
})

test('una etiqueta cualquiera que hace de control también lo es', () => {
  for (const code of ['<div role="button" tabindex="0">Hola</div>', `<span [attr.role]="'link'">Hola</span>`, "<div role='checkbox'></div>"]) {
    const [problem, ...rest] = layerProblems(code)
    assert.match(problem, /hace de control/)
    assert.deepEqual(rest, [])
  }
})

test('los roles que solo describen no son un problema', () => {
  assert.deepEqual(layerProblems('<div data-role="button">Hola</div>'), [])
  for (const role of ['status', 'alert', 'group', 'list']) assert.deepEqual(layerProblems(`<div role="${role}">Hola</div>`), [])
})

test('el aspecto de una superficie es un problema; colocar piezas, no', () => {
  assert.match(layerProblems('<div class="bg-surface">')[0], /bg-s/)
  assert.deepEqual(layerProblems('<div class="flex flex-col gap-4 text-center">'), [])
})

test('los patrones del sistema no dan ningún aviso', () => {
  const patterns = pieces('patterns')
  assert.ok(patterns.length >= 5)
  for (const { name, slug, file } of patterns) assert.deepEqual(layerProblems(readFileSync(file(`${slug}.component.ts`), 'utf8')), [], name)
})
