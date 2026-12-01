import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Label } from '@portflow/design-system/atoms/label'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@portflow/design-system/atoms/select'

type BerthSelectProps = Readonly<{
  defaultValue?: string
  disabled?: boolean
  invalid?: boolean
}>

/** A select named by its label, with a closed berth that cannot be chosen. */
function BerthSelect({ defaultValue, disabled, invalid }: BerthSelectProps) {
  return (
    <>
      <Label htmlFor="berth">Berth</Label>
      <Select defaultValue={defaultValue} disabled={disabled}>
        <SelectTrigger id="berth" aria-invalid={invalid}>
          <SelectValue placeholder="Choose a berth" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="north">North quay</SelectItem>
          <SelectItem value="west" disabled>
            West quay
          </SelectItem>
          <SelectItem value="south">South quay</SelectItem>
        </SelectContent>
      </Select>
    </>
  )
}

test('a select is opened and an option chosen with the keyboard', async () => {
  render(
    <>
      <Label htmlFor="berth">Berth</Label>
      <Select>
        <SelectTrigger id="berth">
          <SelectValue placeholder="Choose a berth" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="north">North quay</SelectItem>
          <SelectItem value="south">South quay</SelectItem>
        </SelectContent>
      </Select>
    </>,
  )

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  await userEvent.tab()
  expect(trigger).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByRole('listbox')).toBeVisible()
  await userEvent.keyboard('{ArrowDown}{Enter}')
  expect(trigger).toHaveTextContent('South quay')
})

// The chevron is drawn in text-muted, which reaches 3:1 on every ground of a trigger
// (contrast.test.ts); an opacity would blend it below.
test('the chevron of a select is drawn opaque', () => {
  render(
    <Select>
      <SelectTrigger aria-label="Berth">
        <SelectValue placeholder="Choose a berth" />
      </SelectTrigger>
    </Select>,
  )

  const chevron = screen.getByRole('combobox', { name: 'Berth' }).querySelector('svg')
  expect(chevron).not.toBeNull()
  expect(chevron?.getAttribute('class') ?? '').not.toMatch(/(^|\s)opacity-/)
})

