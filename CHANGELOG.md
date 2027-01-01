# @robur-ds/angular

## 1.1.0

### Minor Changes

- [`a97651a`](https://github.com/diegosanigle/robur-ds-angular/commit/a97651a00373ec1fece016dc983f6c2960f8e3cc) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Dos tokens de movimiento: `duration-fast` (150 ms) y `ease-standard`. Los usan los siete componentes que
  se animan, con los mismos valores de antes: nada cambia a la vista. Una clase `transition` sin más también
  los usa.

  El validador marca como error `duration-300`, `ease-in-out` y cualquier otra duración o curva que no sea del
  sistema, y las clases `ease-*` de Tailwind dejan de existir. Si las usas, cámbialas por estas dos.

  El MCP los enseña en `get_tokens`, en el grupo `motion`.

## 1.0.9

### Patch Changes

- [`e6edd89`](https://github.com/diegosanigle/robur-ds-angular/commit/e6edd897daa2457e9e56cc7d48fa883fc904197e) Thanks [@diegosanigle](https://github.com/diegosanigle)! - `BarChart`: si las cifras no caben sobre sus barras, toda la gráfica pasa a miles o a millones y lo dice bajo el título («En miles»). El lector de pantalla sigue leyendo la cifra exacta.

## 1.0.8

### Patch Changes

- [`bec0af8`](https://github.com/diegosanigle/robur-ds-angular/commit/bec0af81227774b2540fe280e9c7c27b2bf840ba) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Diez componentes aguantan mejor los casos raros. No tienes que cambiar nada.

  - `Sheet`: pulsar dentro y soltar fuera, como al seleccionar un texto, ya no avisa con `close`.
  - `HeatmapCell`: la semana en curso enseña el foco. Antes se veía igual con el foco que sin él.
  - `Tabs`: todas las pestañas miden lo mismo aunque una etiqueta sea larga; un valor con espacios no deja el
    panel sin nombre; si `value` no es de ninguna, se llega a la primera con Tab; y una flecha con Alt, Ctrl o Cmd
    es del navegador.
  - `ListRow`, `Card`, `StatCard`, `BarChart` y `LineChart`: una palabra muy larga parte en líneas y no se sale.
  - `StatCard`: si la unidad no cabe junto a la cifra, pasa a la línea siguiente.
  - `BottomNav`: un texto de varias líneas queda centrado bajo su icono y no pisa al de al lado.
  - `BarChart` y `LineChart`: dos datos pueden llevar la misma etiqueta, como dos registros del mismo día. En
    `LineChart`, dos fechas largas ya no se tocan.

  El MCP avisa también cuando una etiqueta cualquiera hace de control: `role="button"`, o `tabindex` con clic.

## 1.0.7

### Patch Changes

- [`548b13c`](https://github.com/diegosanigle/robur-ds-angular/commit/548b13c14414a173ebb09d5a320cb72da2831287) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Los patrones se comportan mejor mientras algo está en curso y en los casos raros:

  - `FormLayout`: con `submitting`, el botón de cancelar se deshabilita. Salir no detenía el envío.
  - `SessionLog`: con `saving`, no emite `(dayTypeChange)` ni `(exerciseChange)`. Lo que se ve es lo que se está guardando.
  - `Sheet` y `ConfirmSheet`: si la pantalla deja la hoja abierta, cada Escape avisa una sola vez. Antes, a la segunda, se emitía dos veces `(close)` o `(cancel)`.
  - `ScreenState`: un `message` vacío enseña el texto de siempre, no un hueco.

  No tienes que cambiar nada si quitas `submitting` y `saving` al terminar, también cuando el envío falla. Si no
  los quitas, la persona no puede cancelar ni corregir.

## 1.0.6

### Patch Changes

- [`3692853`](https://github.com/diegosanigle/robur-ds-angular/commit/3692853e9b7acc7f36e8b7c1906638a298aa198f) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Si la pantalla no acepta un cambio, `Input`, `Select`, `Checkbox`, `ExerciseRow` y `SessionLog` vuelven a lo
  que dicen los datos. Antes seguían mostrando lo que la persona había escrito, elegido o marcado.

  Con `[(value)]`, `[(checked)]` o `[formField]` no tienes que cambiar nada. Si pasas un `[value]` que nunca cambia
  y guardas lo escrito en otra variable al oír `(valueChange)`, usa `[(value)]`: ahora el campo muestra siempre
  `[value]`. Lo mismo vale para `[checked]` y `(checkedChange)`.

## 1.0.5

### Patch Changes

- [`0e469dc`](https://github.com/diegosanigle/robur-ds-angular/commit/0e469dc267ca7d968182ae7fd2c824e63f83f475) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Los contratos de `ConfirmSheet` y `FormLayout` dicen dos cosas que faltaban: la hoja se cierra y la
  fila se quita a la vez, y los campos pueden ser también `Select`. No tienes que cambiar nada.

## 1.0.4

### Patch Changes

- [`fa5b3ee`](https://github.com/diegosanigle/robur-ds-angular/commit/fa5b3ee12a34863025a3b89b9c4dfe63b1194461) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Una palabra muy larga, sin espacios, parte en líneas en `EmptyState`, `ScreenState`, `FormLayout`,
  `ConfirmSheet`, `SessionLog`, `Sheet`, `Chip` y `Checkbox`. Antes se salía de la pantalla en un móvil.
  No tienes que cambiar nada.

  El foco ya no se pierde cuando desaparece el botón que lo tenía. En `Sheet` y `ConfirmSheet`, al
  borrar la fila que abrió la hoja, se queda en la lista. En `ScreenState`, al pulsar Reintentar, se
  queda en la pantalla.

## 1.0.3

### Patch Changes

- [`9e5de64`](https://github.com/diegosanigle/robur-ds-angular/commit/9e5de64551d4a9ae7dfc8f41f69d96095176e2db) Thanks [@diegosanigle](https://github.com/diegosanigle)! - `Button` ya no dice «Guardando…» al cargar, y se corrigen más casos límite.

  - `Button` con `loading` mantiene su texto. Si quieres que cambie, cambia tú el texto mientras carga.
  - `Button`: en una fila estrecha, una palabra corta como «Cancelar» ya no se parte por la mitad (fallo de la
    1.0.2), y un botón de una línea no se estira hasta el alto del de al lado.
  - `Button`: dos clics seguidos, sin ninguna pausa, ya no envían el formulario dos veces.
  - `Input` y `Select`: un error que aparece después se anuncia en el lector de pantalla.
  - `Sheet`: Escape emite `close` una sola vez, y la hoja se cierra solo cuando cambias `open`. Si al recibir
    `close` no cambias `open`, ahora la hoja sigue abierta.
  - `ConfirmSheet` no se puede cerrar mientras `loading` está activo.
  - El validador avisa de una etiqueta o un botón vacíos.

## 1.0.2

### Patch Changes

- [`8a997ad`](https://github.com/diegosanigle/robur-ds-angular/commit/8a997adb841a9ec474dcd10ded75315417f1b673) Thanks [@diegosanigle](https://github.com/diegosanigle)! - Corrige `Button`, `Input` y `Select` en casos límite. No tienes que cambiar nada.

  - `Button` conserva el foco al pasar a `loading`. Mientras carga sigue sin admitir
    clics ni enviar el formulario.
  - Una palabra muy larga, sin espacios, parte en líneas en `Button` y en las etiquetas y mensajes de
    `Input` y `Select`. Antes se salía de la pantalla en un móvil.
  - `Input` y `Select`: con `error=""` se vuelve a ver la ayuda.
  - `Input` y `Select` muestran un solo indicador de foco, no dos.

## 1.0.1

### Patch Changes

- [`36b8e9c`](https://github.com/diegosanigle/robur-ds-angular/commit/36b8e9c79990c9983800241189e691e04db2607b) Thanks [@diegosanigle](https://github.com/diegosanigle)! - El validador (y `validate_code` del MCP) propone el token más cercano a un color o una medida escritos a mano, con su clase. Si no hay ninguno parecido, pide proponer uno nuevo; nunca lo da por bueno. `get_tokens` no cambia; `mcp/data.json` añade el valor de cada token por tema y los pasos de la escala.

## 1.0.0

Primera versión publicada: 18 componentes, 5 patrones, los tokens en `tokens.css` y el MCP
(`robur-ds-mcp`). Desde aquí, cada cambio que afecte a quien consume el sistema queda anotado en
este registro.
