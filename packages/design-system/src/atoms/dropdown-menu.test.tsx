import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@portflow/design-system/atoms/dropdown-menu'

type AccountMenuProps = Readonly<{ onLogOut?: () => void }>

/** A menu with a label, a disabled item and an action. */
function AccountMenu({ onLogOut }: AccountMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Account</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Camille Martin</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>Profile</DropdownMenuItem>
        <DropdownMenuItem onSelect={onLogOut}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

test('the trigger opens a menu of items, and Escape closes it and gives the focus back', async () => {
  render(<AccountMenu />)
  const trigger = screen.getByRole('button', { name: 'Account' })

  await userEvent.click(trigger)
  expect(screen.getByRole('menu')).toBeVisible()
  expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveAttribute('aria-disabled', 'true')

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).toBeNull()
  expect(trigger).toHaveFocus()
})

test('an item runs its action from the keyboard and closes the menu', async () => {
  const onLogOut = vi.fn<() => void>()
  render(<AccountMenu onLogOut={onLogOut} />)

  screen.getByRole('button', { name: 'Account' }).focus()
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard('{ArrowDown}')
  expect(screen.getByRole('menuitem', { name: 'Log out' })).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  expect(onLogOut).toHaveBeenCalledOnce()
  expect(screen.queryByRole('menu')).toBeNull()
})

test('the menu floats as an overlay and its items take the height of a control', async () => {
  render(<AccountMenu />)

  await userEvent.click(screen.getByRole('button', { name: 'Account' }))
  expect(screen.getByRole('menu')).toHaveClass('rounded-overlay', 'shadow-overlay')
  const item = screen.getByRole('menuitem', { name: 'Log out' })
  expect(item).toHaveClass('min-h-control', 'text-control', 'rounded-item')
  expect(item).toHaveClass('focus:bg-primary', 'focus:text-primary-foreground')
})

// Unscoped, `outline-hidden` outlines every item in forced colours, focused or not, and
// forced colours drop the primary fill: the focused item could not be told apart.
test('only the focused item is outlined in forced colours', async () => {
  render(<AccountMenu />)

  await userEvent.click(screen.getByRole('button', { name: 'Account' }))
  const item = screen.getByRole('menuitem', { name: 'Log out' })
  expect(item).toHaveClass('outline-none', 'focus:outline-hidden')
  expect(item).not.toHaveClass('outline-hidden')
})

// Reduced motion: the menu still fades, but neither zooms nor slides from its trigger.
test('a menu fades without zooming or sliding when the user asks for reduced motion', async () => {
  render(<AccountMenu />)

  await userEvent.click(screen.getByRole('button', { name: 'Account' }))
  expect(screen.getByRole('menu')).toHaveClass(
    'motion-reduce:data-[state=open]:zoom-in-100',
    'motion-reduce:data-[state=closed]:zoom-out-100',
    'motion-reduce:data-[side=bottom]:slide-in-from-top-0',
    'motion-reduce:data-[side=left]:slide-in-from-right-0',
    'motion-reduce:data-[side=right]:slide-in-from-left-0',
    'motion-reduce:data-[side=top]:slide-in-from-bottom-0',
  )
})

test('the separator of a menu stays seen in forced colours', async () => {
  render(<AccountMenu />)

  await userEvent.click(screen.getByRole('button', { name: 'Account' }))
  expect(screen.getByRole('separator')).toHaveClass('bg-border', 'forced-colors:bg-[CanvasText]')
})
