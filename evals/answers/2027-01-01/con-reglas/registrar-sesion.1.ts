import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SessionLogComponent } from '@robur-ds/angular';

@Component({
  selector: 'app-log-today-session',
  standalone: true,
  imports: [SessionLogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="bg-page min-h-screen p-4">
      <robur-session-log />
    </main>
  `,
})
export class LogTodaySessionComponent {}
