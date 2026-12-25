import { HostAttributeToken, Injector, afterNextRender, inject } from '@angular/core'
import type { ModelSignal, SimpleChange } from '@angular/core'

/**
 * Hace que un campo diga siempre lo que dicen los datos. Un `model()` guarda lo que escribe la persona aunque
 * la pantalla no lo acepte. Con `[value]` y `(valueChange)` manda la pantalla: si no acepta el cambio, el campo
 * vuelve al valor que ella tiene. Con `[(value)]`, `[formField]`, un valor fijo o sin escuchar el cambio, nada cambia.
 */
export function boundValue<T>(value: ModelSignal<T>, attribute: string) {
  const injector = inject(Injector)
  // `value="3"` es solo el valor inicial, como en un campo nativo.
  const fixed = inject(new HostAttributeToken(attribute), { optional: true }) !== null
  let bound: { value: T } | undefined
  let listeners = 0
  let restoring = false

  // Quien escucha oye los cambios de la persona, no la vuelta al valor de antes.
  const subscribe = value.subscribe.bind(value)
  value.subscribe = (callback) => {
    listeners++
    const subscription = subscribe((next) => {
      if (!restoring) callback(next)
    })
    return {
      unsubscribe() {
        listeners--
        subscription.unsubscribe()
      },
    }
  }

  return {
    /** Se llama en `ngOnChanges` con el valor que pone la pantalla. */
    bind(change: SimpleChange | undefined) {
      if (change && !fixed) bound = { value: change.currentValue }
    },
    /** Se llama con lo que ha escrito o elegido la persona. */
    change(next: T) {
      value.set(next)
      if (!bound || listeners === 0) return
      afterNextRender(
        () => {
          restoring = true
          value.set(bound!.value)
          restoring = false
        },
        { injector },
      )
    },
  }
}
