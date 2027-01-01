import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ChipComponent } from '@robur-ds/angular';

export type DayType = 'empuje' | 'tiron' | 'pierna';

@Component({
  selector: 'app-day-type-picker',
  standalone: true,
  imports: [ChipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-2">
      <span class="text-label text-secondary">Tipo de día</span>
      <div class="flex flex-wrap gap-2" role="group" aria-label="Tipo de día">
        @for (option of options; track option.id) {
          <robur-chip
            [selected]="value() === option.id"
            (click)="dayChange.emit(option.id)"
          >
            {{ option.label }}
          </robur-chip>
        }
      </div>
    </div>
  `,
})
export class DayTypePickerComponent {
  /** Tipo de día seleccionado; null si todavía no se ha elegido. */
  readonly value = input<DayType | null>(null);

  /** Se emite con el tipo de día que la persona elige. */
  readonly dayChange = output<DayType>();

  /** @internal */
  protected readonly options: { id: DayType; label: string }[] = [
    { id: 'empuje', label: 'Empuje' },
    { id: 'tiron', label: 'Tirón' },
    { id: 'pierna', label: 'Pierna' },
  ];
}