test('the trigger of a select takes the type, the corners and the shadow of a control', () => {
  render(<BerthSelect />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  expect(trigger).toHaveClass('h-control', 'text-control', 'rounded-control', 'shadow-control')
  expect(trigger).not.toHaveClass('text-sm', 'rounded-md', 'shadow-xs')
})

// The border of a control reaches 3:1 against the page in every theme (border-strong).
test('the trigger of a select draws its border in the colour of a control', () => {
  render(<BerthSelect />)

  expect(screen.getByRole('combobox', { name: 'Berth' })).toHaveClass('border', 'border-input')
})

// Forced colours drop the ring, a shadow: a transparent outline is what they paint. Only on
// focus: at rest, no outline.
test('the trigger of a select keeps a focus outline in forced colours', () => {
  render(<BerthSelect />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  expect(trigger).toHaveClass('outline-none', 'focus-visible:outline-hidden')
  expect(trigger).not.toHaveClass('outline-hidden')
})

// One width for every focus ring, the token's: no raw `ring-2` or `ring-3`.
test('the trigger of a select draws its focus ring at the width of the tokens', () => {
  render(<BerthSelect />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  expect(trigger).toHaveClass('focus-visible:ring-focus', 'focus-visible:ring-ring')
  expect(trigger.className).not.toMatch(/(^|[\s:])ring-\d/)
})

// A hover fades its colours; the focus ring shows at once.
test('the trigger of a select fades only its colours, never its focus ring', () => {
  render(<BerthSelect />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  expect(trigger).toHaveClass('transition-colors')
  expect(trigger.className).not.toMatch(/transition-\[[^\]]*box-shadow/)
})

test('a hovered trigger darkens its border, unless it is disabled or invalid', () => {
  render(<BerthSelect />)

  expect(screen.getByRole('combobox', { name: 'Berth' })).toHaveClass(
    'hover:enabled:not-aria-invalid:border-text',
  )
})

// Its list is open: the trigger keeps the colour of the focus on its border, so that the
// list reads as the one of this field.
test('the trigger of an open select keeps its border in the colour of the focus', async () => {
  render(<BerthSelect />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  expect(trigger).toHaveClass('data-[state=open]:not-aria-invalid:border-ring')
  await userEvent.click(trigger)
  expect(trigger).toHaveAttribute('data-state', 'open')
})

// Reduced motion: the list still fades, but neither zooms nor slides from its trigger.
test('the list of a select fades without zooming or sliding when the user asks for reduced motion', async () => {
  render(<BerthSelect />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  expect(screen.getByRole('listbox')).toHaveClass(
    'motion-reduce:data-[state=open]:zoom-in-100',
    'motion-reduce:data-[state=closed]:zoom-out-100',
    'motion-reduce:data-[side=bottom]:slide-in-from-top-0',
    'motion-reduce:data-[side=left]:slide-in-from-right-0',
    'motion-reduce:data-[side=right]:slide-in-from-left-0',
    'motion-reduce:data-[side=top]:slide-in-from-bottom-0',
  )
})

test('a disabled select is skipped by the keyboard and cannot be opened', async () => {
  render(<BerthSelect disabled />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  expect(trigger).toBeDisabled()
  await userEvent.tab()
  expect(trigger).not.toHaveFocus()
  await userEvent.click(trigger)
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
})

// As an invalid input: its border in danger, and on focus the ordinary ring, in `ring`,
// so that focus reads the same on every control.
test('an invalid select says so, draws its border in danger and the ordinary focus ring', () => {
  render(<BerthSelect invalid />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  expect(trigger).toBeInvalid()
  expect(trigger).toHaveClass('aria-invalid:border-destructive', 'focus-visible:ring-ring')
  expect(trigger.className).not.toMatch(/(^|\s)[^\s]*:ring-destructive(\s|$)/)
})

test('the keyboard skips a disabled option', async () => {
  render(<BerthSelect />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  expect(screen.getByRole('option', { name: 'West quay' })).toHaveAttribute('aria-disabled', 'true')
  await userEvent.keyboard('{ArrowDown}{Enter}')
  expect(trigger).toHaveTextContent('South quay')
})

test('the chosen option is selected and marked with a check', async () => {
  render(<BerthSelect defaultValue="south" />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  const option = screen.getByRole('option', { name: 'South quay' })
  expect(option).toHaveAttribute('aria-selected', 'true')
  const indicator = option.querySelector('[data-slot=select-item-indicator]')
  expect(indicator?.querySelector('svg')).not.toBeNull()
  // The box of the check is the size of its icon.
  expect(indicator).toHaveClass('size-4')
  expect(indicator).not.toHaveClass('size-3.5')
})

test('an option takes the type and the corners of an item', async () => {
  render(<BerthSelect />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  const option = screen.getByRole('option', { name: 'North quay' })
  expect(option).toHaveClass('text-control', 'rounded-item')
  expect(option).not.toHaveClass('text-sm', 'rounded-sm')
})

// Unscoped, `outline-hidden` outlines every option in forced colours, highlighted or not.
test('only the highlighted option is outlined in forced colours', async () => {
  render(<BerthSelect />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  const option = screen.getByRole('option', { name: 'North quay' })
  expect(option).toHaveClass('outline-none', 'focus:outline-hidden')
  expect(option).not.toHaveClass('outline-hidden')
})

test('the label of a group of options takes the type of a caption', async () => {
  render(
    <Select defaultOpen>
      <SelectTrigger aria-label="Berth">
        <SelectValue placeholder="Choose a berth" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>North basin</SelectLabel>
          <SelectItem value="north">North quay</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>,
  )

  const label = await screen.findByText('North basin')
  expect(label).toHaveClass('text-caption', 'text-text-muted')
  expect(label).not.toHaveClass('text-xs')
})

test('the list of a select takes the corners and the shadow of an overlay', async () => {
  render(<BerthSelect />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  const list = document.querySelector('[data-slot=select-content]')
  expect(list).toHaveClass('rounded-overlay', 'shadow-overlay')
  expect(list).not.toHaveClass('rounded-md', 'shadow-md')
})

// A value longer than the trigger ends with an ellipsis: a line clamp on one unwrapped
// line cut it with none, and an ellipsis needs a block, not a flex box.
test('the trigger of a select truncates a long value with an ellipsis', () => {
  render(<BerthSelect />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  expect(trigger).toHaveClass(
    '*:data-[slot=select-value]:min-w-0',
    '*:data-[slot=select-value]:truncate',
  )
  expect(trigger.className).not.toMatch(/select-value\]:(line-clamp|flex)/)
})

// Sized to its value (`w-fit`), the trigger never grows past its container: a long value
// would push the page sideways at a phone width.
test('the trigger of a select never grows past its container', () => {
  render(<BerthSelect />)

  expect(screen.getByRole('combobox', { name: 'Berth' })).toHaveClass('w-fit', 'max-w-full')
})

// A disabled trigger does not react to the pointer: in the dark theme its fill stays.
test('a disabled trigger keeps its dark fill when hovered', () => {
  render(<BerthSelect disabled />)

  const trigger = screen.getByRole('combobox', { name: 'Berth' })
  expect(trigger).toHaveClass('dark:hover:enabled:bg-input/35')
  expect(trigger).not.toHaveClass('dark:hover:bg-input/35')
})

// The list opens below the trigger, never over it, and flips above when there is no room.
test('the list of a select opens below its trigger by default', async () => {
  render(<BerthSelect />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  const list = document.querySelector('[data-slot=select-content]')
  expect(list).toHaveAttribute('data-side', 'bottom')
})

test('a caller can still align the list over its trigger', async () => {
  render(
    <Select>
      <SelectTrigger aria-label="Berth">
        <SelectValue placeholder="Choose a berth" />
      </SelectTrigger>
      <SelectContent position="item-aligned">
        <SelectItem value="north">North quay</SelectItem>
      </SelectContent>
    </Select>,
  )

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  expect(document.querySelector('[data-slot=select-content]')).not.toHaveAttribute('data-side')
})

// Its left edge lines up with the trigger's: a list wider than the trigger grows to the
// right, never centred on it.
test('the list of a select lines up with the start of its trigger', async () => {
  render(<BerthSelect />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  expect(document.querySelector('[data-slot=select-content]')).toHaveAttribute(
    'data-align',
    'start',
  )
})

// The gap below the trigger is a side offset, which the placement counts when it flips
// the list; a translate would only move what is drawn.
test('the list of a select keeps its gap with a side offset, not a translate', async () => {
  render(<BerthSelect />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  const list = document.querySelector('[data-slot=select-content]')
  expect(list?.className).not.toMatch(/translate-/)
})

// The list is as wide as its trigger, so both its edges line up with the trigger's: a long
// option wraps. Wider, it would be pushed left wherever the window lacks room on the right.
test('the list of a select is as wide as its trigger', async () => {
  render(<BerthSelect />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  const list = document.querySelector('[data-slot=select-content]')
  expect(list).toHaveClass('w-(--radix-select-trigger-width)')
  expect(list?.className).not.toMatch(/(min|max)-w-\(--radix-select-(content|trigger)/)
})

// The edge of the list reaches 3:1 against the page and a surface (border-strong), where
// the hairline border did not (1.32:1 in light, 1.43:1 in dark).
test('the list of a select draws its edge in the colour of a control border', async () => {
  render(<BerthSelect />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Berth' }))
  const list = document.querySelector('[data-slot=select-content]')
  expect(list).toHaveClass('border', 'border-border-strong')
})

test('the separator of a list stays visible in forced colours, in their text colour', async () => {
  render(
    <Select defaultOpen>
      <SelectTrigger aria-label="Berth">
        <SelectValue placeholder="Choose a berth" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="north">North quay</SelectItem>
        <SelectSeparator data-testid="separator" />
        <SelectItem value="anchorage">Anchorage</SelectItem>
      </SelectContent>
    </Select>,
  )

  // Forced colours turn the `border` fill into the page colour: the line would vanish.
  expect(await screen.findByTestId('separator')).toHaveClass('forced-colors:bg-[CanvasText]')
})
