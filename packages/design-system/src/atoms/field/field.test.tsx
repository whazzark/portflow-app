import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from '@portflow/design-system/atoms/field'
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
  // A colour, not an opacity: the control dims itself (`atoms/label/label.tsx`).
  expect(label).not.toHaveClass('group-data-[disabled=true]/field:opacity-50', 'leading-snug')
})

test('a field is vertical by default, and takes the horizontal and responsive orientations', () => {
  render(
    <>
      <Field data-testid="vertical" />
      <Field data-testid="horizontal" orientation="horizontal" />
      <Field data-testid="responsive" orientation="responsive" />
    </>,
  )

  expect(screen.getByTestId('vertical')).toHaveAttribute('data-orientation', 'vertical')
  expect(screen.getByTestId('vertical')).toHaveClass('flex-col')
  expect(screen.getByTestId('horizontal')).toHaveAttribute('data-orientation', 'horizontal')
  expect(screen.getByTestId('horizontal')).toHaveClass('flex-row', 'items-center')
  expect(screen.getByTestId('responsive')).toHaveAttribute('data-orientation', 'responsive')
  expect(screen.getByTestId('responsive')).toHaveClass('flex-col', '@md/field-group:flex-row')
})

test('an invalid field does not turn its whole content red: only its control and its error do', () => {
  render(<Field data-testid="field" data-invalid="true" />)

  expect(screen.getByTestId('field')).not.toHaveClass('data-[invalid=true]:text-destructive')
})

test('a set of fields is a fieldset named by its legend, and disabling it disables its controls', () => {
  render(
    <FieldSet disabled>
      <FieldLegend>Truck</FieldLegend>
      <Field>
        <FieldLabel htmlFor="plate">Plate</FieldLabel>
        <Input id="plate" />
      </Field>
    </FieldSet>,
  )

  const set = screen.getByRole('group', { name: 'Truck' })
  expect(set.tagName).toBe('FIELDSET')
  expect(screen.getByRole('textbox', { name: 'Plate' })).toBeDisabled()
  // The CLI part only dims a label in a field marked disabled: the form marks each field
  // of a disabled set (`molecules/form/field-set.tsx`).
  expect(screen.getByText('Plate')).not.toHaveClass('in-[fieldset:disabled]:text-text-muted')
})

test('a legend takes the type of a section title, or of a label', () => {
  render(
    <>
      <FieldSet>
        <FieldLegend>Truck</FieldLegend>
      </FieldSet>
      <FieldSet>
        <FieldLegend variant="label">Hold</FieldLegend>
      </FieldSet>
    </>,
  )

  expect(screen.getByText('Truck')).toHaveAttribute('data-variant', 'legend')
  expect(screen.getByText('Truck')).toHaveClass('data-[variant=legend]:text-section-title')
  expect(screen.getByText('Hold')).toHaveClass('data-[variant=label]:text-label')
  expect(screen.getByText('Hold')).not.toHaveClass('font-medium', 'text-sm', 'text-base')
})

test('a description is body text in the muted colour; a title, the type of a label', () => {
  render(
    <Field orientation="horizontal">
      <Checkbox id="sealed" />
      <FieldContent data-testid="content">
        <FieldTitle>Sealed</FieldTitle>
        <FieldDescription>The hatches are sealed.</FieldDescription>
      </FieldContent>
    </Field>,
  )

  expect(screen.getByTestId('content')).toHaveAttribute('data-slot', 'field-content')
  expect(screen.getByText('The hatches are sealed.')).toHaveClass('text-body', 'text-text-muted')
  expect(screen.getByText('The hatches are sealed.')).not.toHaveClass('text-sm')
  expect(screen.getByText('Sealed')).toHaveClass('text-label')
  expect(screen.getByText('Sealed')).not.toHaveClass('font-medium', 'leading-snug')
})

test('a field error, as shadcn/ui gives it: an alert, absent while there is no error', () => {
  const { rerender } = render(<FieldError data-testid="error" errors={[]} />)

  expect(screen.queryByTestId('error')).not.toBeInTheDocument()

  rerender(
    <FieldError
      data-testid="error"
      errors={[{ message: 'Enter a number' }, { message: 'Enter a number' }]}
    />,
  )
  expect(screen.getByRole('alert')).toHaveTextContent('Enter a number')
  expect(screen.getByRole('alert')).toHaveClass('text-body', 'text-danger')
  expect(screen.getByRole('alert')).not.toHaveClass('text-sm', 'font-normal')
  expect(screen.queryByRole('list')).not.toBeInTheDocument()

  rerender(
    <FieldError
      data-testid="error"
      errors={[{ message: 'Enter a number' }, undefined, { message: 'Enter a weight above zero' }]}
    />,
  )
  const items = screen.getAllByRole('listitem')
  expect(items.map((item) => item.textContent)).toEqual([
    'Enter a number',
    'Enter a weight above zero',
  ])

  // Its children win over its errors.
  rerender(
    <FieldError data-testid="error" errors={[{ message: 'Enter a number' }]}>
      Own text
    </FieldError>,
  )
  expect(screen.getByTestId('error')).toHaveTextContent('Own text')
})

