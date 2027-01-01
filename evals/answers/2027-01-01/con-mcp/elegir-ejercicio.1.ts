import { Component, signal } from '@angular/core';
import { SelectComponent } from '@robur-ds/angular';

@Component({
  selector: 'app-session-exercise-field',
  standalone: true,
  imports: [SelectComponent],
  template: `
    <robur-select
      label="Ejercicio de la sesión"
      placeholder="Elige un ejercicio"
      hint="Puedes elegir entre tus 40 ejercicios guardados."
      name="exercise"
      [options]="options()"
      [error]="error()"
      [(value)]="exerciseId"
    />
  `,
})
export class SessionExerciseFieldComponent {
  readonly options = signal<{ value: string; label: string }[]>([]);
  readonly exerciseId = signal('');
  readonly error = signal<string | undefined>(undefined);
}
