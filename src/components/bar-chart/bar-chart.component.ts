import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, input, signal, viewChild } from '@angular/core'
import { CardComponent } from '../card'

const SERIES = { primary: 'bg-data-1', secondary: 'bg-data-2' }
const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, useGrouping: true })
const whole = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0, useGrouping: true })

/** La unidad para abreviar la gráfica entera, según la barra más alta. Por debajo de mil no hay. */
function unitFor(max: number) {
  if (max >= 999_500) return { size: 1_000_000, label: 'En millones' }
  return max >= 1000 ? { size: 1000, label: 'En miles' } : null
}

/** La cifra en esa unidad, con un decimal solo por debajo de diez: «2,5», «13». */
function short(value: number, size: number) {
  const n = value / size
  return (n < 9.95 ? number : whole).format(n)
}

@Component({
  selector: 'robur-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent],
  host: { class: 'block' },
  template: `
    <robur-card [variant]="variant()">
      <figure [attr.aria-label]="title()" class="flex flex-col gap-3">
        <figcaption [class]="'text-title ' + muted()">
          {{ title() }}
          @if (compact(); as unit) {
            <span aria-hidden="true" class="block text-label">{{ unit.label }}</span>
          }
        </figcaption>
        <div #plot aria-hidden="true" class="flex h-40 items-end gap-1 pt-5">
          @for (bar of bars(); track $index) {
            <div class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span [class]="'text-label tabular-nums ' + muted()">{{ bar.text }}</span>
              <span [class]="'w-full shrink-0 rounded-t-xs ' + fill()" [style.height.%]="bar.height"></span>
            </div>
          }
        </div>
        <div aria-hidden="true" class="flex gap-1">
          @for (bar of bars(); track $index) {
            <span [class]="'min-w-0 flex-1 truncate text-center text-label tabular-nums ' + muted()">{{ bar.label }}</span>
          }
        </div>
        <span #widest aria-hidden="true" class="invisible absolute text-label whitespace-nowrap tabular-nums">{{ longest() }}</span>
        <table class="sr-only">
          <tbody>
            @for (bar of bars(); track $index) {
              <tr>
                <th scope="row">{{ bar.label }}</th>
                <td>{{ bar.value }}</td>
              </tr>
            }
          </tbody>
        </table>
      </figure>
    </robur-card>
  `,
})
export class BarChartComponent {
  /** Qué mide la gráfica. Es su título visible y su nombre. */
  readonly title = input.required<string>()
  /** Una barra por elemento, en orden: la etiqueta va debajo y la cifra encima. */
  readonly data = input.required<{ label: string; value: number }[]>()
  /** `surface` es la tarjeta normal; `inverse` es la destacada oscura, máximo una por pantalla. */
  readonly variant = input<'surface' | 'inverse'>('surface')
  /** Color de las barras: serie principal o segunda serie (solo en `inverse`). */
  readonly series = input<'primary' | 'secondary'>('primary')

  /** @internal */
  protected readonly muted = computed(() => (this.variant() === 'inverse' ? 'text-on-inverse-muted' : 'text-tertiary'))
  /** @internal */
  protected readonly fill = computed(() => SERIES[this.series()])
  /** @internal */
  protected readonly max = computed(() => Math.max(...this.data().map((d) => d.value), 0) || 1)
  /** @internal */
  protected readonly longest = computed(() =>
    this.data()
      .map((d) => number.format(d.value))
      .reduce((a, b) => (b.length > a.length ? b : a), ''),
  )
  /** @internal */
  protected readonly tight = signal(false)
  /** @internal */
  protected readonly compact = computed(() => (this.tight() ? unitFor(this.max()) : null))
  /** @internal */
  protected readonly empty = computed(() => this.data().length === 0)
  /** @internal */
  protected readonly plot = viewChild.required<ElementRef<HTMLElement>>('plot')
  /** @internal */
  protected readonly widest = viewChild.required<ElementRef<HTMLElement>>('widest')
  /** @internal */
  protected readonly bars = computed(() => {
    const data = this.data()
    const max = this.max()
    const compact = this.compact()
    return data.map((d) => ({
      label: d.label,
      value: number.format(d.value),
      text: d.value > 0 ? (compact ? short(d.value, compact.size) : number.format(d.value)) : '',
      height: (d.value / max) * 100,
    }))
  })

  constructor() {
    // Las cifras caben si la más larga no es más ancha que una barra.
    afterRenderEffect((onCleanup) => {
      if (this.empty()) return
      const column = this.plot().nativeElement.firstElementChild
      const figure = this.widest().nativeElement
      if (!column) return
      const measure = () => this.tight.set(figure.getBoundingClientRect().width > column.getBoundingClientRect().width)
      measure()
      const observer = new ResizeObserver(measure)
      observer.observe(column)
      observer.observe(figure)
      onCleanup(() => observer.disconnect())
    })
  }
}
