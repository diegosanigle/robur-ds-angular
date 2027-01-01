// Revisa un trozo de interfaz (una plantilla o un componente de Angular) contra el sistema. No ejecuta el código: lo lee.
// Lo usan el MCP (validate_code), la comprobación de uso (check-usage) y los evals.
// `data` es el contenido de mcp/data.json.
import { numberFormatIssues } from './numbers.mjs'
import { colorHint, pixels, stepHint } from './suggest.mjs'

const RAW = { button: 'Button', input: 'Input o Checkbox', select: 'Select o Chip', textarea: 'Input', dialog: 'Sheet' }
const DESIGN = /^(bg|text|border|rounded|shadow|ring|outline|fill|stroke|duration|ease)-(.+)$/
// Clases que empiezan igual que las de diseño pero son de disposición o de forma, no de aspecto.
const NEUTRAL = {
  text: /^(left|center|right|justify|wrap|nowrap|balance|pretty|ellipsis|clip)$/,
  bg: /^(transparent|current|inherit|none)$/,
  border: /^(\d+|[trblxyse](-\d+)?|dashed|dotted|solid|none|collapse|separate|transparent|current)$/,
  rounded: /^$/,
  shadow: /^none$/,
  ring: /^(\d+|inset|offset-\d+)$/,
  outline: /^(\d+|none|hidden|dashed|dotted|offset-\d+)$/,
  fill: /^(none|current)$/,
  stroke: /^(none|current|\d+)$/,
  duration: /^initial$/,
  ease: /^initial$/,
}
// Atributos que Angular admite en cualquier etiqueta y que no son props de la pieza.
const STRUCTURAL = /^(#|\*|\[(attr|class|style)\.|\[(class|ngClass|style|ngStyle)\]$)/
// Atributos que se quedan en la etiqueta de la pieza y no necesitan llegar al elemento nativo.
const HOST = /^(class|id|role|aria-[\w-]+|data-[\w-]+)$/
const capitalize = (text) => text[0].toUpperCase() + text.slice(1)
// De qué uso es un color a mano, por lo que lleva justo delante: text-[#…], bg-[#…], color: '#…'.
const GROUPS = [
  [/bg-\[$/, 'bg'],
  [/background(?:Color|-color)?\s*:\s*['"]?$/, 'bg'],
  [/border(?:-[trblxyse])?-\[$/, 'border'],
  [/border(?:Color|-color)?\s*:\s*['"]?[^'",;]*$/, 'border'],
  [/(?<![\w-])text-\[$/, 'text'],
  [/(?<![\w-])color\s*:\s*['"]?$/, 'text'],
]
const groupAt = (code, index) => GROUPS.find(([re]) => re.test(code.slice(Math.max(0, index - 40), index)))?.[1]

// Clases de medida: su valor entre corchetes tiene un paso equivalente en la escala.
const SPACING = /^-?(p[trblxyse]?|m[trblxyse]?|gap(-[xy])?|space-[xy]|w|h|size|min-w|max-w|min-h|max-h|inset(-[xy])?|top|right|bottom|left|translate-[xy])$/
function scaleHint(cls, data) {
  const m = /^(.+)-\[([^\]]+)\]$/.exec(cls.split(':').pop())
  const px = m && pixels(m[2])
  if (px === undefined || !data.scale) return ''
  const [, prefix] = m
  if (SPACING.test(prefix)) {
    const unit = data.scale.spacing
    const half = Math.round((px / unit) * 2) / 2
    const steps = [Math.floor(half), Math.ceil(half), half].map((n) => ({ name: `${prefix}-${n}`, px: n * unit }))
    return stepHint(Math.abs(px), steps.map((s) => ({ ...s, px: Math.abs(s.px) })))
  }
  if (/^rounded(-[trblse]{1,2})?$/.test(prefix)) {
    const side = prefix.slice(7)
    return stepHint(px, Object.entries(data.scale.radii).map(([name, value]) => ({ name: name.replace('rounded', `rounded${side}`), px: value })))
  }
  if (prefix === 'text') return stepHint(px, data.textStyles.map((t) => ({ name: t.class, px: parseFloat(t.size) })))
  return ''
}

// Una etiqueta cualquiera también puede hacer de control: <div role="button">, o con tabindex y clic. Qué pieza usar en su lugar.
const ROLE = { button: 'Button', checkbox: 'Checkbox', switch: 'Checkbox', tab: 'Tabs', radio: 'Chip', textbox: 'Input', searchbox: 'Input', spinbutton: 'Input', combobox: 'Select', listbox: 'Select', option: 'Select', dialog: 'Sheet' }
const ROLE_NAMES = Object.keys(ROLE).join('|')
// El valor de role: entre comillas, en una expresión o suelto. Dentro de una expresión, una comparación (=== 'button') no cuenta.
const ROLE_VALUE = /(?<![\w-])role\]?\s*=\s*("[^"]*"|'[^']*'|\$?\{(?:[^{}]|\{[^{}]*\})*\}|[\w-]+)/i
const PLAIN = new RegExp(`^["']?(${ROLE_NAMES})["']?$`, 'i')
const QUOTED = new RegExp(`(?<![=!]=\\s*)(["'\`])(${ROLE_NAMES})\\1(?!\\s*[=!]=)`)
const CLICK = /(?<![\w-])(?:onclick|@click|\(click\)|v-on:click)[\w.]*\s*=/i
/** De qué hace una etiqueta que no es un control, o nada. */
function disguise(attributes) {
  const value = ROLE_VALUE.exec(attributes)?.[1] ?? ''
  const role = (PLAIN.exec(value)?.[1] ?? QUOTED.exec(value)?.[2])?.toLowerCase()
  if (role) return `con role="${role}" hace de control: usa ${ROLE[role]}.`
  if (/(?<![\w-])tabindex\]?\s*=/i.test(attributes) && CLICK.test(attributes)) return 'con tabindex y clic hace de botón: usa Button o ListRow.'
}

/** Qué usar en lugar de algo obsoleto y cuándo desaparece. */
const obsolete = (d) => `${d.replacement ? ` Usa ${d.replacement} en su lugar.` : ''} Desaparece en la ${d.removeIn}.`
const BLAME = /\b(objetivos?|metas?|fallaste|fallado|fracas\w+|no has (entrenado|cumplido|hecho)|deberías|te falta[n]?)\b|¡/i
const eventOf = (prop) => prop.name[2].toLowerCase() + prop.name.slice(3)

export function validate(code, data, { level = 'screen' } = {}) {
  const issues = []
  const add = (rule, severity, message, index) =>
    issues.push({ rule, severity, message, line: index === undefined ? undefined : code.slice(0, index).split('\n').length })
  const pieces = { ...data.components, ...data.patterns }
  // En una plantilla de Angular una pieza se escribe con su etiqueta: Button es <robur-button>.
  const byTag = Object.fromEntries(Object.values(pieces).map((piece) => [piece.tag, piece]))
  const tagOf = (name) => pieces[name].tag

  // 1. Valores a mano.
  // El mensaje propone el token más cercano; si no hay ninguno parecido, pide proponerlo.
  for (const m of code.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    add('no-hex', 'error', `Color a mano ${m[0]}: usa una clase de token (get_tokens).${colorHint(m[0], data.tokens, groupAt(code, m.index))}`, m.index)
  }
  for (const m of code.matchAll(/(?<![\w-])[a-z][\w:-]*-\[[^\]]+\]/g)) {
    add('no-arbitrary', 'error', `Valor arbitrario "${m[0]}": usa una clase de la escala o propón un token.${scaleHint(m[0], data)}`, m.index)
  }
  if (level !== 'component') {
    for (const m of code.matchAll(/(?<![\w-])(?:style=["']|\[style[.\]]|\[ngStyle\])/g)) add('no-inline-style', 'error', 'Estilo en línea: usa clases de tokens.', m.index)
  }

  // 2. Clases de diseño que no existen en el sistema.
  const checkClass = (word, index) => {
    const cls = word.split(':').pop().split('/')[0]
    const match = DESIGN.exec(cls)
    if (!match || !/^[a-z0-9-]+$/.test(cls)) return
    const [, prefix, rest] = match
    const side = prefix === 'rounded' ? rest.replace(/^[trblse]{1,2}-/, '') : rest
    if (data.classes.includes(`${prefix}-${side}`) || data.classes.includes(cls) || NEUTRAL[prefix].test(rest)) return
    add('unknown-class', 'error', `La clase "${cls}" no existe en el sistema. Consulta get_tokens.`, index)
  }
  for (const literal of code.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)) {
    for (const word of literal[2].split(/\s+/)) checkClass(word, literal.index)
  }
  // [class.bg-action]="condición": la clase va en el nombre del atributo.
  for (const m of code.matchAll(/\[class\.([\w:/-]+)\]/g)) checkClass(m[1], m.index)

  // 3. Cifras con formato español. También en los componentes: un gráfico enseña cifras.
  for (const { message, index } of numberFormatIssues(code)) add('number-format', 'error', message, index)
  if (level === 'component') return issues

  // De un componente .ts, lo que sigue solo mira la plantilla: en la clase, `input<Tipo>()` parece una etiqueta.
  const templates = [...code.matchAll(/\btemplate:\s*`((?:[^`\\]|\\.)*)`/g)]
  const parts = templates.length ? templates.map((m) => ({ text: m[1], offset: m.index + m[0].indexOf('`') + 1 })) : [{ text: code, offset: 0 }]
  // Las etiquetas de los componentes que el propio fichero declara no son piezas inventadas.
  const local = new Set([...code.matchAll(/selector:\s*['"]([\w-]+)['"]/g)].map((m) => m[1]))
  const all = parts.map((part) => part.text).join('\n')

  for (const { text: template, offset } of parts) {
    const at = (index) => index + offset

    // 4. Controles dibujados a mano.
    for (const m of template.matchAll(/<(button|input|select|textarea|dialog)[\s>/]/g)) {
      add('no-raw-control', 'error', `<${m[1]}> dibujado a mano: usa ${RAW[m[1]]} (<${tagOf(RAW[m[1]].split(' ')[0])}>).`, at(m.index))
    }
    for (const m of template.matchAll(/<([a-z][\w-]*)((?:[^>"'`{]|"[^"]*"|'[^']*'|`[^`]*`|\{(?:[^{}]|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*\})*)>/g)) {
      const fake = !RAW[m[1]] && !m[1].includes('-') && disguise(m[2])
      if (fake) add('no-raw-control', 'error', `<${m[1]}> ${fake}`, at(m.index))
    }

    // 5. Piezas, props y salidas que no existen.
    for (const m of template.matchAll(/<([a-z][a-z0-9]*(?:-[a-z0-9]+)+)((?:\s+[\w.:\-#*@()[\]]+(?:=(?:"[^"]*"|'[^']*'))?)*)\s*\/?>/g)) {
      const piece = byTag[m[1]]
      if (!piece) {
        if (!local.has(m[1]) && !m[1].startsWith('ng-')) add('unknown-component', 'error', `<${m[1]}> no existe en el sistema. Mira get_catalog; si falta, proponlo.`, at(m.index))
        continue
      }
      const name = piece.name
      if (piece.deprecated) add('deprecated-component', 'warning', `${name} está obsoleto.${obsolete(piece.deprecated)}`, at(m.index))
      const given = new Set()
      for (const attr of m[2].matchAll(/\s([\w.:\-#*@()[\]]+)(?:=(?:"([^"]*)"|'([^']*)'))?/g)) {
        const raw = attr[1]
        const text = attr[2] ?? attr[3]
        if (STRUCTURAL.test(raw)) continue // referencias, directivas estructurales y enlaces de clase, estilo o atributo
        const twoWay = /^\[\((.+)\)\]$/.exec(raw)
        const event = !twoWay && /^\((.+)\)$/.exec(raw)
        const bound = !twoWay && /^\[(.+)\]$/.exec(raw)
        const bare = (twoWay ?? event ?? bound)?.[1] ?? raw
        // Una salida `change` es, en el contrato, la prop función `onChange`.
        const propName = event ? `on${capitalize(bare)}` : bare
        given.add(propName)
        const prop = piece.props.find((p) => p.name === propName)
        // Un valor enlazado solo se puede comprobar si es un texto literal: [variant]="'danger'".
        const value = bound ? /^'([^']*)'$/.exec(text ?? '')?.[1] : event || twoWay ? undefined : text
        if (prop?.required && prop.type === 'string' && value?.trim() === '') add('empty-name', 'error', `${name}: "${bare}" está vacío y la pieza se queda sin nombre.`, at(m.index))
        if (!prop) {
          if (piece.extends) {
            // Angular no pasa los atributos de la etiqueta al elemento nativo: solo llegan los que la pieza declara.
            const native = (piece.nativeAttributes ?? []).map((n) => n.replace(/[[\]()]/g, ''))
            if (event || native.includes(bare) || HOST.test(bare)) continue
            add('unknown-prop', 'error', `${name} no admite "${bare}": no llegaría al <${piece.extends}> de dentro. Props: ${piece.props.filter((p) => p.type !== 'function' && p.name !== 'children').map((p) => p.name).join(', ')}. Atributos nativos: ${native.join(', ')}.`, at(m.index))
            continue
          }
          if (event) add('unknown-prop', 'error', `${name} no tiene la salida "${bare}". Salidas: ${piece.props.filter((p) => p.type === 'function').map(eventOf).join(', ') || 'ninguna'}.`, at(m.index))
          else add('unknown-prop', 'error', `${name} no tiene la prop "${bare}". Props: ${piece.props.filter((p) => p.type !== 'function' && p.name !== 'children').map((p) => p.name).join(', ')}.`, at(m.index))
        } else if (prop.type === 'enum' && value !== undefined && !prop.values.includes(value)) {
          add('invalid-value', 'error', `${name}: ${bare}="${value}" no existe. Valores: ${prop.values.join(', ')}.`, at(m.index))
        }
        if (prop?.deprecated) add('deprecated-prop', 'warning', `${name}: la prop "${prop.name}" está obsoleta.${obsolete(prop.deprecated)}`, at(m.index))
        if (prop && value !== undefined && prop.deprecatedValues?.[value]) add('deprecated-value', 'warning', `${name}: ${bare}="${value}" está obsoleto.${obsolete(prop.deprecatedValues[value])}`, at(m.index))
      }
      for (const prop of piece.props.filter((p) => p.required && p.name !== 'children')) {
        if (given.has(prop.name)) continue
        const label = prop.type === 'function' ? `la salida obligatoria "${eventOf(prop)}"` : `la prop obligatoria "${prop.name}"`
        add('missing-prop', 'error', `A ${name} le falta ${label}.`, at(m.index))
      }
    }

    // Un botón sin texto. Se mira aparte porque el texto va entre las etiquetas, no en una entrada.
    for (const m of template.matchAll(/<([a-z][a-z0-9]*(?:-[a-z0-9]+)+)((?:\s+[\w.:\-#*@()[\]]+(?:=(?:"[^"]*"|'[^']*'))?)*)\s*(?:\/>|>\s*<\/\1>)/g)) {
      const piece = byTag[m[1]]
      const needsText = piece?.extends === 'button' && piece.props.some((p) => p.name === 'children' && p.required)
      if (needsText && !/\[(textContent|innerText|innerHTML)\]=/.test(m[2])) add('empty-name', 'error', `${piece.name} no tiene texto: la pieza se queda sin nombre.`, at(m.index))
    }

    // 7. Textos: Robur registra, no juzga.
    for (const m of template.matchAll(/>([^<>{}]+)</g)) {
      const found = BLAME.exec(m[1])
      if (found) add('neutral-copy', 'warning', `Texto "${m[1].trim()}": "${found[0]}" suena a meta, a fallo o a exclamación. Robur registra, no juzga.`, at(m.index))
    }
    for (const m of template.matchAll(/(?<![[\w-])(?:title|description|label|hint|error|actionLabel|submitLabel)="([^"]+)"/g)) {
      const found = BLAME.exec(m[1])
      if (found) add('neutral-copy', 'warning', `Texto "${m[1]}": "${found[0]}" suena a meta, a fallo o a exclamación. Robur registra, no juzga.`, at(m.index))
    }
  }

  // 6. Reglas de composición que se pueden contar.
  const tags = (name) => [...all.matchAll(new RegExp(`<${tagOf(name)}(?![\\w-])([^>]*)>`, 'g'))].map((m) => m[1])
  const primaries = tags('Button').filter((a) => !/variant\]?=/.test(a) || /variant\]?=["']'?primary/.test(a)).length
  if (primaries > 1) add('one-primary', 'warning', `Hay ${primaries} botones primary. La regla es uno por pantalla.`)
  const inverse = [...tags('Card'), ...tags('StatCard')].filter((a) => /variant\]?=["']'?inverse/.test(a)).length
  if (inverse > 1) add('one-inverse', 'warning', `Hay ${inverse} tarjetas inverse. La regla es como mucho una por pantalla.`)

  return issues
}

export const format = (issues) =>
  issues.length
    ? issues.map((i) => `${i.severity === 'error' ? '✗' : '!'} [${i.rule}]${i.line ? ` línea ${i.line}:` : ''} ${i.message}`).join('\n')
    : '✓ Sin problemas: el código usa solo piezas y clases del sistema.'
