import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { SelectComponent } from '@robur-ds/angular';

interface SavedExercise {
  id: string;
  name: string;
}

@Component({
  selector: 'app-session-exercise-field',
  standalone: true,
  imports: [SelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <robur-select
      label="Ejercicio"
      placeholder="Elige un ejercicio"
      hint="Elige entre los ejercicios que tienes guardados"
      [options]="options()"
      [error]="error()"
      [(value)]="selectedId"
    />
  `,
})
export class SessionExerciseFieldComponent {
  // Los ejercicios que la persona tiene guardados.
  readonly exercises = input<SavedExercise[]>([]);

  // Mensaje de error del campo, vacío si no hay error.
  readonly error = input<string>('');

  // Identificador del ejercicio elegido.
  readonly selectedId = model<string>('');

  /** @internal */
  protected readonly options = computed(() =>
    this.exercises().map((exercise) => ({ value: exercise.id, label: exercise.name })),
  );
}
