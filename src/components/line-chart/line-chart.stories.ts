import type { Meta, StoryObj } from '@storybook/angular-vite'
import { componentWrapperDecorator } from '@storybook/angular-vite'
import { expect, within } from 'storybook/test'
import { LineChartComponent } from './line-chart.component'

const WEIGHTS = [
  { label: '05-10', value: 20 },
  { label: '12-10', value: 20 },
  { label: '19-10', value: 22.5 },
  { label: '26-10', value: 22.5 },
  { label: '02-11', value: 25 },
  { label: '09-11', value: 24 },
  { label: '16-11', value: 27.5 },
]

const meta: Meta<LineChartComponent> = {
  title: 'Componentes/LineChart',
  component: LineChartComponent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { title: 'Press de hombro, peso (kg)', data: WEIGHTS },
  decorators: [componentWrapperDecorator((story) => `<div class="w-96">${story}</div>`)],
}

export default meta
type Story = StoryObj<LineChartComponent>

export const Default: Story = {}

export const Inverse: Story = { args: { variant: 'inverse' } }

export const SegundaSerie: Story = { args: { variant: 'inverse', series: 'secondary' } }

export const UnSoloRegistro: Story = { args: { data: WEIGHTS.slice(0, 1) } }

/** Comprueba que la gráfica tiene nombre y que los datos se pueden leer sin ver la línea. */
export const Lectura: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('figure', { name: 'Press de hombro, peso (kg)' })).toBeVisible()
    await expect(canvas.getByRole('row', { name: '16-11 27,5' })).toBeInTheDocument()
  },
}

const LARGO = 'Press de hombro con mancuernas en banco inclinado: electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Un título largo parte en líneas, dos registros pueden ser del mismo día y dos fechas largas no se tocan. */
export const CasosLimite: Story = {
  args: {
    title: LARGO,
    data: [
      { label: 'miércoles 12 de marzo', value: 20 },
      { label: 'miércoles 12 de marzo', value: 22.5 },
      { label: 'miércoles 23 de septiembre', value: 25 },
    ],
  },
  render: (args) => ({
    props: { ...args },
    template: `<div class="w-80"><robur-line-chart [title]="title" [data]="data" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const box = canvasElement.querySelector('.w-80')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    await expect(canvas.getAllByRole('row')).toHaveLength(3)
    const [first, last] = canvas.getAllByText(/^miércoles/, { selector: 'span' })
    await expect(last.getBoundingClientRect().left - first.getBoundingClientRect().right).toBeGreaterThanOrEqual(12)
  },
}
