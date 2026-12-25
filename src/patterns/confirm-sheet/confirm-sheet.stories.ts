import type { Meta, StoryObj } from '@storybook/angular-vite'
import { moduleMetadata } from '@storybook/angular-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { ButtonComponent } from '../../components/button'
import { ConfirmSheetComponent } from './confirm-sheet.component'

// Las entradas y las salidas `confirm` y `cancel`.
type Args = {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  loading?: boolean
  confirm: () => void
  cancel: () => void
}

const meta: Meta<Args> = {
  title: 'Patrones/ConfirmSheet',
  component: ConfirmSheetComponent,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: {
    open: true,
    title: '¿Borrar esta sesión?',
    description: 'Se borran también sus ejercicios y deja de contar en el heatmap.',
    confirmLabel: 'Borrar sesión',
    confirm: fn(),
    cancel: fn(),
  },
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

/** Mientras se confirma, la hoja no se cierra: ni con Cancelar, ni con Cerrar, ni con Escape. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement, args }) => {
    const dialog = within(canvasElement.ownerDocument.body).getByRole<HTMLDialogElement>('dialog', { name: '¿Borrar esta sesión?' })
    const confirm = within(dialog).getByRole('button', { name: 'Borrar sesión' })
    await expect(confirm).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(confirm)
    await expect(args.confirm).not.toHaveBeenCalled()
    await expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cerrar' }))
    // Lo que lanza el navegador con Escape: primero `cancel` y, si nadie lo impide, `close`.
    await expect(dialog.dispatchEvent(new Event('cancel', { cancelable: true }))).toBe(false)
    dialog.close()
    await new Promise((done) => setTimeout(done, 100))
    await expect(dialog).toBeVisible()
    await expect(args.cancel).not.toHaveBeenCalled()
  },
}

/** Comprueba que confirmar y cancelar llaman cada uno a lo suyo. */
export const Interaccion: Story = {
  play: async ({ canvasElement, args }) => {
    const dialog = within(canvasElement.ownerDocument.body).getByRole('dialog', { name: '¿Borrar esta sesión?' })
    // Ninguna de las dos lleva fondo; la de borrar va en el color de peligro. Las dos miden lo mismo.
    const danger = within(dialog).getByRole('button', { name: 'Borrar sesión' })
    const secondary = within(dialog).getByRole('button', { name: 'Cancelar' })
    for (const button of [danger, secondary]) await expect(getComputedStyle(button).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    await expect(getComputedStyle(danger).color).not.toBe(getComputedStyle(secondary).color)
    await expect(danger.offsetWidth).toBe(secondary.offsetWidth)
    await expect(danger.getBoundingClientRect().top).toBeLessThan(secondary.getBoundingClientRect().top)
    await userEvent.click(danger)
    await expect(args.confirm).toHaveBeenCalledOnce()
    await userEvent.click(secondary)
    await expect(args.cancel).toHaveBeenCalledOnce()
  },
}

/** Se abre desde un botón y, al cancelar, el foco vuelve a él. Es el ejemplo de la documentación. */
export const ConBoton: Story = {
  tags: ['example'],
  args: { open: false },
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  render: (args) => ({
    props: { ...args, open: false },
    template: `<div class="p-5">
      <robur-button variant="danger" (click)="open = true">Borrar sesión</robur-button>
      <robur-confirm-sheet [title]="title" [description]="description" [confirmLabel]="confirmLabel" [open]="open" (confirm)="open = false" (cancel)="open = false" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Borrar sesión' })
    await userEvent.click(trigger)
    const dialog = canvas.getByRole('dialog', { name: '¿Borrar esta sesión?' })
    await waitFor(() => expect(dialog).toBeVisible())
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    await waitFor(() => expect(dialog).not.toBeVisible())
    await expect(trigger).toHaveFocus()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** Con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: { title: LONG, description: LONG, confirmLabel: LONG },
  play: async ({ canvasElement }) => {
    const dialog = within(canvasElement).getByRole('dialog')
    await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth)
    // Una palabra corta no se parte por la mitad: «Cancelar» sigue en una línea.
    await expect(within(dialog).getByRole('button', { name: 'Cancelar' }).clientHeight).toBeLessThan(60)
  },
}

/** Al borrar una fila, el botón que abrió la hoja desaparece con ella: el foco se queda en la lista. */
export const BorrarFila: Story = {
  args: { open: false },
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  render: (args) => ({
    props: { ...args, rows: ['Empuje', 'Tirón'], target: '', without: (rows: string[], target: string) => rows.filter((row) => row !== target) },
    template: `<ul class="flex flex-col gap-2 p-5">
        @for (row of rows; track row) {
          <li><robur-button variant="text" (click)="target = row">Quitar {{ row }}</robur-button></li>
        }
      </ul>
      <robur-confirm-sheet [title]="title" [description]="description" [confirmLabel]="confirmLabel" [open]="target !== ''" (confirm)="rows = without(rows, target); target = ''" (cancel)="target = ''" />`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Quitar Tirón' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Borrar sesión' }))
    await waitFor(() => expect(canvas.queryByRole('button', { name: 'Quitar Tirón' })).toBeNull())
    await waitFor(() => expect(canvas.getByRole('list')).toHaveFocus())
    // Al cambiar de ventana el navegador también lanza blur: el foco sigue siendo suyo.
    canvas.getByRole('list').dispatchEvent(new FocusEvent('blur'))
    await expect(canvas.getByRole('list')).toHaveFocus()
    // Y desde ahí se sigue con el teclado.
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Quitar Empuje' })).toHaveFocus()
  },
}

/** Cerrar la hoja de cualquier forma equivale a cancelar: con el botón Cerrar y con Escape. */
export const CerrarCancela: Story = {
  play: async ({ canvasElement, args }) => {
    const dialog = within(canvasElement.ownerDocument.body).getByRole<HTMLDialogElement>('dialog', { name: '¿Borrar esta sesión?' })
    await expect(within(dialog).getByText('Se borran también sus ejercicios y deja de contar en el heatmap.')).toBeVisible()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cerrar' }))
    await expect(args.cancel).toHaveBeenCalledTimes(1)
    // Lo que lanza el navegador con Escape.
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    await expect(args.cancel).toHaveBeenCalledTimes(2)
    // Y tocando fuera: el toque le llega al propio <dialog>.
    await userEvent.click(dialog)
    await expect(args.cancel).toHaveBeenCalledTimes(3)
  },
}
