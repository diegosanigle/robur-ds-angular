import type { Meta, StoryObj } from '@storybook/angular-vite'
import { componentWrapperDecorator } from '@storybook/angular-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { InputComponent } from './input.component'

const meta: Meta<InputComponent> = {
  title: 'Componentes/Input',
  component: InputComponent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { label: 'Nombre del ejercicio', placeholder: 'Press de hombro' },
  decorators: [componentWrapperDecorator((story) => `<div class="w-80">${story}</div>`)],
}

export default meta
type Story = StoryObj<InputComponent>

export const Default: Story = {}

export const ConAyuda: Story = { args: { hint: 'Tal y como aparecerá en tu biblioteca.' } }

export const ConError: Story = { args: { error: 'Escribe un nombre para el ejercicio.' } }

export const Numerico: Story = { args: { label: 'Peso (kg)', numeric: true, placeholder: '0' } }

export const Disabled: Story = { args: { disabled: true } }

/** Comprueba que la etiqueta está asociada al campo y que se puede escribir en él. */
export const Interaccion: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Nombre del ejercicio')
    await userEvent.type(input, 'Sentadilla')
    await expect(input).toHaveValue('Sentadilla')
  },
}

/** Sin ratón: llega con Tab y se escribe con el teclado. */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Nombre del ejercicio')
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await userEvent.keyboard('Remo')
    await expect(input).toHaveValue('Remo')
  },
}

/** El error que aparece después se anuncia: la zona que avisa ya estaba en la página, vacía. */
export const ErrorDespues: Story = {
  render: (args) => ({
    props: { ...args, error: '' },
    template: `<robur-input [label]="label" [placeholder]="placeholder" [error]="error" (focusout)="error = 'Escribe un nombre para el ejercicio.'" />`,
  }),
  play: async ({ canvasElement }) => {
    const live = canvasElement.querySelector<HTMLElement>('[aria-live="polite"]')!
    const field = within(canvasElement).getByLabelText('Nombre del ejercicio')
    await expect(live).toBeEmptyDOMElement()
    await userEvent.tab()
    await userEvent.tab()
    await waitFor(() => expect(live).toHaveTextContent('Escribe un nombre para el ejercicio.'))
    await expect(field).toHaveAccessibleDescription('Escribe un nombre para el ejercicio.')
  },
}

const LARGO =
  'Nombre del ejercicio tal y como quieres verlo en la biblioteca y en el historial: Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Textos largos, también sin espacios, a 320 px, y un error que se vacía al corregirlo. */
export const CasosLimite: Story = {
  args: { label: LARGO, error: LARGO, hint: 'Podrás cambiarlo después.' },
  render: (args) => ({
    props: args,
    template: `<robur-input [label]="label" [hint]="hint" [error]="error" (input)="error = ''" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const field = canvas.getByLabelText(LARGO)
    const box = field.closest('.w-80')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)

    await expect(field).toBeInvalid()
    await expect(field).toHaveAccessibleDescription(LARGO)

    await userEvent.tab()
    await expect(field).toHaveFocus()
    await expect(getComputedStyle(field).outlineStyle).toBe('none')

    await userEvent.type(field, 'Remo')
    await expect(field).toBeValid()
    await expect(canvas.getByText('Podrás cambiarlo después.')).toBeVisible()
    await expect(field).toHaveAccessibleDescription('Podrás cambiarlo después.')
  },
}

const onCambio = fn()

/** Un campo que solo acepta cifras: si la app no acepta lo escrito, el campo sigue diciendo lo que dicen los datos. */
export const CambioRechazado: Story = {
  render: (args) => ({
    props: { ...args, value: '', onCambio, accepts: (next: string) => /^\d*$/.test(next) },
    template: `<robur-input [label]="label" [value]="value" (valueChange)="onCambio($event); value = accepts($event) ? $event : value" />`,
  }),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Nombre del ejercicio')
    await userEvent.type(input, '1')
    await waitFor(() => expect(input).toHaveValue('1'))
    // La misma letra dos veces: cada intento se avisa.
    for (const times of [2, 3]) {
      await userEvent.type(input, 'a')
      await expect(onCambio).toHaveBeenCalledTimes(times)
      await expect(onCambio).toHaveBeenLastCalledWith('1a')
      await waitFor(() => expect(input).toHaveValue('1'))
    }
    await userEvent.type(input, '2')
    await waitFor(() => expect(input).toHaveValue('12'))
  },
}
