import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Field, FieldError, FieldGroup, FieldLabel } from '@portflow/design-system/atoms/field'
import { Input } from '@portflow/design-system/atoms/input'

test('a field holds its label, its control and its error, 8px apart, with no role of its own', () => {
  render(
    <Field data-testid="field">
      <FieldLabel htmlFor="truck">Truck</FieldLabel>
      <Input id="truck" />
    </Field>,
  )

  // One control needs no group around it: a group with no name is noise to a screen
  // reader, and a set of controls takes a fieldset.
  const field = screen.getByTestId('field')
  expect(field).not.toHaveAttribute('role')
  expect(field).toHaveAttribute('data-slot', 'field')
  expect(field).toHaveClass('flex', 'flex-col', 'gap-2')
  expect(screen.getByRole('textbox', { name: 'Truck' })).toBeInTheDocument()
})

test('a group of fields stacks them 16px apart', () => {
  render(<FieldGroup data-testid="group" />)

  expect(screen.getByTestId('group')).toHaveClass('flex', 'flex-col', 'gap-4')
})

test('a field label is a label of its role, which dims in a disabled field', () => {
  render(
    <Field data-disabled="true">
      <FieldLabel htmlFor="truck">Truck</FieldLabel>
      <Input id="truck" disabled />
    </Field>,
  )

  const label = screen.getByText('Truck')
  expect(label).toHaveClass('text-label', 'group-data-[disabled=true]/field:text-text-muted')
  // A colour, not an opacity: the control dims itself (`atoms/label.tsx`).
  expect(label).not.toHaveClass('group-data-[disabled=true]/field:opacity-50', 'leading-snug')
})

test('a field error is a polite live region, kept in the accessibility tree while empty', () => {
  const { rerender } = render(<FieldError data-testid="error" />)

  // A live region must be there before its text for every screen reader to read it out:
  // empty, it takes no room (`sr-only`) but is not removed (`hidden`, or no element).
  const error = screen.getByTestId('error')
  expect(error).toBeEmptyDOMElement()
  expect(error).toHaveAttribute('aria-live', 'polite')
  expect(error).not.toHaveAttribute('role', 'alert')
  expect(error).toHaveClass('empty:sr-only', 'text-body', 'text-danger')

  rerender(<FieldError data-testid="error">Enter the plate of the truck</FieldError>)
  expect(screen.getByTestId('error')).toHaveTextContent('Enter the plate of the truck')
})
