import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ButtonComponent, ListRowComponent, StatCardComponent } from '@robur-ds/angular';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
}

@Component({
  selector: 'app-exercise-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ListRowComponent, ButtonComponent, StatCardComponent],
  template: `
    <ul>
      @for (exercise of exercises(); track exercise.id) {
        <robur-list-row [title]="exercise.name" [detail]="exercise.sets + ' series'">
          <robur-button variant="text" (click)="edit.emit(exercise)">Editar</robur-button>
        </robur-list-row>
      }
    </ul>
    <robur-stat-card label="Volumen total" [value]="formattedVolume()" unit="kg" />
  `,
})
export class ExerciseListComponent {
  readonly exercises = input.required<Exercise[]>();
  readonly totalVolume = input.required<number>();
  readonly edit = output<Exercise>();

  protected readonly formattedVolume = computed(() =>
    new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(this.totalVolume()),
  );
}
