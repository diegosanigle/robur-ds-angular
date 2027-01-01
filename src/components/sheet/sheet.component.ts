import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterRenderEffect, inject, input, output, viewChild } from '@angular/core'
import { rememberFocus } from '../../utils/focus'

let nextId = 0

@Component({
  selector: 'robur-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // La etiqueta <robur-sheet> no pinta caja propia: la hoja es el <dialog> de dentro.
  host: { class: 'contents' },
  template: `
    <dialog
      #dialog
      [attr.aria-labelledby]="titleId"
      class="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto w-full max-w-120 rounded-t-xl bg-surface text-primary shadow-md backdrop:bg-overlay"
      (cancel)="handleCancel($event)"
      (close)="handleClose()"
      (pointerdown)="pressedInside = $event.target !== dialog"
      (click)="$event.target === dialog && !pressedInside && close.emit()"
    >
      <div class="p-5 pb-8">
        <div aria-hidden="true" class="mx-auto mb-2 w-9 rounded-pill border-t-4 border-default"></div>
        <div class="mb-3 flex items-center justify-between gap-3">
          <h2 [id]="titleId" class="min-w-0 wrap-break-word text-h3">{{ title() }}</h2>
          <button
            type="button"
            aria-label="Cerrar"
            class="grid size-11 shrink-0 place-items-center rounded-pill text-tertiary transition duration-fast ease-standard active:scale-95"
            (click)="close.emit()"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" class="size-6">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <!-- El contenido de la hoja. -->
        <ng-content />
      </div>
    </dialog>
  `,
})
export class SheetComponent {
  /** La hoja está abierta. */
  readonly open = input.required<boolean>()
  /** Título visible. Obligatorio: es el nombre de la hoja para lectores de pantalla. */
  readonly title = input.required<string>()
  /** Se emite cuando la persona cierra la hoja: botón, tecla Escape o toque fuera. */
  readonly close = output<void>()

  /** @internal */
  protected readonly titleId = `robur-sheet-${nextId++}-title`
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog')

  private restoreFocus?: () => void
  /** @internal Quien pulsa dentro y suelta fuera, como al seleccionar un texto, no está tocando fuera. */
  protected pressedInside = false

  constructor() {
    // <dialog> con showModal() ya atrapa el foco, cierra con Escape y devuelve el foco al cerrar.
    afterRenderEffect(() => {
      const element = this.dialog().nativeElement
      const open = this.open()
      if (open && !element.open) {
        this.restoreFocus = rememberFocus()
        element.showModal()
      }
      if (!open && element.open) {
        element.close()
        this.restoreFocus?.()
        this.restoreFocus = undefined
      }
    })
    // Lo que no hace el navegador: si quien la abrió ya no existe, o la hoja se quita abierta, el foco se perdería.
    inject(DestroyRef).onDestroy(() => this.restoreFocus?.())
  }

  /** @internal La hoja solo se cierra cuando cambia `open`: Escape avisa, y decide quien la usa. */
  protected handleCancel(event: Event) {
    if (event.target !== this.dialog().nativeElement) return
    // La segunda Escape seguida no se puede impedir, y detrás llega `close`: avisa él, para no avisar dos veces.
    if (!event.cancelable) return
    event.preventDefault()
    this.close.emit()
  }

  /** @internal A la segunda Escape seguida, Chrome cierra sin preguntar: si seguía abierta, se vuelve a abrir. */
  protected handleClose() {
    if (!this.open()) return
    this.dialog().nativeElement.showModal()
    this.close.emit()
  }
}
