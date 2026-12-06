import { Component, signal } from '@angular/core';
import { SelectComponent } from 'robur-ds';

@Component({
  selector: 'app-exercise-picker',
  standalone: true,
  imports: [SelectComponent],
  template: `
    <robur-select
      label="Ejercicio de la sesión"
      placeholder="Elige un ejercicio"
      hint="Entre los ejercicios que tienes guardados"
      [options]="exercises()"
      [(value)]="selected"
    />
  `,
})
export class ExercisePickerComponent {
  // Los 40 ejercicios guardados de la persona, cargados desde su biblioteca.
  exercises = signal<{ value: string; label: string }[]>([]);
  selected = signal('');
}
