import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import { Label } from '@portflow/design-system/atoms/label'

test('a checkbox is named by its label and toggled with Space', async () => {
  render(
    <Label>
      <Checkbox /> Night shift
    </Label>,
  )

  const checkbox = screen.getByRole('checkbox', { name: 'Night shift' })
  await userEvent.tab()
  expect(checkbox).toHaveFocus()
  await userEvent.keyboard(' ')
  expect(checkbox).toBeChecked()
})

test('a checkbox is toggled by a click on the text of its label', async () => {
  render(
    <Label>
      <Checkbox /> Rain stop
    </Label>,
  )

  await userEvent.click(screen.getByText('Rain stop'))
  expect(screen.getByRole('checkbox', { name: 'Rain stop' })).toBeChecked()
})

test('a disabled checkbox is skipped by the keyboard and keeps its state', async () => {
  render(
    <Label>
      <Checkbox disabled /> Closed hold
    </Label>,
  )

  const checkbox = screen.getByRole('checkbox', { name: 'Closed hold' })
  expect(checkbox).toBeDisabled()
  await userEvent.tab()
  expect(checkbox).not.toHaveFocus()
  await userEvent.click(screen.getByText('Closed hold'))
  expect(checkbox).not.toBeChecked()
})

test('an invalid checkbox says so to assistive technologies', () => {
  render(
    <Label>
      <Checkbox aria-invalid /> Hatches inspected
    </Label>,
  )

  expect(screen.getByRole('checkbox', { name: 'Hatches inspected' })).toBeInvalid()
})

test('a checkbox takes the radius and the shadow of its role', () => {
  render(
    <Label>
      <Checkbox /> Night shift
    </Label>,
  )

  const checkbox = screen.getByRole('checkbox', { name: 'Night shift' })
  expect(checkbox).toHaveClass('rounded-item', 'shadow-control')
  expect(checkbox).not.toHaveClass('rounded-sm', 'shadow-xs')
})

test('a checkbox keeps a focus outline in forced colours', () => {
  render(
    <Label>
      <Checkbox /> Night shift
    </Label>,
  )

  const checkbox = screen.getByRole('checkbox', { name: 'Night shift' })
  // `outline-hidden` draws a transparent outline, which forced colours paint; `outline-none`
  // draws none, and forced colours drop the ring. Only on focus: at rest, no outline.
  expect(checkbox).toHaveClass('outline-none', 'focus-visible:outline-hidden')
  expect(checkbox).not.toHaveClass('outline-hidden')
})

// One width for every focus ring, the token's: no raw `ring-2` or `ring-3`.
test('a checkbox draws its focus ring at the width of the tokens', () => {
  render(
    <Label>
      <Checkbox /> Night shift
    </Label>,
  )

  const checkbox = screen.getByRole('checkbox', { name: 'Night shift' })
  expect(checkbox).toHaveClass('focus-visible:ring-focus', 'focus-visible:ring-ring')
  expect(checkbox.className).not.toMatch(/(^|[\s:])ring-\d/)
})

test('a checkbox draws its focus ring apart from the box', () => {
  render(
    <Label>
      <Checkbox defaultChecked /> Night shift
    </Label>,
  )

  // Checked, the box has the colour of the ring: the offset keeps the ring visible.
  expect(screen.getByRole('checkbox', { name: 'Night shift' })).toHaveClass(
    'focus-visible:ring-offset-2',
    'ring-offset-background',
  )
})

test('an unchecked checkbox darkens its border when the box or its label is hovered', () => {
  render(
    <Label>
      <Checkbox /> Night shift
    </Label>,
  )

  expect(screen.getByRole('checkbox', { name: 'Night shift' })).toHaveClass(
    'hover:enabled:data-[state=unchecked]:not-aria-invalid:border-text',
    'in-[label:hover]:enabled:data-[state=unchecked]:not-aria-invalid:border-text',
  )
})

// A box that selects every row of a table is partly checked when only some are: it shows a
// dash, never the check of a box that is checked, on the fill of a checked box.
test('a partly checked checkbox shows a dash on the fill of a checked one', () => {
  render(
    <Label>
      <Checkbox checked="indeterminate" /> Every row
    </Label>,
  )

  const checkbox = screen.getByRole('checkbox', { name: 'Every row' })
  expect(checkbox).toBePartiallyChecked()
  expect(checkbox).toHaveClass(
    'data-[state=indeterminate]:border-primary',
    'data-[state=indeterminate]:bg-primary',
    'data-[state=indeterminate]:text-primary-foreground',
    'dark:data-[state=indeterminate]:bg-primary',
  )
  expect(checkbox.querySelector('.lucide-minus')).toBeInTheDocument()
  expect(checkbox.querySelector('.lucide-check')).not.toBeInTheDocument()
})

test('a checked checkbox shows a check, not a dash', () => {
  render(
    <Label>
      <Checkbox defaultChecked /> Every row
    </Label>,
  )

  const checkbox = screen.getByRole('checkbox', { name: 'Every row' })
  expect(checkbox.querySelector('.lucide-check')).toBeInTheDocument()
  expect(checkbox.querySelector('.lucide-minus')).not.toBeInTheDocument()
})

// As an invalid input: its border in danger, and on focus the ordinary ring, in `ring`,
// so that focus reads the same on every control.
test('an invalid checkbox draws its border in danger and the ordinary focus ring', () => {
  render(
    <Label>
      <Checkbox aria-invalid /> Hatches inspected
    </Label>,
  )

  const checkbox = screen.getByRole('checkbox', { name: 'Hatches inspected' })
  expect(checkbox).toHaveClass('aria-invalid:border-destructive', 'focus-visible:ring-ring')
  expect(checkbox.className).not.toMatch(/(^|\s)[^\s]*:ring-destructive(\s|$)/)
})
