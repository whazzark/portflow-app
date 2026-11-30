import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import { Label } from '@portflow/design-system/atoms/label'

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
  // The text dims, not the whole label: the control dims itself, an opacity would dim it twice.
  expect(label).toHaveClass('has-disabled:text-current/50', 'has-disabled:cursor-not-allowed')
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
    'data-[disabled=true]:text-current/50',
    'peer-disabled:text-current/50',
    'group-data-[disabled=true]:text-current/50',
  )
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
    'forced-colors:data-[disabled=true]:text-[GrayText]',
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
