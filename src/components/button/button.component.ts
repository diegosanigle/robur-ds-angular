import { ApplicationRef, ChangeDetectionStrategy, Component, Injector, afterNextRender, booleanAttribute, computed, inject, input } from '@angular/core'

const VARIANTS = {
  primary: 'px-6 py-3.5 bg-action text-on-action',
  secondary: 'px-6 py-3.5 bg-transparent text-primary border border-strong',
  danger: 'px-6 py-3.5 bg-transparent text-danger border border-danger',
  text: 'px-2 py-2 bg-transparent text-action',
}

// El texto va en su propia caja: una palabra más larga que el botón parte, pero en una fila estrecha
// «Cancelar» no se corta por la mitad. Con un icono, la caja los separa.
const LABEL = [
  'min-w-0 wrap-break-word',
  'has-aria-hidden:inline-flex has-aria-hidden:items-center has-aria-hidden:justify-center has-aria-hidden:gap-2 has-aria-hidden:wrap-anywhere',
].join(' ')

@Component({
  selector: 'robur-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // La etiqueta <robur-button> no pinta caja propia: la caja es el <button> de dentro.
  host: { class: 'contents' },
  template: `
    <!-- Al cargar no se usa disabled: le quitaría el foco a quien navega con teclado. -->
    <button
      [type]="type()"
      [disabled]="disabled()"
      [attr.aria-busy]="loading() || null"
      [attr.aria-disabled]="loading() || null"
      [class]="classes()"
      (click)="blockWhileLoading($event)"
    >
      <span [class]="label">
        <!-- El texto del botón. -->
        <ng-content />
      </span>
    </button>
  `,
})
export class ButtonComponent {
  /** Jerarquía visual. Solo un `primary` por pantalla; `text` es una acción secundaria sin caja. */
  readonly variant = input<'primary' | 'secondary' | 'danger' | 'text'>('primary')
  /** Ocupa todo el ancho del contenedor. */
  readonly fullWidth = input(false, { transform: booleanAttribute })
  /** Muestra que la acción está en curso y bloquea nuevos clics. */
  readonly loading = input(false, { transform: booleanAttribute })

  // Atributos nativos del <button>. Angular no los pasa solos al elemento de dentro: se declaran aquí.
  // El clic no hace falta declararlo: `(click)` en <robur-button> recibe el del <button>.
  /** Atributo nativo `type` del botón. */
  readonly type = input<'button' | 'submit' | 'reset'>('button')
  /** Atributo nativo `disabled` del botón. */
  readonly disabled = input(false, { transform: booleanAttribute })

  /** @internal */
  protected readonly label = LABEL
  /** @internal */
  protected readonly classes = computed(() =>
    [
      'inline-flex h-fit min-h-11 max-w-full items-center justify-center rounded-pill',
      'text-title transition duration-fast ease-standard active:scale-98',
      'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
      'aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:scale-100',
      this.fullWidth() ? 'w-full' : '',
      VARIANTS[this.variant()],
    ].join(' '),
  )

  private readonly app = inject(ApplicationRef)
  private readonly injector = inject(Injector)
  /** Ha pasado un clic y Angular todavía no ha repintado: `loading` puede no estar al día. */
  private stale = false

  /** @internal Mientras carga, el clic no llega a `<robur-button>` ni envía el formulario. */
  protected blockWhileLoading(event: Event) {
    // Un segundo clic antes de repintar vería el `loading` de antes: se repinta ya.
    if (this.stale) this.app.tick()
    if (this.loading()) {
      event.preventDefault()
      event.stopPropagation()
      return
    }
    this.stale = true
    afterNextRender(() => (this.stale = false), { injector: this.injector })
  }
}
