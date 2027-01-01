import { Component, signal } from '@angular/core';
import { SessionLogComponent } from '@robur-ds/angular';

interface Exercise {
  id: string;
  name: string;
  target?: string;
  completed: boolean;
}

@Component({
  selector: 'app-log-today',
  standalone: true,
  imports: [SessionLogComponent],
  template: `
    <robur-session-log
      [dayTypes]="dayTypes"
      [dayType]="dayType()"
      (dayTypeChange)="dayType.set($event)"
      [exercises]="exercises()"
      (exerciseChange)="onExerciseChange($event)"
      [saving]="saving()"
      (save)="onSave()"
    />
  `,
})
export class LogTodayComponent {
  readonly dayTypes = ['Empuje', 'Tirón', 'Pierna', 'Descanso activo'];
  readonly dayType = signal('Empuje');
  readonly saving = signal(false);
  readonly exercises = signal<Exercise[]>([
    { id: 'flexiones', name: 'Flexiones', target: '3 series × 12 reps', completed: false },
    { id: 'fondos', name: 'Fondos en silla', target: '3 series × 10 reps', completed: false },
  ]);

  onExerciseChange(e: { id: string; completed: boolean }) {
    this.exercises.update(list =>
      list.map(x => (x.id === e.id ? { ...x, completed: e.completed } : x)),
    );
  }

  onSave() {
    this.saving.set(true);
  }
}
