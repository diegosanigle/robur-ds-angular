import { Component, signal } from '@angular/core';
import { ConfirmSheetComponent } from 'robur-ds';

@Component({
  selector: 'app-delete-session-sheet',
  standalone: true,
  imports: [ConfirmSheetComponent],
  template: `
    <robur-confirm-sheet
      [open]="open()"
      [loading]="loading()"
      title="¿Borrar esta sesión?"
      description="Se pierden sus ejercicios y sus cifras. No se puede recuperar."
      confirmLabel="Borrar sesión"
      (confirm)="onConfirm()"
      (cancel)="onCancel()"
    />
  `,
})
export class DeleteSessionSheetComponent {
  open = signal(true);
  loading = signal(false);

  onConfirm() {
    this.loading.set(true);
  }

  onCancel() {
    this.open.set(false);
  }
}