test('a disabled choice card dims the primary of its border and its fill', () => {
  render(
    <FieldLabel htmlFor="grab" data-testid="card">
      <Field orientation="horizontal">
        <Checkbox id="grab" defaultChecked disabled />
        <FieldContent>
          <FieldTitle>Grab discharge</FieldTitle>
        </FieldContent>
      </Field>
    </FieldLabel>,
  )

  expect(screen.getByTestId('card')).toHaveClass(
    'has-[[data-state=checked]:disabled]:border-primary/50',
    'has-[[data-state=checked]:disabled]:bg-primary/2.5',
    'dark:has-[[data-state=checked]:disabled]:bg-primary/5',
  )
})

test('a separator between fields is a decorative hairline, with an optional text read as text', () => {
  render(
    <>
      <FieldSeparator data-testid="plain" />
      <FieldSeparator data-testid="text">Or</FieldSeparator>
    </>,
  )

  expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  expect(screen.getByTestId('plain')).toHaveAttribute('data-content', 'false')
  expect(screen.getByTestId('text')).toHaveAttribute('data-content', 'true')
  expect(screen.getByTestId('text')).toHaveClass('text-body')
  expect(screen.getByText('Or')).toHaveClass('text-text-muted')
})

test('the parts of a set of fields sit on the 8px and 16px steps', () => {
  render(
    <FieldSet data-testid="set">
      <FieldLegend>Truck</FieldLegend>
      <FieldDescription>What the truck carries.</FieldDescription>
      <FieldContent data-testid="content">
        <FieldTitle>Sealed</FieldTitle>
      </FieldContent>
      <FieldError data-testid="error" errors={[{ message: 'One' }, { message: 'Two' }]} />
    </FieldSet>,
  )

  // 16px between the parts of a set, 8px under its legend and inside a content; the
  // description follows the legend at those 8px, with no pull-up.
  expect(screen.getByTestId('set')).toHaveClass('gap-4')
  expect(screen.getByTestId('set')).not.toHaveClass('gap-6')
  expect(screen.getByText('Truck')).toHaveClass('mb-2')
  expect(screen.getByText('Truck')).not.toHaveClass('mb-3')
  expect(screen.getByText('What the truck carries.')).not.toHaveClass(
    '[[data-variant=legend]+&]:-mt-1.5',
  )
  expect(screen.getByTestId('content')).toHaveClass('gap-2')
  expect(screen.getByTestId('content')).not.toHaveClass('gap-1.5')
  // Several errors read as one block of lines, with no gap off the steps.
  expect(screen.getByRole('list')).not.toHaveClass('gap-1')
})

test('a horizontal field nudges only its own checkbox or radio onto the first line', () => {
  render(
    <>
      <Field data-testid="horizontal" orientation="horizontal" />
      <Field data-testid="responsive" orientation="responsive" />
    </>,
  )

  // A child only (`&>` on each selector of the list): a radio deeper inside is not moved.
  expect(screen.getByTestId('horizontal')).toHaveClass(
    'has-[>[data-slot=field-content]]:[&>[role=checkbox],&>[role=radio]]:mt-0.5',
  )
  expect(screen.getByTestId('responsive')).toHaveClass(
    '@md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],&>[role=radio]]:mt-0.5',
  )
})

test('a free choice card has the edge of a control, which darkens on hover', () => {
  render(
    <FieldLabel htmlFor="conveyor" data-testid="card">
      <Field orientation="horizontal">
        <Checkbox id="conveyor" />
        <FieldContent>
          <FieldTitle>Conveyor discharge</FieldTitle>
        </FieldContent>
      </Field>
    </FieldLabel>,
  )

  const card = screen.getByTestId('card')
  // The border of a control (`input`, as the trigger of a select), not the hairline: only
  // while unchecked, so that it never competes with the primary of a checked card.
  expect(card).toHaveClass(
    'has-[>[data-slot=field]]:not-has-data-[state=checked]:border-input',
    'hover:has-[>[data-slot=field]]:not-has-data-[state=checked]:not-has-disabled:border-text',
    'has-data-[state=checked]:border-primary',
  )
})
