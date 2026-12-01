import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@portflow/design-system/atoms/command'

type DoorCommandProps = Readonly<{ onSelect?: (value: string) => void }>

/** A list to search: its labels are examples, not labels of the product. */
function DoorCommand({ onSelect = () => {} }: DoorCommandProps) {
  return (
    <Command label="Search a door">
      <CommandInput placeholder="Search a door" />
      <CommandList label="Doors">
        <CommandEmpty>No door found.</CommandEmpty>
        <CommandGroup heading="North shed">
          <CommandItem onSelect={onSelect}>Door 1</CommandItem>
          <CommandItem onSelect={onSelect}>Door 2</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="South shed">
          <CommandItem onSelect={onSelect}>
            Door 7<CommandShortcut>S</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={onSelect} disabled>
            Door 8
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

test('a command is a search, a combobox named by its label, that controls a listbox of options', () => {
  render(<DoorCommand />)

  const search = screen.getByRole('combobox', { name: 'Search a door' })
  const list = screen.getByRole('listbox', { name: 'Doors' })
  expect(search).toHaveAttribute('aria-controls', list.id)
  expect(within(list).getAllByRole('option')).toHaveLength(4)
  // A group of options is named by its heading.
  expect(screen.getByRole('group', { name: 'North shed' })).toBeInTheDocument()
})

test('typing narrows the options, and says so when none is left', async () => {
  const user = userEvent.setup()
  render(<DoorCommand />)

  await user.type(screen.getByRole('combobox', { name: 'Search a door' }), '7')

  expect(screen.getAllByRole('option')).toHaveLength(1)
  expect(screen.getByRole('option', { name: /Door 7/ })).toBeInTheDocument()
  expect(screen.queryByText('No door found.')).not.toBeInTheDocument()

  await user.type(screen.getByRole('combobox', { name: 'Search a door' }), 'x')

  expect(screen.queryAllByRole('option')).toHaveLength(0)
  expect(screen.getByText('No door found.')).toHaveClass('text-body', 'text-text-muted')
})

test('the arrow keys move the highlight, which the search points to, and Enter chooses it', async () => {
  const user = userEvent.setup()
  const onSelect = vi.fn<(value: string) => void>()
  render(<DoorCommand onSelect={onSelect} />)
  const search = screen.getByRole('combobox', { name: 'Search a door' })

  await user.click(search)
  const first = screen.getByRole('option', { name: 'Door 1' })
  expect(first).toHaveAttribute('aria-selected', 'true')

  await user.keyboard('{ArrowDown}')
  const second = screen.getByRole('option', { name: 'Door 2' })
  expect(second).toHaveAttribute('aria-selected', 'true')
  expect(search).toHaveAttribute('aria-activedescendant', second.id)

  await user.keyboard('{Enter}')
  expect(onSelect).toHaveBeenCalledWith('Door 2')
})

test('a disabled option is skipped by the arrow keys and cannot be chosen', async () => {
  const user = userEvent.setup()
  const onSelect = vi.fn<(value: string) => void>()
  render(<DoorCommand onSelect={onSelect} />)

  await user.click(screen.getByRole('combobox', { name: 'Search a door' }))
  await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')

  expect(screen.getByRole('option', { name: /Door 7/ })).toHaveAttribute('aria-selected', 'true')
  const disabled = screen.getByRole('option', { name: 'Door 8' })
  expect(disabled).toHaveAttribute('aria-disabled', 'true')
  await user.click(disabled)
  expect(onSelect).not.toHaveBeenCalled()
})

test('an option takes the height of a control and the primary fill once highlighted', () => {
  render(<DoorCommand />)

  const option = screen.getByRole('option', { name: 'Door 1' })
  expect(option).toHaveClass(
    'min-h-control',
    'text-control',
    'rounded-item',
    'data-[selected=true]:bg-primary',
    'data-[selected=true]:text-primary-foreground',
  )
  expect(option).not.toHaveClass('text-sm', 'rounded-sm')
})

// Forced colours drop the fill of the highlighted option: they paint its transparent
// outline instead, as on the focused option of a select.
test('the highlighted option keeps an outline that forced colours paint', () => {
  render(<DoorCommand />)

  const option = screen.getByRole('option', { name: 'Door 1' })
  expect(option).toHaveClass('outline-none', 'data-[selected=true]:outline-hidden')
})

test('the search takes the height and the type of a control', () => {
  render(<DoorCommand />)

  const search = screen.getByRole('combobox', { name: 'Search a door' })
  expect(search).toHaveClass('h-control', 'text-control')
  expect(search).not.toHaveClass('h-10', 'text-sm')
})

// The search keeps the focus while the list is open: its ring is drawn inside it, which the
// popover would cut off outside; forced colours paint its outline, inside too.
test('the search draws the focus ring inside its box', () => {
  render(<DoorCommand />)

  const search = screen.getByRole('combobox', { name: 'Search a door' })
  expect(search).toHaveClass(
    'outline-none',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
    'focus-visible:ring-inset',
    'focus-visible:outline-hidden',
    'forced-colors:focus-visible:-outline-offset-2',
  )
})

test('a group heading and a shortcut take the caption type in the muted colour', () => {
  render(<DoorCommand />)

  expect(screen.getByText('S')).toHaveClass('text-caption', 'text-text-muted')
  expect(screen.getByText('North shed').closest('[data-slot=command-group]')).toHaveClass(
    '[&_[cmdk-group-heading]]:text-caption',
    '[&_[cmdk-group-heading]]:text-text-muted',
  )
})
