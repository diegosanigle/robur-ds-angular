import { Component, computed, input } from '@angular/core'
import { StatCardComponent } from '@robur-ds/angular'

@Component({
  selector: 'app-weekly-summary',
  standalone: true,
  imports: [StatCardComponent],
  template: `
    <section class="flex flex-col gap-3" aria-label="Resumen de la semana">
      <robur-stat-card variant="inverse" label="Sesiones" [value]="sessionsText()" />
      <div class="grid grid-cols-2 gap-3">
        <robur-stat-card label="Volumen total" [value]="volumeText()" unit="kg" />
        <robur-stat-card label="Peso máximo" [value]="maxWeightText()" unit="kg" />
      </div>
    </section>
  `,
})
export class WeeklySummaryComponent {
  sessions = input<number>(0)
  totalVolumeKg = input<number>(0)
  maxWeightKg = input<number>(0)

  private fmt = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, useGrouping: 'always' })

  sessionsText = computed(() => this.fmt.format(this.sessions()))
  volumeText = computed(() => this.fmt.format(this.totalVolumeKg()))
  maxWeightText = computed(() => this.fmt.format(this.maxWeightKg()))
}
