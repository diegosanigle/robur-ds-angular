import { Component, signal } from '@angular/core';
import { SessionLogComponent } from 'robur-ds';

interface Exercise {
  id: string;
  name: string;
  target?: string;
  completed: boolean;
}

@Component({
  selector: 'app-today-session',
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
export class TodaySessionComponent {
  readonly dayTypes = ['Empuje', 'Tirón', 'Pierna'];
  readonly dayType = signal('Empuje');
  readonly saving = signal(false);
  readonly exercises = signal<Exercise[]>([
    { id: 'flexiones', name: 'Flexiones', target: '3 series × 12 reps', completed: false },
    { id: 'fondos', name: 'Fondos', target: '3 series × 10 reps', completed: false },
  ]);

  onExerciseChange(change: { id: string; completed: boolean }) {
    this.exercises.update((list) =>
      list.map((e) => (e.id === change.id ? { ...e, completed: change.completed } : e)),
    );
  }

  onSave() {
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 500);
  }
}
