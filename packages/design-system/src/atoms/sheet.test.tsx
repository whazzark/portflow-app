import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@portflow/design-system/atoms/sheet'

function FiltersSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button>Filters</Button>
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>Filter the vessels</SheetTitle>
          <SheetDescription>Only the vessels that match are listed.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}

test('a sheet opens from the keyboard, is named by its title, and closes with Escape', async () => {
  render(<FiltersSheet />)

  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  const sheet = screen.getByRole('dialog', { name: 'Filter the vessels' })
  expect(sheet).toHaveAccessibleDescription('Only the vessels that match are listed.')

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByRole('button', { name: 'Filters' })).toHaveFocus()
})

test('the close button of a sheet is named and gives the focus back to its trigger', async () => {
  render(<FiltersSheet />)

  await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
  await userEvent.click(screen.getByRole('button', { name: 'Close' }))

  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByRole('button', { name: 'Filters' })).toHaveFocus()
})

test('the close button of a sheet draws the focus ring at the width of the token', async () => {
  render(<FiltersSheet />)

  await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
  const close = screen.getByRole('button', { name: 'Close' })

  expect(close).toHaveClass('focus-visible:ring-focus', 'focus-visible:ring-ring')
  expect(close.className).not.toMatch(/ring-2/)
})

test('the close button of a sheet keeps an outline on focus only in forced colours', async () => {
  render(<FiltersSheet />)

  await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
  const close = screen.getByRole('button', { name: 'Close' })
  expect(close).toHaveClass('outline-none', 'focus-visible:outline-hidden')
  expect(close).not.toHaveClass('outline-hidden')
})

// Reduced motion: the sheet still fades, but does not slide from its edge.
test('a sheet fades in place when the user asks for reduced motion', async () => {
  render(<FiltersSheet />)

  await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
  expect(screen.getByRole('dialog')).toHaveClass(
    'motion-reduce:data-[state=open]:slide-in-from-left-0',
    'motion-reduce:data-[state=closed]:slide-out-to-left-0',
  )
})
