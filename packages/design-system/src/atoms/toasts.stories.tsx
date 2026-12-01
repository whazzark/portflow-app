import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useId } from 'react'
import { type ExternalToast, toast } from 'sonner'

import { Button } from '@portflow/design-system/atoms/button'
import { Toaster } from '@portflow/design-system/atoms/sonner'
import {
  showErrorToast,
  showInfoToast,
  showNeutralToast,
  showSuccessToast,
  showUndoToast,
  showWarningToast,
} from '@portflow/design-system/atoms/toasts'
import { cn } from '@portflow/design-system/lib/utils'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Toasts',
  component: Toaster,
  // The stories call the helpers themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

type Show = () => string | number

type ShowAgain = (message: string, options: ExternalToast) => string | number

// The functions of sonner that show a toast of the type a helper gave: a neutral toast has
// none, `toast` itself.
const SHOW_AGAIN: Readonly<Partial<Record<string, ShowAgain>>> = {
  success: toast.success,
  error: toast.error,
  warning: toast.warning,
  info: toast.info,
}

/**
 * Shows the toast a helper makes in the toaster `toasterId`, to stay. A helper gives a
 * toast no toaster, so sonner shows it in every toaster with no id: the toast is read back
 * from sonner, as the helper made it, then dismissed and shown again in its own toaster.
 */
function showInToaster(show: Show, toasterId: string) {
  const id = show()
  const made = toast.getHistory().find((item) => item.id === id)
  toast.dismiss(id)
  if (!made || !('title' in made) || typeof made.title !== 'string') {
    return
  }

  const showAgain = (made.type && SHOW_AGAIN[made.type]) || toast
  // The id of the toast is that of its toaster: shown twice, it is updated, not doubled.
  showAgain(made.title, { ...made, id: toasterId, toasterId, duration: Infinity })
}

type HelperToastProps = Readonly<{
  label: string
  /** Calls one helper: a function of the module, so that the toast is shown once. */
  show: Show
  /**
   * The height of the page the toast is drawn on: room for the toast and its offset, at a
   * phone width too, where its text wraps.
   */
  className: string
  /** Draws the page as a surface: a card under the toast. */
  onSurface?: boolean
}>

/**
 * The toast of one helper, open, drawn inside the panel of its theme: a toaster of its
 * own on a page that is its containing block (`transform-gpu`), as in the `Variants` of
 * `Atoms/Toast`.
 */
function HelperToast({ label, show, className, onSurface }: HelperToastProps) {
  const toasterId = useId()

  useEffect(() => {
    showInToaster(show, toasterId)
  }, [show, toasterId])

  const page = (
    <div className={cn('relative transform-gpu', className)}>
      <Toaster
        id={toasterId}
        position="top-left"
        offset={16}
        mobileOffset={16}
        containerAriaLabel={label}
      />
    </div>
  )

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{label}</figcaption>
      {onSurface ? <ThemeMatrixSurface>{page}</ThemeMatrixSurface> : page}
    </figure>
  )
}

function neutral() {
  return showNeutralToast('Export started')
}

function success() {
  return showSuccessToast('Vessel announced')
}

function info() {
  return showInfoToast('Weighing area 2 is unavailable from 14:00.')
}

function warning() {
  return showWarningToast('Hold 2 is almost full.')
}

// The label of an error of the API is a sentence or two: it wraps at a phone width.
function error() {
  return showErrorToast('The service cannot be reached. Try again in a moment.')
}

function undo() {
  return showUndoToast({ message: 'Weighing deleted', undoLabel: 'Undo', onUndo: () => {} })
}

/**
 * The toast of each helper in each theme, open and drawn in the panel, at the place of the
 * list: 16px from the corner of the page. `showNeutralToast` and `showUndoToast` stay on the
 * surface, edged with `border-strong`, the action of the undo toast in `primary`;
 * `showSuccessToast`, `showInfoToast`, `showWarningToast` and `showErrorToast` are filled with
 * the colour of their state. Each has a close button on its corner, in its colours. Tab to
 * a toast, to its close button or to its action to see its focus ring. Below
 * 600px Sonner widens a toast to the page. How long each stays: `OnThePage`.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <div className="flex flex-col gap-4">
        <HelperToast label="showNeutralToast" show={neutral} className="h-22" />
        <HelperToast label="showSuccessToast" show={success} className="h-22" />
        <HelperToast label="showInfoToast" show={info} className="h-28" />
        <HelperToast label="showWarningToast" show={warning} className="h-22" />
        <HelperToast
          label="showErrorToast, a label of two sentences"
          show={error}
          className="h-28"
        />
        <HelperToast label="showUndoToast" show={undo} className="h-26" />
        <HelperToast label="showUndoToast, on a surface" show={undo} className="h-26" onSurface />
      </div>
    </ThemeMatrix>
  ),
}

/**
 * The real toaster, in the theme of the toolbar, with the time each toast stays: a success
 * and an error stay the same time, Sonner's default of 4 seconds (ADR 0021), as do the
 * neutral, information and warning toasts; the undo toast offers its action for 8 seconds.
 * The time stops while the pointer is on the list or the focus is in it; Alt+T moves the
 * focus to it. The close button on the corner of a toast closes it before its time.
 */
export const OnThePage: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Toaster />
      <Button variant="outline" onClick={neutral}>
        Neutral
      </Button>
      <Button variant="outline" onClick={success}>
        Success
      </Button>
      <Button variant="outline" onClick={info}>
        Information
      </Button>
      <Button variant="outline" onClick={warning}>
        Warning
      </Button>
      <Button variant="outline" onClick={error}>
        Error
      </Button>
      <Button variant="destructive" onClick={undo}>
        Delete the weighing
      </Button>
    </div>
  ),
}
