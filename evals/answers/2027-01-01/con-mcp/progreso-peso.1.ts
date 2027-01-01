import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LineChartComponent } from '@robur-ds/angular';

interface RegistroPeso {
  label: string;
  value: number;
}

@Component({
  selector: 'app-press-banca-progreso',
  standalone: true,
  imports: [LineChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <robur-line-chart
      title="Press banca, peso máximo (kg)"
      [data]="registros()"
    />
  `,
})
export class PressBancaProgresoComponent {
  /** Los últimos 12 registros, en orden: label es la fecha y value el peso máximo en kg. */
  readonly registros = input<RegistroPeso[]>([]);
}
