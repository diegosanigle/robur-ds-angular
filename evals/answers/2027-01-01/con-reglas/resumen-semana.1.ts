import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { StatCardComponent } from '@robur-ds/angular';

@Component({
  selector: 'app-week-summary',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatCardComponent],
  template: `
    <section class="flex flex-col gap-4" aria-labelledby="week-summary-title">
      <h2 id="week-summary-title" class="text-h2 text-primary">Esta semana</h2>

      <robur-stat-card
        variant="inverse"
        label="Sesiones"
        [value]="sessionsText()"
      />

      <div class="grid grid-cols-2 gap-4">
        <robur-stat-card
          variant="surface"
          label="Volumen total"
          [value]="volumeText()"
          unit="kg"
        />
        <robur-stat-card
          variant="surface"
          label="Peso máximo"
          [value]="maxWeightText()"
          unit="kg"
        />
      </div>
    </section>
  `,
})
export class WeekSummaryComponent {
  // Número de sesiones registradas en la semana.
  readonly sessions = input.required<number>();
  // Volumen total de la semana, en kg.
  readonly volume = input.required<number>();
  // Peso máximo levantado en la semana, en kg.
  readonly maxWeight = input.required<number>();

  /** @internal */
  protected readonly sessionsText = computed(() => this.format(this.sessions()));
  /** @internal */
  protected readonly volumeText = computed(() => this.format(this.volume()));
  /** @internal */
  protected readonly maxWeightText = computed(() => this.format(this.maxWeight()));

  private format(n: number): string {
    return new Intl.NumberFormat('es-ES', {
      useGrouping: 'always',
      maximumFractionDigits: 1,
    }).format(n);
  }
}
