import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import { Label } from '@portflow/design-system/atoms/label'
import { RadioGroup, RadioGroupItem } from '@portflow/design-system/atoms/radio-group'

test('a label takes the type of its role', () => {
  render(<Label htmlFor="berth">Berth</Label>)

  const label = screen.getByText('Berth')
  // `text-label` sets the size, the line height and the weight: nothing beside it.
  expect(label).toHaveClass('text-label')
  expect(label).not.toHaveClass('text-sm', 'leading-none', 'font-medium')
})

test('a label dims its text when the control inside it is disabled', () => {
  render(
    <Label>
      <Checkbox disabled /> Closed hold
    </Label>,
  )

  const label = screen.getByText('Closed hold')
  // The text takes the muted colour, not an opacity: the control dims itself, and an opacity
  // would dim it twice. `cn` keeps the type role beside the colour.
  expect(label).toHaveClass(
    'text-label',
    'has-disabled:text-text-muted',
    'has-disabled:cursor-not-allowed',
  )
  expect(label).not.toHaveClass('has-disabled:opacity-50')
})

test('a label dims its text when it is marked disabled or follows a disabled control', () => {
  render(
    <Label htmlFor="berth" data-disabled>
      Berth
    </Label>,
  )

  // A label before its control cannot see it: `data-disabled` says so; one after it, `peer`.
  expect(screen.getByText('Berth')).toHaveClass(
    'data-disabled:not-data-[disabled=false]:text-text-muted',
    'peer-disabled:text-text-muted',
    'group-data-[disabled=true]:text-text-muted',
  )
})

// What `data-disabled:not-data-[disabled=false]:` compiles to: the attribute is there, and not
// `false`, which JSX writes for `data-disabled={false}`.
const markedDisabled = '[data-disabled]:not([data-disabled="false"])'

test.each([
  ['empty, as Radix writes it', '', true],
  ['true, as JSX writes it', 'true', true],
  ['false', 'false', false],
])('a label whose data-disabled is %s (%j) is dimmed: %s', (_, value, dimmed) => {
  render(
    <Label htmlFor="berth" data-disabled={value}>
      Berth
    </Label>,
  )

  const label = screen.getByText('Berth')
  // `cn` keeps the disabled path beside the pointer and the type role.
  expect(label).toHaveClass(
    'data-disabled:not-data-[disabled=false]:cursor-not-allowed',
    'data-disabled:not-data-[disabled=false]:text-text-muted',
    'forced-colors:data-disabled:not-data-[disabled=false]:text-[GrayText]',
  )
  expect(label).not.toHaveClass('data-[disabled=true]:text-text-muted')
  expect(label.matches(markedDisabled)).toBe(dimmed)
})

test('a disabled label takes the disabled colour of the system in forced colours', () => {
  render(
    <Label>
      <Checkbox disabled /> Closed hold
    </Label>,
  )

  // Forced colours replace the dimmed colour with the text colour: `GrayText` survives them.
  expect(screen.getByText('Closed hold')).toHaveClass(
    'forced-colors:has-disabled:text-[GrayText]',
    'forced-colors:peer-disabled:text-[GrayText]',
    'forced-colors:data-disabled:not-data-[disabled=false]:text-[GrayText]',
    'forced-colors:group-data-[disabled=true]:text-[GrayText]',
  )
})

test('a label aligns the control inside it with its first line', () => {
  render(
    <Label>
      <Checkbox /> Night shift, then the morning shift, with the crane of the north quay
    </Label>,
  )

  const label = screen.getByText(/Night shift/)
  // A 16px box centred on the 20px first line: 2px from the top, whatever the lines below.
  expect(label).toHaveClass('items-start', '*:data-[slot=checkbox]:mt-0.5')
  expect(label).not.toHaveClass('items-center')
  expect(screen.getByRole('checkbox', { name: /Night shift/ })).toHaveAttribute(
    'data-slot',
    'checkbox',
  )
})

test('a label shows the pointer over an enabled checkbox inside it, not over a disabled one', () => {
  render(
    <Label>
      <Checkbox /> Night shift
    </Label>,
  )

  // Clicking the text toggles the box: the pointer says so. Scoped to an enabled checkbox, it
  // never meets `has-disabled:cursor-not-allowed`, whatever the order of the two in the CSS.
  expect(screen.getByText('Night shift')).toHaveClass(
    'has-[[data-slot=checkbox]:enabled]:cursor-pointer',
    'has-disabled:cursor-not-allowed',
    // The box is a button, which does not inherit the cursor of its label: it takes it too,
    // a child or deeper (a choice card).
    '**:data-[slot=checkbox]:enabled:cursor-pointer',
  )
})

test('a radio inside a label sits on its first line, as a checkbox does', () => {
  render(
    <RadioGroup aria-label="Discharge">
      <Label data-testid="label">
        <RadioGroupItem value="grab" /> Grab
      </Label>
    </RadioGroup>,
  )

  // The 16px circle, 2px down, is centred on the 20px line.
  expect(screen.getByTestId('label')).toHaveClass('*:data-[slot=radio-group-item]:mt-0.5')
})

test('a label shows the pointer over an enabled radio inside it, as over a checkbox', () => {
  render(
    <RadioGroup aria-label="Discharge">
      <Label>
        <RadioGroupItem value="grab" /> Grab
      </Label>
    </RadioGroup>,
  )

  expect(screen.getByText('Grab')).toHaveClass(
    'has-[[data-slot=radio-group-item]:enabled]:cursor-pointer',
    '**:data-[slot=radio-group-item]:enabled:cursor-pointer',
  )
})
