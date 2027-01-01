import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { ButtonComponent, EmptyStateComponent } from '@robur-ds/angular';

@Component({
  selector: 'app-history-empty-week',
  standalone: true,
  imports: [EmptyStateComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <robur-empty-state
      title="Aún no hay sesiones esta semana"
      description="Aquí verás las sesiones que registres. Empieza guardando la primera."
    >
      <robur-button variant="primary" (click)="registerSession.emit()">
        Registrar sesión
      </robur-button>
    </robur-empty-state>
  `,
})
export class HistoryEmptyWeekComponent {
  // Se emite cuando la persona quiere registrar una sesión.
  readonly registerSession = output<void>();
}
