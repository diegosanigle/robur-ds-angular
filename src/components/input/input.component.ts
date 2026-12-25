import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, model } from '@angular/core'
import type { OnChanges, SimpleChanges } from '@angular/core'
import type { FormValueControl } from '@angular/forms/signals'
import { boundValue } from '../../utils/bound-value'

let nextId = 0

@Component({
  selector: 'robur-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col wrap-anywhere' },
  template: `
    <label [attr.for]="inputId" class="mb-1.5 text-control text-primary">{{ label() }}</label>
    <input
      [id]="inputId"
      [type]="type()"
      [value]="value()"
      (input)="bound.change($any($event.target).value)"
      [attr.name]="name() || null"
      [attr.placeholder]="placeholder() ?? null"
      [attr.autocomplete]="autocomplete() ?? null"
      [disabled]="disabled()"
      [readOnly]="readonly()"
      [required]="required()"
      [attr.inputmode]="numeric() ? 'decimal' : null"
      [attr.aria-invalid]="error() ? true : null"
      [attr.aria-describedby]="message() ? messageId : null"
      [class]="classes()"
    />
    <!-- Siempre en la página, también vacía: así el lector de pantalla anuncia el error que llega después. -->
    <div aria-live="polite">
      @if (error(); as text) {
        <p [id]="messageId" class="mt-1.5 text-sm text-danger">{{ text }}</p>
      }
    </div>
    @if (!error() && hint()) {
      <p [id]="messageId" class="mt-1.5 text-sm text-tertiary">{{ hint() }}</p>
    }
  `,
})
// FormValueControl: el campo funciona con los formularios de señales de Angular (`[formField]`).
export class InputComponent implements FormValueControl<string>, OnChanges {
  /** Texto visible que nombra el campo. Obligatorio: un campo sin etiqueta no es accesible. */
  readonly label = input.required<string>()
  /** Ayuda breve bajo el campo. */
  readonly hint = input<string>()
  /** Mensaje de error. Si existe, el campo se marca como inválido. */
  readonly error = input<string>()
  /** Campo de cifra de sesión: texto grande, alineado a la derecha y teclado numérico. */
  readonly numeric = input(false, { transform: booleanAttribute })

  // Atributos nativos del <input>. Angular no los pasa solos al elemento de dentro: se declaran aquí.
  /** El valor del campo: `[(value)]` enlaza con el `value` del <input> nativo. */
  readonly value = model('')
  /** Atributo nativo `type` del campo. */
  readonly type = input('text')
  /** Atributo nativo `name` del campo. */
  readonly name = input('')
  /** Atributo nativo `placeholder`: un ejemplo, nunca la etiqueta. */
  readonly placeholder = input<string>()
  /** Atributo nativo `autocomplete` del campo. */
  readonly autocomplete = input<string>()
  /** Atributo nativo `disabled` del campo. */
  readonly disabled = input(false, { transform: booleanAttribute })
  /** Atributo nativo `readonly` del campo. */
  readonly readonly = input(false, { transform: booleanAttribute })
  /** Atributo nativo `required` del campo. */
  readonly required = input(false, { transform: booleanAttribute })

  /** @internal */
  protected readonly inputId = `robur-input-${nextId++}`
  /** @internal */
  protected readonly messageId = `${this.inputId}-message`
  /** @internal */
  protected readonly message = computed(() => this.error() || this.hint())

  /** @internal Si la pantalla no acepta un cambio, el campo vuelve a su valor. */
  protected readonly bound = boundValue(this.value, 'value')

  /** @internal */
  ngOnChanges(changes: SimpleChanges) {
    this.bound.bind(changes['value'])
  }

  /** @internal */
  protected readonly classes = computed(() =>
    [
      'min-h-11 w-full rounded-md border bg-surface p-3.5 text-primary shadow-sm',
      'placeholder:text-tertiary',
      'focus:border-action focus:outline-none focus:ring-3 focus:ring-focus-ring/20',
      'disabled:cursor-not-allowed disabled:opacity-50',
      this.error() ? 'border-danger' : 'border-control',
      this.numeric() ? 'text-right text-h3 tabular-nums' : 'text-body',
    ].join(' '),
  )
}
