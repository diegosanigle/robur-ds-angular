import type { Meta, StoryObj } from '@storybook/angular-vite'
import { argsToTemplate, componentWrapperDecorator } from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { TabsComponent } from './tabs.component'
import type { Tab } from './tabs.component'

const TABS: Tab[] = [
  { value: 'semana', label: 'Semana' },
  { value: 'mes', label: 'Mes' },
  { value: 'ano', label: 'Año' },
]

// Las entradas y la salida `change`.
type Args = {
  label: string
  tabs: Tab[]
  value: string
  change: (value: string) => void
}

const meta: Meta<Args> = {
  title: 'Componentes/Tabs',
  component: TabsComponent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { label: 'Periodo', tabs: TABS, value: 'semana', change: fn() },
  decorators: [componentWrapperDecorator((story) => `<div class="w-80">${story}</div>`)],
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const DosPestanas: Story = { args: { tabs: TABS.slice(0, 2) } }

export const ConContenido: Story = {
  render: (args) => ({
    props: args,
    template: `<robur-tabs ${argsToTemplate(args)}><p class="text-body">Tres sesiones esta semana.</p></robur-tabs>`,
  }),
}

/** Comprueba el uso con teclado: la flecha derecha pasa a la pestaña siguiente y le da el foco. */
export const Interaccion: Story = {
  parameters: { states: ['selected'] },
  render: (args) => ({
    props: { ...args, value: 'semana' },
    template: `<robur-tabs [label]="label" [tabs]="tabs" [value]="value" (change)="value = $event"><p class="text-body">Periodo: {{ value }}</p></robur-tabs>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    const mes = canvas.getByRole('tab', { name: 'Mes' })
    await expect(mes).toHaveAttribute('aria-selected', 'true')
    await expect(mes).toHaveFocus()
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Periodo: mes')
  },
}

/** Una etiqueta larga a 320 px, un valor con espacios, un valor que no existe y una flecha con Alt, que es del navegador. */
export const CasosLimite: Story = {
  args: {
    tabs: [
      { value: 'a', label: 'Mes' },
      { value: 'b b', label: 'Entrenamientos completados' },
      { value: 'c', label: 'Año' },
    ],
    value: 'b b',
    change: fn(),
  },
  render: (args) => ({
    props: { ...args },
    template: `<robur-tabs [label]="label" [tabs]="tabs" [value]="value" (change)="change($event)"><p class="text-body">Contenido</p></robur-tabs><robur-tabs label="Sin activa" [tabs]="tabs" value="otra" />`,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const [first, second] = canvas.getAllByRole('tablist').map((list) => within(list).getAllByRole('tab'))
    const box = canvasElement.querySelector('.w-80')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    const widths = first.map((tab) => Math.round(tab.getBoundingClientRect().width))
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1)
    await expect(canvas.getByRole('tabpanel')).toHaveAccessibleName('Entrenamientos completados')

    // Sin ninguna activa, se llega a la primera con Tab.
    await expect(second[0]).toHaveAttribute('tabindex', '0')

    first[1].focus()
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}')
    await expect(args.change).not.toHaveBeenCalled()
    await userEvent.keyboard('{ArrowLeft}')
    await expect(args.change).toHaveBeenLastCalledWith('a')
  },
}
