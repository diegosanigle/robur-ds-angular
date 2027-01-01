import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LineChartComponent } from '@robur-ds/angular';

@Component({
  selector: 'app-bench-press-progress',
  standalone: true,
  imports: [LineChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <robur-line-chart
      title="Peso máximo en press banca (kg)"
      [data]="lastRecords()"
      variant="surface"
      series="primary"
    />
  `,
})
export class BenchPressProgressComponent {
  // Registros de peso máximo en press banca, del más antiguo al más reciente.
  readonly records = input.required<{ label: string; value: number }[]>();

  /** @internal */
  protected readonly lastRecords = () => this.records().slice(-12);
}
