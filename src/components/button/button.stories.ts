import type { Meta, StoryObj } from '@storybook/angular-vite'
import { argsToTemplate, moduleMetadata } from '@storybook/angular-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { IconComponent } from '../icon'
import { ButtonComponent } from './button.component'

// Las entradas del componente, el contenido del botón y el clic nativo.
type Args = {
  variant?: 'primary' | 'secondary' | 'danger' | 'text'
  fullWidth?: boolean
  loading?: boolean
  disabled?: boolean
  content: string
  onClick: (event: Event) => void
}

const meta: Meta<Args> = {
  title: 'Componentes/Button',
  component: ButtonComponent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [IconComponent] })],
  args: { content: 'Guardar sesión', onClick: fn() },
  // `content` es lo que va entre las etiquetas (<ng-content>), no una entrada del componente.
  argTypes: { content: { control: 'text', table: { category: 'content' } } },
  render: (args) => ({
    props: args,
    template: `<robur-button ${argsToTemplate(args, { exclude: ['content', 'onClick'] })} (click)="onClick($event)">{{ content }}</robur-button>`,
  }),
}

export default meta
type Story = StoryObj<Args>

export const Primary: Story = {}

export const Secondary: Story = { args: { variant: 'secondary', content: 'Cancelar' } }

export const Danger: Story = { args: { variant: 'danger', content: 'Borrar sesión' } }

export const Text: Story = { args: { variant: 'text', content: 'Añadir ejercicio' } }

/** Un botón deshabilitado no lanza su acción. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button')
    await expect(button).toBeDisabled()
    button.click()
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

/** Mientras carga, el botón conserva su texto: sirve igual para guardar que para borrar. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Guardar sesión' })
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toHaveAttribute('aria-disabled', 'true')
  },
}

/** Junto a un botón de varias líneas, el corto no se estira en alto ni parte su palabra. */
export const EnFila: Story = {
  render: () => ({
    template: `
      <div class="flex w-80 gap-3">
        <robur-button variant="danger">Borrar la sesión y todos sus ejercicios</robur-button>
        <robur-button variant="secondary">Cancelar</robur-button>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const [long, short] = within(canvasElement).getAllByRole('button')
    await expect(short.offsetHeight).toBeLessThan(long.offsetHeight)
  },
}

/** Un icono delante del texto, con su hueco. */
export const ConIcono: Story = {
  render: () => ({ template: '<robur-button><robur-icon name="check" />Guardar sesión</robur-button>' }),
  play: async ({ canvasElement }) => {
    const label = within(canvasElement).getByRole('button', { name: 'Guardar sesión' }).querySelector('span')!
    await expect(getComputedStyle(label).display).toContain('flex')
    await expect(getComputedStyle(label).columnGap).toBe('8px')
  },
}

export const FullWidth: Story = {
  args: { fullWidth: true },
  parameters: { layout: 'padded' },
}

/** Comprueba que un clic llama a `onClick`. */
export const Interaccion: Story = {
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Guardar sesión' })
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

/** Sin ratón: llega con Tab y Enter o Espacio lanzan la acción. */
export const Teclado: Story = {
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Guardar sesión' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
}

const submit = fn()

/** Dos clics sin ninguna pausa, antes de que Angular repinte: el formulario se envía una vez. */
export const DobleClic: Story = {
  render: (args) => ({
    props: {
      ...args,
      saving: false,
      send: (event: Event) => {
        event.preventDefault()
        submit()
      },
    },
    template: `
      <form (submit)="send($event)">
        <robur-button type="submit" [loading]="saving" (click)="onClick($event); saving = true">{{ content }}</robur-button>
      </form>
    `,
  }),
  play: async ({ canvasElement, args }) => {
    submit.mockClear()
    const button = within(canvasElement).getByRole('button')
    button.click()
    button.click()
    await expect(submit).toHaveBeenCalledOnce()
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

/** Texto largo, también sin espacios, a 320 px. Al cargar, el formulario se envía una vez y el botón no pierde el foco. */
export const CasosLimite: Story = {
  args: {
    content: 'Guardar la sesión de hoy y copiarla en Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente',
  },
  // El botón pasa a `loading` en el propio clic, antes del envío.
  render: (args) => ({
    props: {
      ...args,
      saving: false,
      send: (event: Event) => {
        event.preventDefault()
        submit()
      },
    },
    template: `
      <form class="flex w-80 flex-col items-start gap-4" (submit)="send($event)">
        <input aria-label="Nota" class="w-full rounded-md border border-control p-3.5" />
        <robur-button type="submit" [loading]="saving" (click)="onClick($event); saving = true">{{ content }}</robur-button>
      </form>
    `,
  }),
  play: async ({ canvasElement, args }) => {
    submit.mockClear()
    const button = within(canvasElement).getByRole('button')
    await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth)
    await expect(button.getBoundingClientRect().width).toBeLessThanOrEqual(320)

    button.focus()
    await userEvent.keyboard('{Enter}')
    // Con `disabled` en lugar de `aria-disabled`, un clic real podría no enviar el formulario. Aquí no
    // se ve, porque los eventos son simulados: si cambias cómo se bloquea, pruébalo a mano.
    await expect(submit).toHaveBeenCalledOnce()
    // Si el botón se deshabilita, el navegador le quita el foco al volver a pintar: hay que esperar.
    await new Promise((done) => setTimeout(done, 100))
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toHaveFocus()

    await userEvent.dblClick(button)
    await userEvent.keyboard('{Enter}')
    await userEvent.type(within(canvasElement).getByLabelText('Nota'), 'Bien{Enter}')
    await expect(args.onClick).toHaveBeenCalledOnce()
    await expect(submit).toHaveBeenCalledOnce()
  },
}
