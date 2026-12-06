import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LineChartComponent } from 'robur-ds';

@Component({
  selector: 'app-press-banca-progreso',
  standalone: true,
  imports: [LineChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <robur-line-chart
      variant="inverse"
      title="Press banca, peso máximo (kg)"
      [data]="data()"
    />
  `,
})
export class PressBancaProgresoComponent {
  readonly data = signal([
    { label: '2026-09-14', value: 80 },
    { label: '2026-09-18', value: 80 },
    { label: '2026-09-22', value: 82.5 },
    { label: '2026-09-27', value: 82.5 },
    { label: '2026-10-01', value: 85 },
    { label: '2026-10-06', value: 85 },
    { label: '2026-10-11', value: 87.5 },
    { label: '2026-10-16', value: 85 },
    { label: '2026-10-21', value: 87.5 },
    { label: '2026-10-26', value: 90 },
    { label: '2026-11-02', value: 90 },
    { label: '2026-11-08', value: 92.5 },
  ]);
}
