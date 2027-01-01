// Las cinco herramientas del MCP de Robur DS, sin transporte.
// Las usan mcp/server.mjs (stdio, para npx) y api/mcp.mjs (HTTP, para la URL).
import { readFileSync } from 'node:fs'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { format, validate } from '../scripts/lib/validate.mjs'

const data = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'))
/** La versión del paquete: el MCP dice de qué versión son los contratos que sirve. */
export const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version
const text = (value) => ({ content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] })
const pieces = { ...data.patterns, ...data.components }
const names = Object.keys(pieces).join(', ')

/** Una línea del catálogo, con la etiqueta de la pieza; lo obsoleto lleva su sustituto. */
export const catalogLine = (p) =>
  `- ${p.name}${p.tag ? ` (<${p.tag}>)` : ''}: ${p.description}${p.deprecated ? (p.deprecated.replacement ? ` (obsoleto: usa ${p.deprecated.replacement})` : ' (obsoleto)') : ''}`

/** El contrato de una pieza; si está obsoleta, el aviso va lo primero. */
export const componentAnswer = (p) =>
  p.deprecated
    ? { aviso: `Obsoleto.${p.deprecated.replacement ? ` Usa ${p.deprecated.replacement} en su lugar.` : ''} Desaparece en la ${p.deprecated.removeIn}. ${p.deprecated.reason}`, ...p }
    : p

export function createServer() {
  const server = new McpServer(
    { name: 'robur-ds', version: VERSION },
    {
      instructions:
        'Design System de Robur, en Angular. Para construir interfaz: 1) get_catalog para ver qué existe; 2) get_component de cada pieza que vayas a usar, y respeta su avoidWhen y sus rules; 3) get_tokens si necesitas una clase; 4) validate_code antes de dar el trabajo por terminado, y corrige hasta que no haya errores. Si algo no está en el catálogo, no existe: proponlo, no lo inventes. No uses nada marcado como obsoleto: usa su sustituto.',
    },
  )

  server.registerTool(
    'get_catalog',
    {
      title: 'Catálogo del sistema',
      description: 'Todo lo que existe en Robur DS: patrones, componentes, las reglas que valen siempre y las normas de los textos. Llama a esta herramienta la primera, antes de escribir cualquier interfaz.',
    },
    async () =>
      text(
        [
          '# Robur DS',
          'Si algo no está aquí, no existe: no lo inventes, proponlo.',
          '## Patrones (míralos primero)',
          ...Object.values(data.patterns).map(catalogLine),
          '## Componentes',
          ...Object.values(data.components).map(catalogLine),
          '## Reglas que valen siempre',
          ...data.rules.map((r) => `- ${r}`),
          '## Textos de la interfaz',
          ...data.writing.map((r) => `- ${r}`),
        ].join('\n'),
      ),
  )

  server.registerTool(
    'get_component',
    {
      title: 'Contrato de una pieza',
      description: 'El contrato completo de un componente o de un patrón: cuándo usarlo, cuándo no y qué usar en su lugar, props con sus valores, reglas, accesibilidad su etiqueta y un ejemplo en Angular. En el contrato, una prop función como onChange es la salida change, que se escucha con (change), y children es lo que va entre las etiquetas. Llámala para cada pieza antes de usarla.',
      inputSchema: { name: z.string().describe('Nombre exacto de la pieza, como aparece en el catálogo: Button, FormLayout…') },
    },
    async ({ name }) => (pieces[name] ? text(componentAnswer(pieces[name])) : text(`"${name}" no existe en Robur DS. Piezas disponibles: ${names}. Si ninguna sirve, propón una nueva en lugar de inventarla.`)),
  )

  server.registerTool(
    'get_tokens',
    {
      title: 'Clases de diseño disponibles',
      description: 'Las clases de Tailwind que existen en Robur DS, con su uso. No existe ninguna otra clase de color, radio, sombra, duración, curva ni tamaño de texto.',
      inputSchema: { group: z.enum(['text', 'bg', 'border', 'focus', 'heat', 'data', 'typography', 'radius', 'shadow', 'motion']).optional().describe('Grupo que interesa. Sin él, se devuelven todos.') },
    },
    async ({ group }) => {
      const colors = (g) => data.tokens.filter((t) => t.group === g).map((t) => ({ class: t.classes[0], use: t.description }))
      const all = {
        ...Object.fromEntries(['text', 'bg', 'border', 'focus', 'heat', 'data'].map((g) => [g, colors(g)])),
        typography: data.textStyles,
        radius: data.radii,
        shadow: data.shadows,
        motion: data.motion.map((m) => ({ class: m.class, value: m.value, use: m.description })),
      }
      return text(group ? all[group] : all)
    },
  )

  server.registerTool(
    'get_text_on',
    {
      title: 'Qué texto va sobre un fondo',
      description: 'Dado un fondo, las clases de texto que se pueden poner encima cumpliendo el contraste, con su razón en cada tema.',
      inputSchema: { background: z.string().describe('Clase de fondo: bg-surface, bg-action, bg-inverse…') },
    },
    async ({ background }) => {
      const token = data.tokens.find((t) => t.classes.includes(background))
      if (!token) return text(`"${background}" no es un fondo del sistema. Fondos: ${data.tokens.filter((t) => t.group === 'bg').map((t) => t.classes[0]).join(', ')}.`)
      const allowed = data.contrast
        .filter((p) => p.bg === token.token && /^color\.(text|data)\./.test(p.fg))
        .map((p) => ({ class: data.tokens.find((t) => t.token === p.fg).classes.find((c) => c.startsWith('text-')), min: p.min, light: p.light, dark: p.dark }))
      return text(allowed.length ? allowed : `No hay ninguna pareja declarada para ${background}: no pongas texto encima sin proponer la pareja.`)
    },
  )

  server.registerTool(
    'validate_code',
    {
      title: 'Revisar una interfaz',
      description: 'Revisa una plantilla o un componente de Angular contra el sistema: controles dibujados a mano, piezas, props o salidas que no existen, valores de variante inválidos, clases que no son del sistema, colores a mano, más de un botón primary y textos que suenan a reproche. Llámala antes de dar una interfaz por terminada.',
      inputSchema: { code: z.string().describe('La plantilla o el fichero .ts del componente de Angular de la pantalla o de la sección.') },
    },
    async ({ code }) => text(format(validate(code, data))),
  )

  return server
}
