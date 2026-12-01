import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useId } from 'react'
import { type ExternalToast, toast } from 'sonner'

import { Button } from '@portflow/design-system/atoms/button'
import { Toaster } from '@portflow/design-system/atoms/sonner'
import { cn } from '@portflow/design-system/lib/utils'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Toast',
  component: Toaster,
  // The stories show every kind themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

type Kind = 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'loading'

const SHOW: Readonly<Record<Kind, (message: string, options: ExternalToast) => string | number>> = {
  neutral: toast,
  success: toast.success,
  warning: toast.warning,
  error: toast.error,
  info: toast.info,
  loading: toast.loading,
}

type ShownToastProps = Readonly<{
  label: string
  kind: Kind
  message: string
  options?: ExternalToast
  /**
   * The height of the page the toast is drawn on: room for the toast and its offset, at a
   * phone width too, where its text wraps.
   */
  className: string
  /** Draws the page as a surface: a card under the toast. */
  onSurface?: boolean
}>

/**
 * One toast, open, drawn inside the panel of its theme: a toaster of its own, which shows
 * only the toasts given its id, on a page that is its containing block (`transform-gpu`):
 * Sonner places its list `fixed`, here in that page as in the window. The toast is shown on
 * mount and stays (`duration: Infinity`).
 */
function ShownToast({ label, kind, message, options, className, onSurface }: ShownToastProps) {
  const toasterId = useId()

  useEffect(() => {
    // The id of the toast is that of its toaster: shown twice, it is updated, not doubled.
    SHOW[kind](message, { ...options, id: toasterId, toasterId, duration: Infinity })
  }, [kind, message, options, toasterId])

  // When the focus leaves a list, Sonner gives it back to where it came from: from one
  // toaster to the next, Tab would come back to the toast before. The page keeps the list
  // from noting where the focus came from, so that Tab walks through every toast; the
  // `OnThePage` story keeps Sonner's behaviour.
  const page = (
    <div
      className={cn('relative transform-gpu', className)}
      onFocusCapture={(event) => event.stopPropagation()}
    >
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

const ACTION = { label: 'Open', onClick: () => {} }

const WITH_EVERYTHING: ExternalToast = {
  description: 'Hold 3 of the vessel',
  action: ACTION,
  closeButton: true,
}

/** Every kind of toast, alone, then with a description, an action and the close button. */
function AllKinds() {
  return (
    <div className="flex flex-col gap-4">
      <ShownToast label="Neutral" kind="neutral" message="Export started" className="h-22" />
      <ShownToast label="Success" kind="success" message="Weighing recorded" className="h-22" />
      <ShownToast label="Warning" kind="warning" message="Hold almost full" className="h-22" />
      <ShownToast label="Error" kind="error" message="The weighing was refused" className="h-22" />
      <ShownToast
        label="Information"
        kind="info"
        message="The weighbridge restarts at 14:00."
        className="h-28"
      />
      <ShownToast
        label="Loading: the spinner turns"
        kind="loading"
        message="Exporting the weighings"
        className="h-22"
      />
      <ShownToast
        label="Undo, on a surface: a neutral toast with its action"
        kind="neutral"
        message="Weighing deleted"
        options={{ action: { label: 'Undo', onClick: () => {} } }}
        className="h-26"
        onSurface
      />
      <ShownToast
        label="Neutral, with a description, an action and the close button"
        kind="neutral"
        message="Vessel announced"
        options={WITH_EVERYTHING}
        className="h-28"
      />
      <ShownToast
        label="Success, with a description, an action and the close button"
        kind="success"
        message="Weighing recorded"
        options={WITH_EVERYTHING}
        className="h-28"
      />
      <ShownToast
        label="Warning, with a description, an action and the close button"
        kind="warning"
        message="Hold almost full"
        options={WITH_EVERYTHING}
        className="h-28"
      />
      <ShownToast
        label="Error, with a description that wraps, an action and the close button"
        kind="error"
        message="The weighing was refused"
        options={{
          ...WITH_EVERYTHING,
          description: 'The gross weight of truck AB-123-CD is below its tare.',
        }}
        className="h-44"
      />
      <ShownToast
        label="Information, with a description, an action and the close button"
        kind="info"
        message="The weighbridge restarts at 14:00."
        options={WITH_EVERYTHING}
        className="h-32"
      />
    </div>
  )
}

/**
 * Every kind of toast in each theme, open and drawn in the panel, at the place of the list:
 * 16px from the corner of the page. A neutral toast stays on the surface, edged with
 * `border-strong`; a success, a warning, an error and an information are filled with the
 * colour of their state, their action swapping the two colours. Tab to a toast, its action
 * or its close button to see its focus ring. Below 600px Sonner widens a toast to the page.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllKinds />
    </ThemeMatrix>
  ),
}

/**
 * The real toaster, in the theme of the toolbar: where the toasts appear on the page (the
 * bottom right corner, the whole width on a phone), how they stack, expand on hover and
 * leave when swiped or when their time is up. Alt+T moves the focus to the list.
 */
export const OnThePage: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Toaster />
      <Button variant="outline" onClick={() => toast('Vessel announced')}>
        Neutral
      </Button>
      <Button variant="outline" onClick={() => toast.success('Weighing recorded')}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.warning('Hold almost full')}>
        Warning
      </Button>
      <Button variant="outline" onClick={() => toast.error('The weighing was refused')}>
        Error
      </Button>
      <Button variant="outline" onClick={() => toast.info('The weighbridge restarts at 14:00.')}>
        Information
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          toast('Vessel announced', WITH_EVERYTHING)
          toast.success('Weighing recorded', WITH_EVERYTHING)
          toast.warning('Hold almost full', WITH_EVERYTHING)
          toast.error('The weighing was refused', WITH_EVERYTHING)
          toast.info('The weighbridge restarts at 14:00.', WITH_EVERYTHING)
        }}
      >
        Every kind, with an action
      </Button>
    </div>
  ),
}
