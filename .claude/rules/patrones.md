---
paths:
  - "src/patterns/**"
---

# Patrones

- Un patrón combina componentes para resolver una situación que se repite. No dibuja piezas
  nuevas: ni `<button>`, ni `<input>`, ni estilos de control propios. Usa `<robur-button>`,
  `<robur-input>` y el resto de etiquetas del sistema.
- Vive en `src/patterns/<nombre>/` con `<nombre>.component.ts`, `<nombre>.stories.ts`,
  `<Nombre>.pattern.json` e `index.ts`. Es un componente standalone, como los demás.
- El contrato del patrón declara en `components` los componentes que usa. `npm run check` lo compara
  con los imports.
- En un patrón solo se escriben clases de disposición (flex, grid, gap, padding), estilos de
  texto y colores de texto. Fondos, bordes y radios los ponen los componentes.
- Las reglas de un patrón hablan de orden, jerarquía y textos: cuál es la acción principal,
  cuántos toques hacen falta, qué se dice y qué no.
- Cada prop de sí o no (`loading`, `saving`…) tiene una story que la activa y comprueba qué pasa, no
  solo la enseña. Si el contrato habla de teclas, hay una story que lo usa con el teclado.
- Si una pantalla necesita algo que ningún patrón cubre y va a repetirse, propón un patrón nuevo.
- Una salida emite un solo valor. Si el aviso lleva dos datos, van en un objeto:
  `exerciseChange.emit({ id, completed })`.
