import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initialValue } from './initial-value.mjs'

test('los campos explican cómo empezar con un valor; el resto no lleva esa sección', () => {
  for (const [name, code] of Object.entries({ Input: "signal('3')", Select: "signal('tiron')", Checkbox: '[(checked)]="done"' })) {
    assert.match(initialValue(name), /^\n## Valor inicial\n/)
    assert.ok(initialValue(name).includes(code), name)
  }
  assert.equal(initialValue('Button'), '')
  assert.equal(initialValue('ExerciseRow'), '')
})
