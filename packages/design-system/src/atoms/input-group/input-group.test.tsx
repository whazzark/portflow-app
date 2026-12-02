import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@portflow/design-system/atoms/input-group'
import { Label } from '@portflow/design-system/atoms/label'

// The labels and the unit are examples: a screen gives its own.
function Weight(props: Readonly<{ disabled?: boolean; readOnly?: boolean; invalid?: boolean }>) {
  return (
    <>
      <Label htmlFor="weight">Gross weight</Label>
      <InputGroup>
        <InputGroupInput
          id="weight"
          aria-describedby="weight-unit"
          aria-invalid={props.invalid}
          disabled={props.disabled}
          readOnly={props.readOnly}
          defaultValue={props.readOnly === true ? '28.4' : undefined}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText id="weight-unit">t</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </>
  )
}

function group(): HTMLElement {
  const element = document.querySelector<HTMLElement>('[data-slot=input-group]')
  if (element === null) {
    throw new Error('No input group is rendered')
  }

  return element
}

test('an input in a group is named by its label, described by its addon, and typed into', async () => {
  render(<Weight />)

  const input = screen.getByRole('textbox', { name: 'Gross weight' })
  expect(input).toHaveAccessibleDescription('t')
  await userEvent.click(screen.getByText('Gross weight'))
  await userEvent.keyboard('28.4')
  expect(input).toHaveValue('28.4')
})

test('clicking an addon moves the focus to the input', async () => {
  render(<Weight />)

  await userEvent.click(screen.getByText('t'))

  expect(screen.getByRole('textbox', { name: 'Gross weight' })).toHaveFocus()
})

// The addon is a text beside the value: it is not reached with Tab. Neither the group nor
// its addon is a group for a screen reader, which would announce it with no name.
test('an addon is not reached with Tab, and no group is announced with no name', async () => {
  render(<Weight />)

  await userEvent.tab()
  expect(screen.getByRole('textbox', { name: 'Gross weight' })).toHaveFocus()
  await userEvent.tab()
  expect(document.body).toHaveFocus()
  expect(screen.queryAllByRole('group')).toHaveLength(0)
})

// The group draws the control an input draws: its height, its border, its corners, its
// shadow and its fill in light and dark. Hovered, an editable one darkens its border.
test('a group takes the look of an input, and its input draws none of its own', () => {
  render(<Weight />)

  expect(group()).toHaveClass(
    'h-control',
    'rounded-control',
    'border',
    'border-input',
    'bg-surface',
    'dark:bg-input/30',
    'shadow-control',
    'transition-colors',
    'hover:not-[:where(:has([data-slot=input-group-control][readonly]))]:border-text',
  )
  // The condition of the hover sits in `:where()`, so that it keeps the specificity of one
  // pseudo-class: the border of focus and of an error, which read the input with `:has()`,
  // win over it.
  expect(group().className).not.toMatch(/hover:not-has-/)
  expect(group()).not.toHaveClass('rounded-md', 'shadow-xs', 'h-9')
  const input = screen.getByRole('textbox', { name: 'Gross weight' })
  expect(input).toHaveClass(
    'border-0',
    'bg-transparent',
    'dark:bg-transparent',
    'shadow-none',
    'h-full',
  )
  expect(input).not.toHaveClass('focus-visible:[--focus-ring-width:0px]')
  expect(input).not.toHaveClass(
    'h-control',
    'bg-surface',
    'shadow-control',
    'focus-visible:ring-transparent',
  )
})

// The focus of the input is drawn by the group, as an input draws its own: the ring of the
// token (its width, `ring`, no alpha) around the whole control, along its corners, over the
// border in `ring`. The input draws no ring of its own, which would cut the control in two.
// In forced colours, it keeps its transparent outline, which they paint.
test('the focus of the input draws the ring around its whole group', () => {
  render(<Weight />)

  expect(group()).toHaveClass(
    'has-[[data-slot=input-group-control]:focus-visible]:border-ring',
    'has-[[data-slot=input-group-control]:focus-visible]:ring-focus',
    'has-[[data-slot=input-group-control]:focus-visible]:ring-ring',
  )
  const input = screen.getByRole('textbox', { name: 'Gross weight' })
  expect(input).toHaveClass('focus-visible:ring-0', 'focus-visible:outline-hidden')
  expect(input).not.toHaveClass('focus-visible:ring-focus', 'focus-visible:ring-inset')
})

// An invalid input turns the border of the group to danger, with no ring at rest: focused,
// it draws the ordinary ring, as an input.
test('an invalid input draws the danger border on its group', () => {
  render(<Weight invalid />)

  expect(screen.getByRole('textbox', { name: 'Gross weight' })).toBeInvalid()
  expect(group()).toHaveClass(
    'has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive',
  )
  expect(group().className).not.toMatch(/ring-destructive/)
})

// A disabled input dims the whole group once, its addon with it: the input does not dim
// itself a second time inside.
test('a disabled input dims its group once and is skipped by the keyboard', async () => {
  render(<Weight disabled />)

  const input = screen.getByRole('textbox', { name: 'Gross weight' })
  expect(input).toBeDisabled()
  await userEvent.tab()
  expect(input).not.toHaveFocus()
  expect(group()).toHaveClass('has-[[data-slot=input-group-control]:disabled]:opacity-50')
  expect(input).toHaveClass('disabled:opacity-100')
  expect(input).not.toHaveClass('disabled:opacity-50')
})

