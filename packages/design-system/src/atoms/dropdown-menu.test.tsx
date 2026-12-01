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
  expect(screen.getByRole('menuitem', { name: 'Profile' })).toHaveAttribute(
    'aria-disabled',
    'true',
  )

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).toBeNull()
  expect(trigger).toHaveFocus()
})

test('an item runs its action from the keyboard and closes the menu', async () => {
  const onLogOut = vi.fn()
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
