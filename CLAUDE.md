# Robur DS (Angular)

Design System de Robur, una app personal de entrenamiento en casa, escrito en Angular.
Es el mismo sistema que `robur-ds-react`: los tokens, los contratos, los casos de eval y la
librería de Figma se cambian allí y se copian aquí.

Robur registra, no juzga: no hay objetivos, metas ni avisos de fallo. Una semana a
cero es un dato, no un error.

## Dónde mirar, en este orden

1. `docs/catalogo.md` — todo lo que existe, en una página. Empieza siempre aquí.
2. El contrato de la pieza (`*.contract.json` o `*.pattern.json`) — cuándo se usa, cuándo no y sus reglas.
3. El código y las stories — solo si vas a cambiar la pieza.

## Comandos

- `npm run storybook` — Storybook en local (puerto 6008)
- `npm run check` — genera tokens, catálogo, datos del MCP, ficheros de Code Connect y specs, y comprueba contraste, contratos, patrones, stories (variantes, estados y teclado), documentación (secciones y enlaces), paridad con Figma, Code Connect, specs de Figma, uso, MCP y corrector de evals
- `npm run figma:connect` — publica Code Connect en Figma (necesita un plan de pago y `FIGMA_ACCESS_TOKEN`)
- `npm run figma:specs` — las specs de comportamiento, listas para escribirlas en Figma (`/sincronizar-figma`)
- `npm test` — `check` + tests de las stories (interacción y accesibilidad)
- `npm run build` — comprueba tipos y compila
- `npm run docs` — genera la web de documentación
- `npm run evals` — examina a un agente con y sin el MCP (necesita la CLI `claude` con sesión)
- `npm run metrics` — mide el sistema y actualiza `metrics/`
- `npm run build:lib` — compila el paquete `@robur-ds/angular` en `dist/`; `node scripts/check-package.mjs` lo instala en un proyecto vacío y prueba su MCP

## Reglas que valen siempre

- **Usa lo que hay.** Antes de escribir interfaz, busca en el catálogo un patrón; si no lo hay, componentes. Nunca un `<button>`, un `<input>` o un estilo propio para algo que ya existe: se usa su etiqueta, `<robur-button>` o `<robur-input>`.
- **Si falta algo, para y propónlo.** Un token, una variante o un componente nuevo se propone con su motivo; no se improvisa.
- **Ningún valor a mano.** Ni hex, ni primitivos, ni valores entre corchetes de Tailwind. Solo las clases del catálogo.
- **El código manda.** Un cambio empieza en `tokens/` o en un contrato, y de ahí va a Figma. Nunca al revés. Lo que diseño cambia en una spec de Figma es una propuesta: entra con `/revisar-specs` y la aprobación de una persona.
- **Lo generado no se edita:** `src/styles/tokens.css`, `src/data/lifecycle.json`, `docs/catalogo.md`, `mcp/data.json`, `figma/library.json`, `figma/code-connect/`, `figma/specs/`, `figma/specs.json`, `metrics/` y `site/`.
- **Terminado es en verde.** Un cambio no está hecho hasta que pasan `npm test` y `npm run build`.
- **Versiones.** Cada PR que cambia lo que usan los productos lleva su nota en `.changeset/` (`/nota-de-cambio`). Antes de quitar algo, se marca obsoleto (`deprecated` en el contrato) en una versión anterior.
- Texto de la interfaz en español. Código y nombres de props en inglés.

**Qué decide una persona.** Presenta opciones, recomienda una y espera un sí antes de crear o
quitar un token, una variante o un componente; cambiar un color de marca; saltarte una
comprobación o añadir una excepción; aceptar cambios que vienen de Figma; y publicar.

Las reglas de cada zona del repo están en `.claude/rules/` y se cargan solas al tocar
esos ficheros. Los procedimientos largos son skills: `/nuevo-componente`,
`/nueva-pantalla`, `/sincronizar-figma`, `/revisar-specs`, `/nota-de-cambio` y `/no-otra-vez`.

Si una persona te corrige, apúntalo en `docs/correcciones.md` en cuanto lo arregles.

## Contexto

- `docs/arquitectura.md` — capas, nomenclatura y correspondencia entre código y Figma.
- `docs/accesibilidad.md` — qué se comprueba solo y qué hay que revisar a mano.
- `docs/auditoria.md` — qué había antes de este sistema y qué se decidió.
- `mcp/` — el MCP que lleva este sistema a otros proyectos. Sus herramientas usan el mismo validador que `npm run check`.
- `evals/cases.json` — las tareas con las que se examina a un agente. Un fallo repetido de un agente se convierte en un caso nuevo.
- Figma: https://www.figma.com/design/lTMwgNScwy7MEq8CaafRGC (solo tema claro: el plan gratuito admite un modo).
