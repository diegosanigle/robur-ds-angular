import type { Meta, StoryObj } from '@storybook/angular-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { CheckboxComponent } from './checkbox.component'

const meta: Meta<CheckboxComponent> = {
  title: 'Componentes/Checkbox',
  component: CheckboxComponent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { label: 'Flexiones' },
}

export default meta
type Story = StoryObj<CheckboxComponent>

export const Default: Story = {}

export const Checked: Story = { args: { checked: true } }

export const ConDetalle: Story = { args: { hint: '3 series × 12 reps' } }

export const Disabled: Story = { args: { disabled: true } }

/** Comprueba que se puede marcar pulsando la etiqueta, no solo la casilla. */
export const Interaccion: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByText('Flexiones'))
    await expect(canvas.getByRole('checkbox', { name: 'Flexiones' })).toBeChecked()
  },
}

/** Sin ratón: llega con Tab y Espacio la marca y la desmarca. */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', { name: 'Flexiones' })
    await userEvent.tab()
    await expect(checkbox).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(checkbox).toBeChecked()
    await userEvent.keyboard(' ')
    await expect(checkbox).not.toBeChecked()
  },
}

const onCambio = fn()

/** Si la app no acepta el cambio, la casilla sigue diciendo lo que dicen los datos. */
export const CambioRechazado: Story = {
  render: (args) => ({
    props: { ...args, value: false, onCambio },
    template: `<robur-checkbox [label]="label" [checked]="value" (checkedChange)="onCambio($event)" />`,
  }),
  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', { name: 'Flexiones' })
    // Dos veces: cada intento se avisa.
    for (const times of [1, 2]) {
      await userEvent.click(checkbox)
      await expect(onCambio).toHaveBeenCalledTimes(times)
      await expect(onCambio).toHaveBeenLastCalledWith(true)
      await waitFor(() => expect(checkbox).not.toBeChecked())
    }
  },
}

const LARGO = 'Press de hombro con mancuernas en banco inclinado: electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Una etiqueta y una ayuda largas a 320 px, también sin espacios. */
export const CasosLimite: Story = {
  args: { label: LARGO, hint: LARGO },
  render: (args) => ({
    props: { ...args },
    template: `<div class="w-80"><robur-checkbox [label]="label" [hint]="hint" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.w-80')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    const checkbox = within(canvasElement).getByRole('checkbox', { name: LARGO })
    await expect(checkbox).toHaveAccessibleDescription(LARGO)
  },
}
