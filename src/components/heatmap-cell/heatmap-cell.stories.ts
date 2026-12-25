import type { Meta, StoryObj } from '@storybook/angular-vite'
import { componentWrapperDecorator } from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { HeatmapCellComponent } from './heatmap-cell.component'

const meta: Meta<HeatmapCellComponent> = {
  title: 'Componentes/HeatmapCell',
  component: HeatmapCellComponent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { week: 14, sessions: 3 },
  decorators: [componentWrapperDecorator((story) => `<div class="grid w-64 grid-cols-7 gap-1">${story}</div>`)],
}

export default meta
type Story = StoryObj<HeatmapCellComponent>

export const Default: Story = {}

export const SinSesiones: Story = { args: { sessions: 0 } }

export const Rest: Story = { args: { rest: true, sessions: 0 } }

export const Current: Story = { args: { current: true } }

/** La app pondera las sesiones: dos sesiones largas pintan el nivel 4. */
export const ConNivel: Story = { args: { sessions: 2, level: 4 } }

/** Los cinco niveles, el descanso y la semana en curso. Comprueba que cada celda dice su dato en texto. */
export const Niveles: Story = {
  render: () => ({
    props: { levels: [0, 1, 2, 3, 4] },
    template: `
      @for (sessions of levels; track sessions) {
        <robur-heatmap-cell [week]="10 + sessions" [sessions]="sessions" />
      }
      <robur-heatmap-cell [week]="15" [sessions]="0" rest />
      <robur-heatmap-cell [week]="16" [sessions]="2" current />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Semana 11, 1 sesión' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Semana 15, descanso' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Semana 16, 2 sesiones, semana actual' })).toBeVisible()
  },
}

/** Sin ratón: llega con Tab y Enter la pulsa. */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const cell = within(canvasElement).getByRole('button', { name: 'Semana 14, 3 sesiones' })
    const onClick = fn()
    cell.addEventListener('click', onClick)
    await userEvent.tab()
    await expect(cell).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(onClick).toHaveBeenCalledOnce()
  },
}

/** Más sesiones que niveles hay, y la semana en curso con el foco: el contorno cambia al del foco. */
export const CasosLimite: Story = {
  args: { sessions: 12, current: true },
  play: async ({ canvasElement }) => {
    const cell = within(canvasElement).getByRole('button', { name: 'Semana 14, 12 sesiones, semana actual' })
    await expect(getComputedStyle(cell).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    const before = getComputedStyle(cell).outlineColor
    await userEvent.tab()
    await expect(cell).toHaveFocus()
    await expect(getComputedStyle(cell).outlineStyle).toBe('solid')
    await expect(getComputedStyle(cell).outlineColor).not.toBe(before)
  },
}
