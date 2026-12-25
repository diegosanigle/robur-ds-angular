import type { Meta, StoryObj } from '@storybook/angular-vite'
import { argsToTemplate, componentWrapperDecorator, moduleMetadata } from '@storybook/angular-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { ButtonComponent } from '../button'
import { SheetComponent } from './sheet.component'

const content = '<p class="text-body">Tres sesiones: empuje, tirón y pierna.</p>'

// Las entradas y la salida `close`.
type Args = {
  open: boolean
  title: string
  close: () => void
}

const meta: Meta<Args> = {
  title: 'Componentes/Sheet',
  component: SheetComponent,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: { open: true, close: fn(), title: 'Semana 14' },
  render: (args) => ({ props: args, template: `<robur-sheet ${argsToTemplate(args)}>${content}</robur-sheet>` }),
  decorators: [moduleMetadata({ imports: [ButtonComponent] }), componentWrapperDecorator((story) => `<div class="min-h-80 p-5">${story}</div>`)],
}

export default meta
type Story = StoryObj<Args>

export const Open: Story = {}

/** Comprueba el ciclo completo: se abre desde un botón, se cierra y el foco vuelve al botón que la abrió. */
export const Interaccion: Story = {
  parameters: { states: ['closed', 'open'] },
  args: { open: false },
  render: (args) => ({
    props: { ...args, open: false },
    template: `<robur-button (click)="open = true">Ver semana</robur-button><robur-sheet [title]="title" [open]="open" (close)="open = false">${content}</robur-sheet>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Ver semana' })
    await userEvent.click(trigger)
    const sheet = canvas.getByRole('dialog', { name: 'Semana 14' })
    await expect(sheet).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Cerrar' }))
    await waitFor(() => expect(sheet).not.toBeVisible())
    await expect(trigger).toHaveFocus()
  },
}

const closed = fn()

/** Con Escape avisa una sola vez, y se cierra porque la pantalla cambia `open`. */
export const Escape: Story = {
  render: (args) => ({
    props: { ...args, open: true, closed },
    template: `<robur-sheet [title]="title" [open]="open" (close)="closed(); open = false">${content}</robur-sheet>`,
  }),
  play: async ({ canvasElement }) => {
    closed.mockClear()
    const sheet = within(canvasElement).getByRole<HTMLDialogElement>('dialog', { name: 'Semana 14' })
    // Lo que lanza el navegador con Escape: primero `cancel` y, si nadie lo impide, `close`.
    if (sheet.dispatchEvent(new Event('cancel', { cancelable: true }))) sheet.close()
    await waitFor(() => expect(sheet).not.toBeVisible())
    await new Promise((done) => setTimeout(done, 100))
    await expect(closed).toHaveBeenCalledOnce()
  },
}

/** Sin ratón: Enter la abre, el foco va a Cerrar, Enter la cierra y el foco vuelve al botón. */
export const Teclado: Story = {
  tags: ['example'],
  args: Interaccion.args,
  render: Interaccion.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Ver semana' })
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const sheet = canvas.getByRole('dialog', { name: 'Semana 14' })
    await waitFor(() => expect(sheet).toBeVisible())
    await expect(canvas.getByRole('button', { name: 'Cerrar' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(sheet).not.toBeVisible())
    await expect(trigger).toHaveFocus()
  },
}

/** La hoja vive dentro de la fila que se quita: desaparece abierta, y el foco se queda en la lista. */
export const QuitarAbierta: Story = {
  args: { open: false },
  render: (args) => ({
    props: { ...args, open: false, row: true },
    template: `<ul>
      @if (row) {
        <li>
          <robur-button (click)="open = true">Ver semana</robur-button>
          <robur-sheet [title]="title" [open]="open" (close)="open = false"><robur-button (click)="row = false">Quitar semana</robur-button></robur-sheet>
        </li>
      }
    </ul>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Ver semana' }))
    await userEvent.click(await canvas.findByRole('button', { name: 'Quitar semana' }))
    await waitFor(() => expect(canvas.getByRole('list')).toHaveFocus())
  },
}

/** Es modal, y tocar fuera avisa; tocar dentro, no. */
export const TocarFuera: Story = {
  play: async ({ canvasElement, args }) => {
    const sheet = await within(canvasElement).findByRole<HTMLDialogElement>('dialog', { name: 'Semana 14' })
    await expect(sheet.matches(':modal')).toBe(true)
    await userEvent.click(within(sheet).getByText('Tres sesiones: empuje, tirón y pierna.'))
    await expect(args.close).not.toHaveBeenCalled()
    // Un toque en el velo le llega al propio <dialog>.
    await userEvent.click(sheet)
    await expect(args.close).toHaveBeenCalledOnce()
  },
}

/** Si la pantalla deja la hoja abierta, cada Escape avisa una sola vez. */
export const EscapeRepetida: Story = {
  play: async ({ canvasElement, args }) => {
    const sheet = await within(canvasElement).findByRole<HTMLDialogElement>('dialog', { name: 'Semana 14' })
    // Lo que lanza Chrome: la primera Escape se puede impedir; la segunda no, y llegan `cancel` y `close`.
    for (const times of [1, 3]) {
      await expect(sheet.dispatchEvent(new Event('cancel', { cancelable: true }))).toBe(false)
      await expect(args.close).toHaveBeenCalledTimes(times)
      sheet.dispatchEvent(new Event('cancel'))
      sheet.close()
      await waitFor(() => expect(args.close).toHaveBeenCalledTimes(times + 1))
      await new Promise((done) => setTimeout(done, 50))
      await expect(args.close).toHaveBeenCalledTimes(times + 1)
      await expect(sheet).toBeVisible()
    }
  },
}

const LARGO = 'Press de hombro con mancuernas en banco inclinado: electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Un título largo, más contenido del que cabe y un arrastre que empieza dentro y acaba fuera, como al seleccionar texto. */
export const CasosLimite: Story = {
  args: { title: LARGO },
  render: (args) => ({
    props: { ...args },
    template: `<robur-sheet [title]="title" [open]="open" (close)="close()">${'<p class="text-body">Serie</p>'.repeat(60)}</robur-sheet>`,
  }),
  play: async ({ canvasElement, args }) => {
    const sheet = await within(canvasElement).findByRole<HTMLDialogElement>('dialog', { name: LARGO })
    await expect(sheet.scrollWidth).toBeLessThanOrEqual(sheet.clientWidth)
    await expect(sheet.offsetHeight).toBeLessThanOrEqual(window.innerHeight)
    await expect(sheet.scrollHeight).toBeGreaterThan(sheet.clientHeight)

    // Lo que lanza el navegador: se pulsa en el texto, se suelta en el velo y el clic le llega al <dialog>.
    canvasElement.querySelector('p')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }))
    sheet.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }))
    await expect(args.close).not.toHaveBeenCalled()
    // Un toque que empieza en el velo sí avisa.
    await userEvent.click(sheet)
    await expect(args.close).toHaveBeenCalledOnce()
  },
}
