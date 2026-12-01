import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@portflow/design-system/atoms/dialog'

function CloseHoldDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Close the hold</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Close hold 3</DialogTitle>
          <DialogDescription>No more weighings can be recorded on it.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Close the hold</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

async function openDialog(): Promise<HTMLElement> {
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')

  return screen.getByRole('dialog', { name: 'Close hold 3' })
}

test('a dialog opens from the keyboard, is named by its title, and closes with Escape', async () => {
  render(
    <Dialog>
      <DialogTrigger asChild>
        <Button>Close the hold</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Close hold 3</DialogTitle>
        <DialogDescription>No more weighings can be recorded on it.</DialogDescription>
      </DialogContent>
    </Dialog>,
  )

  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByRole('dialog', { name: 'Close hold 3' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Close' })).toBeVisible()

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Close the hold' })).toHaveFocus()
})

test('a dialog is described by its description', async () => {
  render(<CloseHoldDialog />)

  const dialog = await openDialog()
  expect(dialog).toHaveAccessibleDescription('No more weighings can be recorded on it.')
})

test('the close button closes the dialog from the keyboard and gives the focus back', async () => {
  render(<CloseHoldDialog />)

  await openDialog()
  screen.getByRole('button', { name: 'Close' }).focus()
  await userEvent.keyboard('{Enter}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Close the hold' })).toHaveFocus()
})

test('a dialog takes the type, radius, shadow and colours of its role', async () => {
  render(<CloseHoldDialog />)

  const dialog = await openDialog()
  // A dialog sits on the page, as a card does: the surface, not the page colour.
  expect(dialog).toHaveClass('rounded-card', 'shadow-dialog', 'bg-surface', 'text-text')
  expect(dialog).not.toHaveClass('rounded-lg', 'shadow-lg', 'bg-background')
  const title = screen.getByRole('heading', { name: 'Close hold 3' })
  expect(title).toHaveClass('text-section-title')
  expect(title).not.toHaveClass('text-lg', 'font-semibold', 'leading-none')
  const description = screen.getByText('No more weighings can be recorded on it.')
  expect(description).toHaveClass('text-body', 'text-text-muted')
  expect(description).not.toHaveClass('text-sm')
})

test('the close button has the radius of an item, a hit area of a control, and a solid icon', async () => {
  render(<CloseHoldDialog />)

  await openDialog()
  const close = screen.getByRole('button', { name: 'Close' })
  expect(close).toHaveClass('rounded-item', 'size-control', 'text-text-muted', 'hover:text-text')
  expect(close).not.toHaveClass('rounded-sm', 'opacity-70')
  // Radix gives its close button no `data-state`: these were never applied.
  expect(close.className).not.toContain('data-[state=open]')
})

test('the close button draws the focus ring of a ghost button and keeps an outline in forced colours', async () => {
  render(<CloseHoldDialog />)

  await openDialog()
  const close = screen.getByRole('button', { name: 'Close' })
  // On keyboard focus only, the opaque ring of every control; `outline-hidden` is a
  // transparent outline that forced colours paint where they drop the ring.
  expect(close).toHaveClass(
    'outline-none',
    'focus-visible:outline-hidden',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
  )
  expect(close).not.toHaveClass('focus:ring-2', 'focus:outline-hidden', 'outline-hidden')
  expect(close.className).not.toMatch(/(^|[\s:])ring-\d/)
})

test('the header keeps the title clear of the close button', async () => {
  render(<CloseHoldDialog />)

  const dialog = await openDialog()
  // The close button covers the top right corner: a long title wraps before it. The
  // dialog gives its header that room, so that a header with no close button keeps it.
  expect(dialog).toHaveClass('**:data-[slot=dialog-header]:pr-10')
  expect(screen.getByRole('heading', { name: 'Close hold 3' }).parentElement).not.toHaveClass(
    'pr-10',
  )
})

test('a header with no close button beside it keeps its whole width', () => {
  render(
    <Dialog open>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Discharge started</DialogTitle>
          <DialogDescription>The first weighing can be recorded.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>,
  )

  expect(screen.getByRole('dialog', { name: 'Discharge started' })).not.toHaveClass(
    '**:data-[slot=dialog-header]:pr-10',
  )
})

