import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import {
  BarChartComponent,
  ButtonComponent,
  HeatmapYearComponent,
  ScreenStateComponent,
  StatCardComponent,
  TabsComponent,
} from '@robur-ds/angular';

export type ProgressRange = 'week' | 'month' | 'year';

export interface ProgressData {
  sessions: number;
  minutes: number;
  volumeKg: number;
  sessionsPerWeek: { label: string; value: number }[];
  year: number;
  heatmapWeeks: { week: number; sessions: number }[];
}

@Component({
  selector: 'app-progress-screen',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BarChartComponent,
    ButtonComponent,
    HeatmapYearComponent,
    ScreenStateComponent,
    StatCardComponent,
    TabsComponent,
  ],
  template: `
    <main class="flex flex-col gap-6 p-4">
      <h1 class="text-h1 text-primary">Progreso</h1>

      @if (status() !== 'ready' || !data()) {
        <robur-screen-state [status]="status() === 'error' ? 'error' : 'loading'" (retry)="retry.emit()" />
      } @else {
        <robur-tabs
          label="Periodo"
          [tabs]="ranges"
          [value]="range()"
          (change)="range.set($any($event))"
        >
          <section class="flex flex-col gap-6">
            <div class="grid grid-cols-3 gap-3">
              <robur-stat-card label="Sesiones" [value]="sessions()" />
              <robur-stat-card label="Minutos" [value]="minutes()" />
              <robur-stat-card label="Volumen total" [value]="volume()" unit="kg" />
            </div>

            <robur-bar-chart
              title="Sesiones por semana"
              [data]="data()!.sessionsPerWeek"
            />

            <robur-heatmap-year [year]="data()!.year" [weeks]="data()!.heatmapWeeks" />
          </section>
        </robur-tabs>

        <robur-button variant="primary" [fullWidth]="true" (click)="registerSession.emit()">
          Registrar sesión
        </robur-button>
      }
    </main>
  `,
})
export class ProgressScreenComponent {
  /** Estado de la carga de datos. */
  readonly status = input<'loading' | 'error' | 'ready'>('loading');

  /** Datos de progreso; null mientras no han llegado. */
  readonly data = input<ProgressData | null>(null);

  /** Se emite al pulsar «Registrar sesión». */
  readonly registerSession = output<void>();

  /** Se emite al pedir cargar los datos de nuevo. */
  readonly retry = output<void>();

  /** @internal */
  protected readonly ranges = [
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
    { value: 'year', label: 'Año' },
  ];

  /** @internal */
  protected readonly range = signal<ProgressRange>('week');

  private readonly nf = new Intl.NumberFormat('es-ES', {
    useGrouping: 'always',
    maximumFractionDigits: 1,
  });

  /** @internal */
  protected readonly sessions = computed(() => this.nf.format(this.data()?.sessions ?? 0));
  /** @internal */
  protected readonly minutes = computed(() => this.nf.format(this.data()?.minutes ?? 0));
  /** @internal */
  protected readonly volume = computed(() => this.nf.format(this.data()?.volumeKg ?? 0));
}
