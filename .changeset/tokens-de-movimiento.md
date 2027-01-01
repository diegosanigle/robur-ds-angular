---
"@robur-ds/angular": minor
---

Dos tokens de movimiento: `duration-fast` (150 ms) y `ease-standard`. Los usan los siete componentes que
se animan, con los mismos valores de antes: nada cambia a la vista. Una clase `transition` sin más también
los usa.

El validador marca como error `duration-300`, `ease-in-out` y cualquier otra duración o curva que no sea del
sistema, y las clases `ease-*` de Tailwind dejan de existir. Si las usas, cámbialas por estas dos.

El MCP los enseña en `get_tokens`, en el grupo `motion`.
