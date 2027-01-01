import { Component, signal } from '@angular/core'
import { ConfirmSheetComponent, ButtonComponent } from '@robur-ds/angular'

@Component({
  selector: 'app-delete-session-sheet',
  standalone: true,
  imports: [ConfirmSheetComponent, ButtonComponent],
  template: `
    <robur-button variant="danger" (click)="open.set(true)">Borrar sesión</robur-button>

    <robur-confirm-sheet
      [open]="open()"
      [loading]="loading()"
      title="¿Borrar esta sesión?"
      description="Se perderán sus ejercicios y sus cifras. No se puede recuperar."
      confirmLabel="Borrar sesión"
      (confirm)="onConfirm()"
      (cancel)="open.set(false)"
    />
  `,
})
export class DeleteSessionSheetComponent {
  readonly open = signal(false)
  readonly loading = signal(false)

  onConfirm(): void {
    this.loading.set(true)
    // Aquí va la llamada que borra la sesión; al terminar se cierra la hoja y se quita la fila.
    this.loading.set(false)
    this.open.set(false)
  }
}
