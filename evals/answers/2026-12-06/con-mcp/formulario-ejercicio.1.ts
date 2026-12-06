import { Component, output, signal } from '@angular/core';
import { FormLayoutComponent, InputComponent } from 'robur-ds';

export interface NewExercise {
  name: string;
  sets: number;
  reps: number;
}

@Component({
  selector: 'app-new-exercise-form',
  standalone: true,
  imports: [FormLayoutComponent, InputComponent],
  template: `
    <robur-form-layout
      title="Nuevo ejercicio"
      submitLabel="Guardar ejercicio"
      cancelLabel="Cancelar"
      (submit)="onSubmit()"
      (cancel)="cancelled.emit()"
    >
      <robur-input
        label="Nombre"
        name="name"
        placeholder="Sentadilla"
        autocomplete="off"
        [error]="nameError()"
        [(value)]="name"
      />
      <robur-input
        label="Series"
        name="sets"
        numeric
        placeholder="3"
        [error]="setsError()"
        [(value)]="sets"
      />
      <robur-input
        label="Repeticiones"
        name="reps"
        numeric
        placeholder="12"
        [error]="repsError()"
        [(value)]="reps"
      />
    </robur-form-layout>
  `,
})
export class NewExerciseFormComponent {
  readonly saved = output<NewExercise>();
  readonly cancelled = output<void>();

  protected readonly name = signal('');
  protected readonly sets = signal('');
  protected readonly reps = signal('');

  protected readonly nameError = signal('');
  protected readonly setsError = signal('');
  protected readonly repsError = signal('');

  protected onSubmit(): void {
    const name = this.name().trim();
    const sets = Number(this.sets());
    const reps = Number(this.reps());

    this.nameError.set(name ? '' : 'Escribe un nombre para el ejercicio');
    this.setsError.set(Number.isInteger(sets) && sets > 0 ? '' : 'Escribe un número de series mayor que 0');
    this.repsError.set(Number.isInteger(reps) && reps > 0 ? '' : 'Escribe un número de repeticiones mayor que 0');

    if (this.nameError() || this.setsError() || this.repsError()) return;

    this.saved.emit({ name, sets, reps });
  }
}
