import { ChangeDetectionStrategy, Component, Injector, afterNextRender, computed, inject, input, linkedSignal, output } from '@angular/core'
import { CheckboxComponent } from '../checkbox'

@Component({
  selector: 'robur-exercise-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckboxComponent],
  host: { '[class]': 'classes()' },
  template: `
    <robur-checkbox [label]="name()" [hint]="target()" [checked]="checked()" (checkedChange)="change($event)" />
    <div class="grid grid-cols-3 gap-2 empty:hidden">
      <!-- Los campos de registro: series, repeticiones, peso. Máximo tres. -->
      <ng-content />
    </div>
  `,
})
export class ExerciseRowComponent {
  /** Nombre del ejercicio. */
  readonly name = input.required<string>()
  /** Objetivo del ejercicio, ya formateado: «3 series × 12 reps». */
  readonly target = input<string>()
  /** El ejercicio está hecho. */
  readonly completed = input.required<boolean>()
  /** Se emite con el nuevo estado al marcar o desmarcar. */
  readonly completedChange = output<boolean>()

  /** @internal Lo que muestra la casilla: sigue a `completed`, salvo mientras se avisa de un cambio. */
  protected readonly checked = linkedSignal(() => this.completed())
  /** @internal */
  readonly #injector = inject(Injector)

  /** @internal */
  protected readonly classes = computed(
    () => 'flex flex-col gap-3 rounded-md border border-default p-3.5 ' + (this.completed() ? 'bg-action-soft' : 'bg-surface'),
  )

  /** @internal */
  protected change(completed: boolean) {
    this.checked.set(completed)
    this.completedChange.emit(completed)
    // La casilla se marca sola al pulsarla. Si la pantalla no acepta el cambio, vuelve a lo que dice `completed`.
    afterNextRender(() => this.checked.set(this.completed()), { injector: this.#injector })
  }
}
