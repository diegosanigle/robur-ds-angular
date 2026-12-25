import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { codeFiles, layerProblems } from './layer.mjs'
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

test('un role que depende de una condición también cuenta, pero no una comparación', () => {
  assert.equal(layerProblems('<div [attr.role]="x ? \'button\' : null">Hola</div>').length, 1)
  assert.deepEqual(layerProblems('<div [attr.role]="type === \'button\' ? \'status\' : \'alert\'">Hola</div>'), [])
})

test('un comentario puede nombrar un control, y una dirección no es un comentario', () => {
  assert.deepEqual(layerProblems('<!-- Antes era un <button>. --><p>Hola</p>'), [])
  assert.deepEqual(layerProblems('// Antes era un <button>.\n<p>Hola</p>'), [])
  assert.equal(layerProblems('https://robur.dev <button>Hola</button>').length, 1)
})

test('las mayúsculas y un role sin comillas no esconden un control', () => {
  assert.match(layerProblems('<BUTTON>Hola</BUTTON>')[0], /<button>/)
  assert.match(layerProblems('<button/>')[0], /<button>/)
  assert.match(layerProblems('<div role=button>Hola</div>')[0], /role="button"/)
})

test('un role dentro de una función o de un objeto, con sus llaves, también se ve', () => {
  assert.match(layerProblems('<div [attr.role]="{ a: { b: \'x\' }, c: \'button\' }[kind]">Hola</div>')[0], /role="button"/)
  assert.deepEqual(layerProblems('<div [attr.role]="\'button\' === type ? \'status\' : \'alert\'">Hola</div>'), [])
})

test('una etiqueta con tabindex y clic hace de botón; un componente del sistema, no', () => {
  assert.match(layerProblems('<div [attr.tabindex]="0" (click)="save()">Hola</div>')[0], /tabindex y clic/)
  assert.deepEqual(layerProblems('<div tabindex="-1">Hola</div>'), [])
  assert.deepEqual(layerProblems('<robur-button tabindex="0" (click)="save()">Hola</robur-button>'), [])
})

test('una cadena con /* o con // no esconde lo que viene detrás', () => {
  assert.equal(layerProblems("const accept = 'image/*'\n" + '<button>Hola</button>' + "\nconst other = 'video/*' /* fin */").length, 1)
  assert.equal(layerProblems("const label = 'uno // dos'; " + '<button>Hola</button>').length, 1)
})

test('se mira todo el código de la carpeta de un patrón, menos sus stories y sus tests', () => {
  const folder = mkdtempSync(join(tmpdir(), 'patron-'))
  mkdirSync(join(folder, 'partes'))
  for (const name of ['Nota.tsx', 'nota.ts', 'Nota.vue', 'nota.html', 'partes/Pie.ts', 'Nota.stories.tsx', 'nota.test.ts', 'Nota.pattern.json']) writeFileSync(join(folder, name), '')
  assert.deepEqual(codeFiles(folder).sort(), ['Nota.vue', 'nota.html', 'nota.ts', 'Nota.tsx', join('partes', 'Pie.ts')].sort())
  rmSync(folder, { recursive: true })
})
