import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  ButtonComponent,
  CardComponent,
  StatCardComponent,
  BarChartComponent,
  HeatmapYearComponent,
  TabsComponent,
  ScreenStateComponent,
} from 'robur-ds';

export type Period = 'week' | 'month' | 'year';

export interface ProgressData {
  sessions: number;
  minutes: number;
  volumeKg: number;
  weeklySessions: { label: string; value: number }[];
  weeks: { week: number; sessions: number }[];
}

export abstract class ProgressApi {
  abstract load(period: Period): Promise<ProgressData>;
}

@Component({
  selector: 'app-progress',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ButtonComponent,
    CardComponent,
    StatCardComponent,
    BarChartComponent,
    HeatmapYearComponent,
    TabsComponent,
    ScreenStateComponent,
  ],
  template: `
    <section class="flex flex-col gap-4">
      <h1 class="text-h2 text-primary">Progreso</h1>
      <robur-tabs label="Periodo" [tabs]="periods" [value]="period()" (change)="setPeriod($event)">
        @if (status() === 'loading') {
          <robur-screen-state state="loading" />
        } @else if (status() === 'error') {
          <robur-screen-state
            state="error"
            message="No han llegado tus datos. Revisa la conexión y pulsa Reintentar."
            (retry)="load()"
          />
        } @else if (data(); as d) {
          <div class="flex flex-col gap-4">
            <div class="grid grid-cols-3 gap-4">
              <robur-stat-card label="Sesiones" [value]="fmt(d.sessions)" />
              <robur-stat-card label="Minutos" [value]="fmt(d.minutes)" />
              <robur-stat-card label="Volumen" [value]="fmt(d.volumeKg)" unit="kg" />
            </div>
            <robur-bar-chart title="Sesiones por semana, últimas 12 semanas" [data]="d.weeklySessions" />
            <robur-card>
              <robur-heatmap-year [year]="year" [weeks]="d.weeks" />
            </robur-card>
          </div>
        }
      </robur-tabs>
      <robur-button (click)="registerSession()">Registrar sesión</robur-button>
    </section>
  `,
})
export class ProgressComponent {
  private readonly api = inject(ProgressApi);
  private readonly number = new Intl.NumberFormat('es-ES', { useGrouping: true });

  protected readonly periods = [
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
    { value: 'year', label: 'Año' },
  ];
  protected readonly year = new Date().getFullYear();
  protected readonly period = signal<Period>('week');
  protected readonly status = signal<'loading' | 'error' | 'ready'>('loading');
  protected readonly data = signal<ProgressData | null>(null);

  constructor() {
    this.load();
  }

  protected fmt(n: number): string {
    return this.number.format(n);
  }

  protected setPeriod(value: string): void {
    this.period.set(value as Period);
    this.load();
  }

  protected async load(): Promise<void> {
    this.status.set('loading');
    try {
      this.data.set(await this.api.load(this.period()));
      this.status.set('ready');
    } catch {
      this.status.set('error');
    }
  }

  protected registerSession(): void {
    // Abre el registro de sesión (SessionLog).
  }
}
