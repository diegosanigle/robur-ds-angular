// url=https://www.figma.com/design/lTMwgNScwy7MEq8CaafRGC?node-id=46-231
// source=src/components/icon/icon.component.ts
// component=IconComponent
// Generado por scripts/build-code-connect.mjs desde el contrato y figma/library.json. No se edita a mano.
import figma from 'figma'

const instance = figma.selectedInstance
const name = instance.getEnum('name', { 'home': 'home', 'dumbbell': 'dumbbell', 'list-checks': 'list-checks', 'line-chart': 'line-chart', 'settings': 'settings', 'check': 'check', 'chevron-right': 'chevron-right', 'chevron-down': 'chevron-down', 'plus': 'plus' })
const size = instance.getEnum('size', { 'sm': 'sm', 'md': 'md', 'lg': 'lg' })

export default {
  example: figma.code`<robur-icon${' name="' + name + '"' + (size !== 'md' ? ' size="' + size + '"' : '')} />`,
  imports: ['import { IconComponent } from "@robur-ds/angular"'],
  id: 'Icon',
  metadata: { nestable: true },
}
