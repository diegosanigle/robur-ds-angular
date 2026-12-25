---
'@robur-ds/angular': patch
---

Si la pantalla no acepta un cambio, `Input`, `Select`, `Checkbox`, `ExerciseRow` y `SessionLog` vuelven a lo
que dicen los datos. Antes seguían mostrando lo que la persona había escrito, elegido o marcado.

Con `[(value)]`, `[(checked)]` o `[formField]` no tienes que cambiar nada. Si pasas un `[value]` que nunca cambia
y guardas lo escrito en otra variable al oír `(valueChange)`, usa `[(value)]`: ahora el campo muestra siempre
`[value]`. Lo mismo vale para `[checked]` y `(checkedChange)`.
