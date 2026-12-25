import type { Meta, StoryObj } from '@storybook/angular-vite'
import { componentWrapperDecorator } from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { StatCardComponent } from './stat-card.component'

const meta: Meta<StatCardComponent> = {
  title: 'Componentes/StatCard',
  component: StatCardComponent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { label: 'Sesiones este mes', value: '14' },
  decorators: [componentWrapperDecorator((story) => `<div class="w-56">${story}</div>`)],
}

export default meta
type Story = StoryObj<StatCardComponent>

export const Surface: Story = {}

export const ConUnidad: Story = { args: { label: 'Volumen semanal', value: '2.480', unit: 'kg' } }

export const Inverse: Story = { args: { variant: 'inverse' } }

export const InverseSecondary: Story = {
  args: { variant: 'inverse', series: 'secondary', label: 'Peso máximo', value: '62,5', unit: 'kg' },
}

const LARGO = 'Press de hombro con mancuernas en banco inclinado: electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Una etiqueta larga parte en líneas, y la unidad pasa a la línea siguiente si no cabe junto a la cifra. */
export const CasosLimite: Story = {
  args: { label: LARGO, value: '12.480.000', unit: 'kg' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const box = canvasElement.querySelector('.w-56')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    const figure = canvas.getByText('12.480.000')
    // La cifra no se parte: ocupa una sola línea.
    await expect(getComputedStyle(figure).whiteSpace).toBe('nowrap')
    const value = figure.getBoundingClientRect()
    await expect(canvas.getByText('kg').getBoundingClientRect().top).toBeGreaterThanOrEqual(value.bottom - 1)
  },
}
