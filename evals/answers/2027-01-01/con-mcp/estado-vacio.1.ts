import { Component, output } from '@angular/core';
import { EmptyStateComponent } from '@robur-ds/angular';

@Component({
  selector: 'app-history-empty',
  standalone: true,
  imports: [EmptyStateComponent],
  template: `
    <robur-empty-state
      title="Aún no hay sesiones esta semana"
      description="Registra tu primera sesión y aparecerá aquí."
      actionLabel="Registrar sesión"
      (action)="register.emit()"
    />
  `,
})
export class HistoryEmptyComponent {
  readonly register = output<void>();
}
