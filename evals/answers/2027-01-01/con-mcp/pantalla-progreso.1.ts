import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  BarChartComponent,
  ButtonComponent,
  CardComponent,
  HeatmapYearComponent,
  ScreenStateComponent,
  StatCardComponent,
  TabsComponent,
} from '@robur-ds/angular';

export type Period = 'week' | 'month' | 'year';
export type LoadState = 'loading' | 'error' | 'ready';

export interface ProgressData {
  sessions: number;
  minutes: number;
  volumeKg: number;
  weeklySessions: { label: string; value: number }[];
  yearWeeks: { week: number; sessions: number }[];
}

@Component({
  selector: 'app-progress',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BarChartComponent,
    ButtonComponent,
    CardComponent,
    HeatmapYearComponent,
    ScreenStateComponent,
    StatCardComponent,
    TabsComponent,
  ],
  template: `
    <main class="flex flex-col gap-4 p-4">
      <h1 class="text-h2 text-primary">Progreso</h1>

      <robur-tabs
        label="Periodo"
        [tabs]="periods"
        [value]="period()"
        (change)="periodChange.emit($event)"
      />

      @if (state() === 'loading') {
        <robur-screen-state state="loading" />
      } @else if (state() === 'error') {
        <robur-screen-state
          state="error"
          message="No han llegado tus datos de progreso. Comprueba la conexión y vuelve a intentarlo."
          (retry)="retry.emit()"
        />
      } @else if (data(); as d) {
        <section class="grid grid-cols-3 gap-2" aria-label="Resumen">
          <robur-stat-card label="Sesiones" [value]="format(d.sessions)" />
          <robur-stat-card label="Minutos" [value]="format(d.minutes)" />
          <robur-stat-card label="Volumen" [value]="format(d.volumeKg)" unit="kg" />
        </section>

        <robur-bar-chart title="Sesiones por semana" [data]="d.weeklySessions" />

        <robur-card>
          <robur-heatmap-year [year]="year()" [weeks]="d.yearWeeks" />
        </robur-card>

        <robur-button variant="primary" fullWidth (click)="register.emit()">
          Registrar sesión
        </robur-button>
      }
    </main>
  `,
})
export class ProgressComponent {
  readonly state = input<LoadState>('loading');
  readonly data = input<ProgressData | null>(null);
  readonly period = input<Period>('week');
  readonly year = input<number>(new Date().getFullYear());

  readonly periodChange = output<Period>();
  readonly retry = output<void>();
  readonly register = output<void>();

  protected readonly periods = [
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
    { value: 'year', label: 'Año' },
  ];

  private readonly nf = new Intl.NumberFormat('es-ES', {
    maximumFractionDigits: 1,
    useGrouping: 'always',
  });

  protected format(n: number): string {
    return this.nf.format(n);
  }
}
