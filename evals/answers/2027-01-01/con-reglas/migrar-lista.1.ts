import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ButtonComponent, ListRowComponent } from '@robur-ds/angular';

export interface Exercise {
  id: string;
  name: string;
  series: number;
}

@Component({
  selector: 'app-exercise-list',
  standalone: true,
  imports: [ListRowComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="flex flex-col">
      @for (exercise of exercises(); track exercise.id) {
        <li>
          <robur-list-row [title]="exercise.name" [detail]="seriesLabel(exercise.series)">
            <robur-button variant="text" (click)="exerciseEdit.emit(exercise.id)">
              Editar
            </robur-button>
          </robur-list-row>
        </li>
      }
    </ul>
    <p class="text-sm text-secondary">Volumen total: {{ formattedVolume() }} kg</p>
  `,
})
export class ExerciseListComponent {
  // Ejercicios que se muestran en la lista
  readonly exercises = input.required<Exercise[]>();

  // Volumen total de la sesión, en kg
  readonly totalVolume = input.required<number>();

  // Se emite con el id del ejercicio cuando se pulsa Editar
  readonly exerciseEdit = output<string>();

  /** @internal */
  protected readonly formattedVolume = computed(() =>
    new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(this.totalVolume()),
  );

  /** @internal */
  protected seriesLabel(series: number): string {
    return series === 1 ? '1 serie' : `${series} series`;
  }
}
