// La regla de capas de un patrón: combina componentes; ni dibuja controles ni decide su aspecto.

// Un patrón no dibuja controles: los pone el sistema.
const RAW = ['button', 'input', 'select', 'textarea', 'a', 'dialog']
// Tampoco disfraza de control una etiqueta cualquiera: <div role="button">.
const ROLES = 'button|link|checkbox|radio|switch|tab|menuitem|menuitemcheckbox|menuitemradio|option|combobox|listbox|textbox|searchbox|slider|spinbutton'
const CONTROL = new RegExp(`(?<![\\w-])role\\]?\\s*=[\\s\${"'\`]*(${ROLES})["'\`]`)
// Ni decide el aspecto de las superficies: fondos, bordes, radios y sombras son de los componentes.
const SURFACE = /(?<![\w-])(bg|border|rounded|shadow|ring|outline)-[a-z]/

/** Una frase por cada cosa del código de un patrón que le toca a un componente. */
export function layerProblems(code) {
  const problems = RAW.filter((tag) => new RegExp(`<${tag}[\\s>]`).test(code)).map((tag) => `dibuja un <${tag}> propio: usa el componente del sistema`)
  const control = CONTROL.exec(code)
  if (control) problems.push(`hace de control con role="${control[1]}": usa el componente del sistema`)
  const surface = SURFACE.exec(code)
  if (surface) problems.push(`usa la clase "${surface[0]}…": fondos, bordes, radios y sombras los ponen los componentes`)
  return problems
}
