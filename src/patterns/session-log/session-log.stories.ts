import type { Meta, StoryObj } from '@storybook/angular-vite'
import { componentWrapperDecorator } from '@storybook/angular-vite'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { SessionLogComponent } from './session-log.component'
import type { SessionExercise } from './session-log.component'

const PLAN: Record<string, { id: string; name: string; target: string }[]> = {
  Empuje: [
    { id: 'press', name: 'Press de hombro', target: '3 series × 12 reps' },
    { id: 'flexiones', name: 'Flexiones', target: '3 series × 15 reps' },
  ],
  Tirón: [{ id: 'remo', name: 'Remo con banda', target: '3 series × 12 reps' }],
  Pierna: [{ id: 'sentadilla', name: 'Sentadilla', target: '4 series × 10 reps' }],
}

const build = (dayType: string, done: string[]): SessionExercise[] =>
  PLAN[dayType].map((exercise) => ({ ...exercise, completed: done.includes(exercise.id) }))
const toggle = (done: string[], change: { id: string; completed: boolean }) =>
  change.completed ? [...done, change.id] : done.filter((id) => id !== change.id)

// Las entradas y las salidas `dayTypeChange`, `exerciseChange` y `save`.
type Args = {
  dayTypes: string[]
  dayType: string
  exercises: SessionExercise[]
  saving?: boolean
  dayTypeChange: (dayType: string) => void
  exerciseChange: (change: { id: string; completed: boolean }) => void
  save: () => void
}

const meta: Meta<Args> = {
  title: 'Patrones/SessionLog',
  component: SessionLogComponent,
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: {
    dayTypes: Object.keys(PLAN),
    dayType: 'Empuje',
    exercises: build('Empuje', []),
    dayTypeChange: fn(),
    exerciseChange: fn(),
    save: fn(),
  },
  decorators: [componentWrapperDecorator((story) => `<div class="w-96">${story}</div>`)],
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

/** Mientras se guarda, el botón no guarda otra vez y no se aceptan cambios. */
export const Guardando: Story = {
  args: { saving: true },
  play: async ({ canvasElement, args }) => {
    const save = within(canvasElement).getByRole('button', { name: 'Guardar sesión' })
    await expect(save).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(save)
    await expect(args.save).not.toHaveBeenCalled()
    // Lo que se ve es lo que se está guardando: ni el tipo de día ni los ejercicios cambian.
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Tirón' }))
    const checkbox = within(canvasElement).getByRole('checkbox', { name: 'Press de hombro' })
    await userEvent.click(checkbox)
    await waitFor(() => expect(checkbox).not.toBeChecked())
    await expect(args.dayTypeChange).not.toHaveBeenCalled()
    await expect(args.exerciseChange).not.toHaveBeenCalled()
  },
}

/** Comprueba la regla de los tres toques: tipo de día, ejercicio hecho y guardar. */
export const TresToques: Story = {
  render: (args) => ({
    props: { ...args, dayType: 'Empuje', done: [] as string[], exercises: build('Empuje', []), build, toggle },
    template: `
      <robur-session-log
        [dayTypes]="dayTypes"
        [dayType]="dayType"
        [exercises]="exercises"
        (dayTypeChange)="dayType = $event; exercises = build(dayType, done)"
        (exerciseChange)="exerciseChange($event); done = toggle(done, $event); exercises = build(dayType, done)"
        (save)="save()"
      />`,
  }),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    // Un lector de pantalla dice cuántos ejercicios hay: son una lista.
    await expect(within(canvas.getByRole('list')).getAllByRole('listitem')).toHaveLength(2)
    await userEvent.click(within(canvas.getByRole('group', { name: 'Tipo de día' })).getByRole('button', { name: 'Pierna' }))
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Sentadilla' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar sesión' }))
    await expect(canvas.getByRole('checkbox', { name: 'Sentadilla' })).toBeChecked()
    await expect(args.save).toHaveBeenCalledOnce()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** En un móvil estrecho, con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: {
    dayTypes: [LONG, 'Tirón'],
    dayType: LONG,
    exercises: [{ id: 'largo', name: LONG, target: LONG, completed: false }],
  },
  decorators: [componentWrapperDecorator((story) => `<div data-testid="caja" class="w-80">${story}</div>`)],
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByTestId('caja')
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  },
}

/** El flujo entero sin ratón: elegir el tipo de día, marcar, desmarcar y guardar. */
export const Teclado: Story = {
  render: TresToques.render,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const chip = (name: string) => canvas.getByRole('button', { name })
    for (const name of ['Empuje', 'Tirón', 'Pierna']) {
      await userEvent.tab()
      await expect(chip(name)).toHaveFocus()
    }
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(chip('Pierna')).toHaveAttribute('aria-pressed', 'true'))
    await expect(chip('Empuje')).toHaveAttribute('aria-pressed', 'false')
    const exercise = await canvas.findByRole('checkbox', { name: 'Sentadilla' })
    await userEvent.tab()
    await expect(exercise).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(args.exerciseChange).toHaveBeenLastCalledWith({ id: 'sentadilla', completed: true })
    await userEvent.keyboard(' ')
    await expect(args.exerciseChange).toHaveBeenLastCalledWith({ id: 'sentadilla', completed: false })
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Guardar sesión' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.save).toHaveBeenCalledOnce()
  },
}

/** Si la app no acepta el cambio, el ejercicio sigue sin marcar: nadie cree que registró algo que no se guardó. */
export const CambioRechazado: Story = {
  play: async ({ canvasElement, args }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', { name: 'Press de hombro' })
    await userEvent.click(checkbox)
    await expect(args.exerciseChange).toHaveBeenCalledOnce()
    await expect(args.exerciseChange).toHaveBeenLastCalledWith({ id: 'press', completed: true })
    await waitFor(() => expect(checkbox).not.toBeChecked())
  },
}

/** Ni barra de progreso ni recuento, y un ejercicio sin marcar no se señala. */
export const SinObjetivos: Story = {
  args: { exercises: build('Empuje', ['press']) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const log = canvasElement.querySelector('section')!
    await expect(log).toHaveTextContent(
      /^Registrar sesión\s*Empuje\s*Tirón\s*Pierna\s*Press de hombro\s*3 series × 12 reps\s*Flexiones\s*3 series × 15 reps\s*Guardar sesión$/,
    )
    await expect(log.querySelectorAll('[role="progressbar"], progress, meter')).toHaveLength(0)
    // Guardar es la única acción principal y ocupa todo el ancho.
    const save = canvas.getByRole('button', { name: 'Guardar sesión' })
    await expect(getComputedStyle(save).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    await expect(Math.round(save.getBoundingClientRect().width)).toBe(Math.round(log.getBoundingClientRect().width))
  },
}