test('a dialog taller than the window scrolls its body, its header and actions stay', () => {
  render(
    <Dialog open>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Suspend 8 trucks</DialogTitle>
          <DialogDescription>They can no longer be weighed.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <ul aria-label="Trucks">
            <li>Truck EF-456-GH</li>
          </ul>
        </DialogBody>
        <DialogFooter>
          <Button>Suspend the trucks</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>,
  )

  const dialog = screen.getByRole('dialog', { name: 'Suspend 8 trucks' })
  // Within 1rem of each edge of the window, as for its width; the dialog itself does not
  // scroll: its body takes the room left and scrolls.
  expect(dialog).toHaveClass('max-h-[calc(100%-2rem)]', 'flex', 'flex-col', 'overflow-hidden')
  expect(dialog).not.toHaveClass('overflow-y-auto', 'grid')
  const body = screen.getByRole('list', { name: 'Trucks' }).parentElement
  expect(body).toHaveAttribute('data-slot', 'dialog-body')
  expect(body).toHaveClass('min-h-0', 'flex-1', 'overflow-y-auto')
  expect(screen.getByRole('heading', { name: 'Suspend 8 trucks' }).parentElement).toHaveClass(
    'shrink-0',
  )
  expect(screen.getByRole('button', { name: 'Suspend the trucks' }).parentElement).toHaveClass(
    'shrink-0',
  )
})

test('a scrollable body draws the focus ring of every control inside its box, on keyboard focus', () => {
  render(
    <Dialog open>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Suspend 8 trucks</DialogTitle>
          <DialogDescription>They can no longer be weighed.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <ul aria-label="Trucks">
            <li>Truck EF-456-GH</li>
          </ul>
        </DialogBody>
      </DialogContent>
    </Dialog>,
  )

  const body = screen.getByRole('list', { name: 'Trucks' }).parentElement
  // The browser makes a body that scrolls a tab stop. Its ring is the one of every
  // control, drawn inside its box: the body reaches the edges of the dialog, which hides
  // its overflow and would cut a ring drawn outside. `outline-hidden`: a transparent
  // outline, which forced colours paint where they drop the ring.
  expect(body).toHaveClass(
    'outline-none',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
    'focus-visible:ring-inset',
    'focus-visible:outline-hidden',
  )
  // Forced colours draw that outline 2px outside the box, where the dialog cuts its sides:
  // there it is drawn inside, as the ring.
  expect(body).toHaveClass('forced-colors:focus-visible:-outline-offset-2')
  expect(body).toHaveClass('-mx-6', 'px-6')
  expect(body?.className).not.toMatch(/(^|[\s:])ring-\d/)
  // A tab stop only when it scrolls: the browser decides, the body forces nothing.
  expect(body).not.toHaveAttribute('tabindex')
})

test('a dialog opens in the container it is given', () => {
  const container = document.createElement('section')
  document.body.append(container)
  render(
    <Dialog open modal={false}>
      <DialogContent container={container}>
        <DialogTitle>Close hold 3</DialogTitle>
        <DialogDescription>No more weighings can be recorded on it.</DialogDescription>
      </DialogContent>
    </Dialog>,
  )

  expect(container).toContainElement(screen.getByRole('dialog', { name: 'Close hold 3' }))
  container.remove()
})

test('a dialog draws the border of a control in dark, where the overlay barely dims the page', async () => {
  render(<CloseHoldDialog />)

  const dialog = await openDialog()
  // In dark the overlay is the page colour: the surface alone stands out at 1.09:1, the
  // strong border at 3.87:1.
  expect(dialog).toHaveClass('border', 'dark:border-border-strong')
})

test('the header is left aligned at every width', async () => {
  render(<CloseHoldDialog />)

  await openDialog()
  const header = screen.getByRole('heading', { name: 'Close hold 3' }).parentElement
  expect(header).toHaveAttribute('data-slot', 'dialog-header')
  expect(header).not.toHaveClass('text-center', 'sm:text-left')
})

test('a dialog fades without zooming when the user asks for reduced motion', async () => {
  render(<CloseHoldDialog />)

  const dialog = await openDialog()
  expect(dialog).toHaveClass(
    'motion-reduce:data-[state=open]:zoom-in-100',
    'motion-reduce:data-[state=closed]:zoom-out-100',
  )
})

test('the close button is centred on the first line of the title', async () => {
  render(<CloseHoldDialog />)

  await openDialog()
  // 20px + half of 36px = 38px from the top, as 24px of padding + half of the 28px line.
  const close = screen.getByRole('button', { name: 'Close' })
  expect(close).toHaveClass('top-5', 'right-5')
  expect(close).not.toHaveClass('top-2', 'right-2')
})
