// Aviso encima de las stories de una pieza obsoleta, hecho con piezas del sistema.
// Envuelve cada story (componentWrapperDecorator en preview.ts): la story va en <ng-content />.
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core'
import { CardComponent } from '../src/components/card'
import lifecycle from '../src/data/lifecycle.json'

type Entry = { name: string; status: string; replacement: string | null; removeIn: string | null }
const entries = lifecycle as Record<string, Entry>

@Component({
  selector: 'robur-lifecycle-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent],
  template: `
    @if (entry()?.status === 'deprecated') {
      <div class="mb-4">
        <robur-card>
          <p class="text-title text-primary">Obsoleto</p>
          <p class="text-body text-secondary">
            {{ entry()?.replacement ? 'Usa ' + entry()?.replacement + ' en su lugar. ' : '' }}Desaparece en la {{ entry()?.removeIn }}.
          </p>
        </robur-card>
      </div>
    }
    <ng-content />
  `,
})
export class LifecycleBannerComponent {
  readonly storyId = input.required<string>()
  protected readonly entry = computed(() => entries[this.storyId().split('--')[0]])
}
