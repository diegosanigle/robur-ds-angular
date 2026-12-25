// Cómo se empieza un campo con un valor. Va en la página de los tres que tienen uno.
const FIELDS = {
  Input: { value: "'3'", variable: 'series', prop: 'value', props: 'label="Series" numeric', done: 'lo escrito' },
  Select: { value: "'tiron'", variable: 'dayType', prop: 'value', props: 'label="Tipo de día" [options]="options"', done: 'lo elegido' },
  Checkbox: { value: 'true', variable: 'done', prop: 'checked', props: 'label="Press de hombro"', done: 'lo marcado' },
}
const OPTIONS = `  readonly options = [
    { value: 'empuje', label: 'Empuje' },
    { value: 'tiron', label: 'Tirón' },
  ]
`

/** La sección «Valor inicial» de un campo, con su ejemplo. Vacía para el resto. */
export function initialValue(name) {
  const field = FIELDS[name]
  if (!field) return ''
  const { prop } = field
  return `
## Valor inicial

El campo enseña siempre el valor que le das. Para que empiece con uno, ponlo en la señal de \`[(${prop})]\`:

\`\`\`ts
import { Component, signal } from '@angular/core'
import { ${name}Component } from '@robur-ds/angular'

@Component({
  selector: 'app-ejemplo',
  imports: [${name}Component],
  template: \`<robur-${name.toLowerCase()} [(${prop})]="${field.variable}" ${field.props} />\`,
})
export class Ejemplo {
  readonly ${field.variable} = signal(${field.value})
${name === 'Select' ? OPTIONS : ''}}
\`\`\`

No pases un valor que nunca cambia para guardar ${field.done} en otra variable: si escuchas \`(${prop}Change)\` y
\`[${prop}]\` sigue igual, el campo vuelve a él.
`
}
