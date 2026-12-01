import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@portflow/design-system/atoms/alert-dialog'
import { Button } from '@portflow/design-system/atoms/button'

// Placeholder labels: which actions are confirmed, and their words, belong to the specs.
type DeleteDraftDialogProps = Readonly<{
  onConfirm?: () => void
  variant?: 'default' | 'destructive'
}>

function DeleteDraftDialog({ onConfirm, variant = 'destructive' }: DeleteDraftDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Delete the draft</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete the draft?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant={variant} onClick={onConfirm}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

async function openDialog(): Promise<HTMLElement> {
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')

  return screen.getByRole('alertdialog', { name: 'Delete the draft?' })
}

test('an alert dialog opens from the keyboard, named by its title and described by its description', async () => {
  render(<DeleteDraftDialog />)

  const dialog = await openDialog()
  expect(dialog).toBeVisible()
  expect(dialog).toHaveAccessibleDescription('This cannot be undone.')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('the focus goes to the least destructive action when it opens', async () => {
  render(<DeleteDraftDialog />)

  await openDialog()
  expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
})

test('the focus stays inside the alert dialog', async () => {
  render(<DeleteDraftDialog />)

  await openDialog()
  await userEvent.tab()
  expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus()
  await userEvent.tab()
  expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
})

test('Escape closes it and gives the focus back to the trigger', async () => {
  render(<DeleteDraftDialog />)

  await openDialog()
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Delete the draft' })).toHaveFocus()
})

test('a click outside does not close it', async () => {
  // The body takes `pointer-events: none` while a modal is open: the check is off so that
  // the click reaches the overlay, as a user's pointer would.
  const user = userEvent.setup({ pointerEventsCheck: 0 })
  render(<DeleteDraftDialog />)

  await user.click(screen.getByRole('button', { name: 'Delete the draft' }))
  const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]')
  expect(overlay).not.toBeNull()
  await user.click(overlay as Element)
  expect(screen.getByRole('alertdialog', { name: 'Delete the draft?' })).toBeVisible()
})

test('the cancel action closes it without confirming', async () => {
  const onConfirm = vi.fn<() => void>()
  render(<DeleteDraftDialog onConfirm={onConfirm} />)

  await openDialog()
  await userEvent.keyboard('{Enter}')
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  expect(onConfirm).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Delete the draft' })).toHaveFocus()
})

test('the confirm action confirms and closes it', async () => {
  const onConfirm = vi.fn<() => void>()
  render(<DeleteDraftDialog onConfirm={onConfirm} />)

  await openDialog()
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  expect(onConfirm).toHaveBeenCalledOnce()
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
})

test('it has no close button in its corner: the cancel action is the way out', async () => {
  render(<DeleteDraftDialog />)

  await openDialog()
  expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  expect(screen.getAllByRole('button')).toHaveLength(2)
})

test('the confirm action is a destructive button when it destroys, a primary one otherwise', async () => {
  const { unmount } = render(<DeleteDraftDialog />)

  await openDialog()
  const destructive = screen.getByRole('button', { name: 'Delete' })
  expect(destructive).toHaveAttribute('data-variant', 'destructive')
  expect(destructive).toHaveClass('bg-destructive', 'text-destructive-foreground', 'h-control')
  unmount()

  render(<DeleteDraftDialog variant="default" />)
  await openDialog()
  const primary = screen.getByRole('button', { name: 'Delete' })
  expect(primary).toHaveAttribute('data-variant', 'default')
  expect(primary).toHaveClass('bg-primary', 'text-primary-foreground')
})

test('the cancel action is an outlined button', async () => {
  render(<DeleteDraftDialog />)

  await openDialog()
  const cancel = screen.getByRole('button', { name: 'Cancel' })
  expect(cancel).toHaveAttribute('data-variant', 'outline')
  expect(cancel).toHaveClass('border', 'border-input', 'shadow-control', 'h-control')
})

test('an alert dialog takes the type, radius, shadow and colours of a dialog', async () => {
  render(<DeleteDraftDialog />)

  const dialog = await openDialog()
  expect(dialog).toHaveClass('rounded-card', 'shadow-dialog', 'bg-surface', 'text-text', 'p-6')
  expect(dialog).not.toHaveClass('rounded-lg', 'shadow-lg', 'bg-background')
  const title = screen.getByRole('heading', { name: 'Delete the draft?' })
  expect(title).toHaveClass('text-section-title')
  expect(title).not.toHaveClass('text-lg', 'font-semibold')
  const description = screen.getByText('This cannot be undone.')
  expect(description).toHaveClass('text-body', 'text-text-muted')
  expect(description).not.toHaveClass('text-sm', 'text-muted-foreground')
  const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]')
  expect(overlay).toHaveClass('bg-overlay')
  expect(overlay).not.toHaveClass('bg-black/50')
})

test('an alert dialog draws the border of a control in dark, where the overlay barely dims the page', async () => {
  render(<DeleteDraftDialog />)

  const dialog = await openDialog()
  expect(dialog).toHaveClass('border', 'dark:border-border-strong')
})

test('the header is left aligned at every width, the actions stack on a phone', async () => {
  render(<DeleteDraftDialog />)

  await openDialog()
  const header = screen.getByRole('heading', { name: 'Delete the draft?' }).parentElement
  expect(header).toHaveAttribute('data-slot', 'alert-dialog-header')
  expect(header).toHaveClass('flex', 'flex-col', 'gap-2')
  expect(header).not.toHaveClass('text-center', 'place-items-center')
  const footer = screen.getByRole('button', { name: 'Cancel' }).parentElement
  expect(footer).toHaveAttribute('data-slot', 'alert-dialog-footer')
  // The confirm action on top on a phone, on the right from `sm`: the order of a dialog.
  expect(footer).toHaveClass('flex-col-reverse', 'sm:flex-row', 'sm:justify-end')
})

test('an alert dialog taller than the window scrolls, within 1rem of each edge', async () => {
  render(<DeleteDraftDialog />)

  const dialog = await openDialog()
  expect(dialog).toHaveClass(
    'max-h-[calc(100%-2rem)]',
    'max-w-[calc(100%-2rem)]',
    'overflow-y-auto',
  )
  expect(dialog).toHaveClass('sm:max-w-lg')
})

test('an alert dialog fades without zooming when the user asks for reduced motion', async () => {
  render(<DeleteDraftDialog />)

  const dialog = await openDialog()
  expect(dialog).toHaveClass(
    'motion-reduce:data-[state=open]:zoom-in-100',
    'motion-reduce:data-[state=closed]:zoom-out-100',
  )
})

test('an alert dialog opens in the container it is given', () => {
  const container = document.createElement('section')
  document.body.append(container)
  render(
    <AlertDialog open>
      <AlertDialogContent container={container}>
        <AlertDialogTitle>Delete the draft?</AlertDialogTitle>
        <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>,
  )

  expect(container).toContainElement(screen.getByRole('alertdialog', { name: 'Delete the draft?' }))
  container.remove()
})

test('an alert dialog that scrolls draws the focus ring of every control inside its box', async () => {
  render(<DeleteDraftDialog />)

  const dialog = await openDialog()
  // When it scrolls, the browser makes it a tab stop: its ring is the one of every control,
  // inside its box, on keyboard focus only. `outline-hidden`: a transparent outline, which
  // forced colours paint where they drop the ring, drawn inside as the ring.
  expect(dialog).toHaveClass(
    'outline-none',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
    'focus-visible:ring-inset',
    'focus-visible:outline-hidden',
    'forced-colors:focus-visible:-outline-offset-2',
  )
  expect(dialog.className).not.toMatch(/(^|[\s:])ring-\d/)
})
