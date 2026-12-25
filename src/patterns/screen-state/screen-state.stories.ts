import { signal } from '@angular/core'
import type { Meta, StoryObj } from '@storybook/angular-vite'
import { argsToTemplate, componentWrapperDecorator, moduleMetadata } from '@storybook/angular-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { ButtonComponent } from '../../components/button'
import { ScreenStateComponent } from './screen-state.component'

// Las entradas y la salida `retry`.
type Args = {
  state: 'loading' | 'error'
  message?: string
  retry?: () => void
}

const meta: Meta<Args> = {
  title: 'Patrones/ScreenState',
  component: ScreenStateComponent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { state: 'loading' },
  // Con `retry` en los args, la plantilla lo escucha; sin él, el error no ofrece reintento.
  render: (args) => ({
    props: args,
    template: args.retry
      ? `<robur-screen-state ${argsToTemplate(args, { exclude: ['retry'] })} (retry)="retry()" />`
      : `<robur-screen-state ${argsToTemplate(args)} />`,
  }),
  decorators: [componentWrapperDecorator((story) => `<div class="w-96">${story}</div>`)],
}

export default meta
type Story = StoryObj<Args>

export const Loading: Story = {}

export const WithError: Story = { args: { state: 'error', retry: fn() } }

/** Comprueba que el error se anuncia y que Reintentar avisa. */
export const Interaccion: Story = {
  args: { state: 'error', message: 'No hay conexión. Vuelve a intentarlo cuando la tengas.', retry: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('alert')).toHaveTextContent('No hay conexión')
    await userEvent.click(canvas.getByRole('button', { name: 'Reintentar' }))
    await expect(args.retry).toHaveBeenCalledOnce()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** En un móvil estrecho, con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: { state: 'error', message: LONG, retry: fn() },
  decorators: [componentWrapperDecorator((story) => `<div data-testid="caja" class="w-80">${story}</div>`)],
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByTestId('caja')
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  },
}

const step = signal<'error' | 'loading' | 'ready'>('error')

/** Al reintentar, el botón desaparece: el foco sigue en la pantalla mientras carga y cuando llegan los datos. */
export const Reintento: Story = {
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  render: () => {
    step.set('error')
    return {
      props: {
        step,
        reload: () => {
          step.set('loading')
          setTimeout(() => step.set('ready'), 300)
        },
      },
      template: `<section aria-label="Semana">
        @if (step() === 'ready') {
          <robur-button>Ver semana</robur-button>
        } @else {
          <robur-screen-state [state]="step()" (retry)="reload()" />
        }
      </section>`,
    }
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const screen = canvas.getByRole('region', { name: 'Semana' })
    await userEvent.click(canvas.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(canvas.getByRole('status')).toBeVisible())
    await waitFor(() => expect(screen.contains(document.activeElement)).toBe(true), { timeout: 200 })
    const next = await canvas.findByRole('button', { name: 'Ver semana' })
    await waitFor(() => expect(screen.contains(document.activeElement)).toBe(true))
    await userEvent.tab()
    await expect(next).toHaveFocus()
  },
}

/** Si vuelve a fallar, el reintento ha terminado: una recarga posterior no mueve el foco de quien ya lo ha soltado. */
export const ReintentoFallido: Story = {
  render: () => {
    step.set('error')
    return {
      props: {
        step,
        reload: () => {
          step.set('loading')
          setTimeout(() => step.set('error'), 500)
          setTimeout(() => step.set('loading'), 1000)
        },
      },
      template: '<robur-screen-state [state]="step()" (retry)="reload()" />',
    }
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(canvas.getByRole('status')).toBeVisible())
    await waitFor(() => expect(canvas.getByRole('alert')).toBeVisible())
    await new Promise((done) => setTimeout(done, 100))
    await expect(document.body).not.toHaveFocus()
    // Suelta el foco, y la pantalla vuelve a cargar sola.
    ;(document.activeElement as HTMLElement).blur()
    await waitFor(() => expect(canvas.getByRole('status')).toBeVisible())
    await new Promise((done) => setTimeout(done, 100))
    await expect(document.body).toHaveFocus()
  },
}

/** Sin nadie que escuche el reintento, el error se explica y no ofrece un botón que no haría nada. */
export const SinReintento: Story = {
  args: { state: 'error' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('alert')).toHaveTextContent('Comprueba la conexión y vuelve a intentarlo.')
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/** Con un mensaje vacío explica el error igual que sin mensaje: no deja un hueco. */
export const MensajeVacio: Story = {
  args: { state: 'error', message: '', retry: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('Comprueba la conexión y vuelve a intentarlo.')).toBeVisible()
    // Reintentar es una acción secundaria: no lleva fondo.
    const retry = canvas.getByRole('button', { name: 'Reintentar' })
    await expect(getComputedStyle(retry).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  },
}