// A read-only input fills its group with the muted fill, as a read-only input: its value
// is shown, not edited.
test('a read-only input fills its group with the muted fill and is reached with Tab', async () => {
  render(<Weight readOnly />)

  const input = screen.getByRole('textbox', { name: 'Gross weight' })
  await userEvent.tab()
  expect(input).toHaveFocus()
  await userEvent.keyboard('9')
  expect(input).toHaveValue('28.4')
  expect(group()).toHaveClass('has-[[data-slot=input-group-control][readonly]]:bg-surface-muted')
  expect(input).toHaveClass('[&[readonly]]:bg-transparent')
})

// The text of an addon is set like the value of the control, in the muted colour of a
// placeholder, which reaches 4.5:1 on every fill of an input (`contrast.test.ts`).
test('the text of an addon takes the type of a control in the muted colour', () => {
  render(<Weight />)

  const text = screen.getByText('t')
  expect(text).toHaveClass('text-control', 'text-muted-foreground')
  expect(text).not.toHaveClass('text-sm', 'font-medium')
  expect(text.parentElement).toHaveAttribute('data-align', 'inline-end')
  expect(text.parentElement).toHaveClass('pe-control-x')
})

// The control keeps the height of one line: a text of several words in an addon stays on
// one line at a narrow width, and the input gives up its room first.
test('the text of an addon stays on one line', () => {
  render(<Weight />)

  expect(screen.getByText('t')).toHaveClass('whitespace-nowrap')
  expect(screen.getByRole('textbox', { name: 'Gross weight' })).toHaveClass('min-w-0', 'flex-1')
})

// A button in an addon: its icon and its name are examples, a screen gives its own.
type TicketProps = Readonly<{
  disabled?: boolean
  onPress?: () => void
  onSubmit?: () => void
}>

function Ticket({ disabled, onPress, onSubmit }: TicketProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.()
      }}
    >
      <Label htmlFor="ticket">Ticket</Label>
      <InputGroup>
        <InputGroupInput id="ticket" disabled={disabled} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton aria-label="Clear the ticket" disabled={disabled} onClick={onPress}>
            <svg aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}

test('a button of a group is reached with Tab after the input, and pressed with the keyboard', async () => {
  const user = userEvent.setup()
  const onPress = vi.fn<() => void>()
  render(<Ticket onPress={onPress} />)

  await user.tab()
  expect(screen.getByRole('textbox', { name: 'Ticket' })).toHaveFocus()
  await user.tab()
  expect(screen.getByRole('button', { name: 'Clear the ticket' })).toHaveFocus()
  await user.keyboard('{Enter}')
  await user.keyboard(' ')

  expect(onPress).toHaveBeenCalledTimes(2)
})

// A click on an addon focuses the input, unless it is a click on its button.
test('clicking a button of a group presses it, submits nothing and leaves the input alone', async () => {
  const user = userEvent.setup()
  const onPress = vi.fn<() => void>()
  const onSubmit = vi.fn<() => void>()
  render(<Ticket onPress={onPress} onSubmit={onSubmit} />)

  await user.click(screen.getByRole('button', { name: 'Clear the ticket' }))

  expect(onPress).toHaveBeenCalledOnce()
  expect(onSubmit).not.toHaveBeenCalled()
  expect(screen.getByRole('textbox', { name: 'Ticket' })).not.toHaveFocus()
})

// A target of 24px, which fits in the 36px of the group with its ring. Its icon is muted,
// as the text of an addon, and takes the colour of the text when hovered, with no fill.
// Forced colours drop the ring and paint the transparent outline.
test('a button of a group is a 24px target with the focus ring of the tokens and a hover', () => {
  render(<Ticket />)

  const button = screen.getByRole('button', { name: 'Clear the ticket' })
  expect(button).toHaveClass(
    'size-6',
    'rounded-item',
    'text-text-muted',
    'hover:text-text',
    'hover:bg-transparent',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
    'focus-visible:outline-hidden',
  )
  expect(button).not.toHaveClass('size-control', 'rounded-control', 'hover:bg-accent')
})

test('a disabled button is skipped by the keyboard, and its group dims it once', async () => {
  const user = userEvent.setup()
  render(<Ticket disabled />)

  const button = screen.getByRole('button', { name: 'Clear the ticket' })
  expect(button).toBeDisabled()
  await user.tab()
  expect(document.body).toHaveFocus()
  expect(button).toHaveClass(
    'group-has-[[data-slot=input-group-control]:disabled]/input-group:opacity-100',
  )
})

// Drawn 24px, it is pressed over the height of the control: 6px more on each side, within
// the gap of the input and the padding of the addon.
test('a button of a group is pressed over the height of the control', () => {
  render(<Ticket />)

  expect(screen.getByRole('button', { name: 'Clear the ticket' })).toHaveClass(
    'relative',
    'after:absolute',
    'after:-inset-1.5',
  )
})

// The button stands in the middle of the square at the end of the control: 6px from its
// border on each side, where a text keeps the padding of the control.
test('a button of a group is centred at the end of the control', () => {
  render(<Ticket />)

  expect(
    screen.getByRole('button', { name: 'Clear the ticket' }).closest('[data-align]'),
  ).toHaveClass('has-[>button]:pe-1.5')
})
