import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Label } from '@portflow/design-system/atoms/label'
import { RadioGroup, RadioGroupItem } from '@portflow/design-system/atoms/radio-group'

type DischargeProps = Readonly<{ invalid?: boolean; disabled?: boolean }>

/** A group of placeholder choices, each named by its label. */
function Discharge({ invalid = false, disabled = false }: DischargeProps) {
  return (
    <RadioGroup aria-label="Discharge" aria-invalid={invalid || undefined} disabled={disabled}>
      <Label>
        <RadioGroupItem value="grab" /> Grab
      </Label>
      <Label>
        <RadioGroupItem value="conveyor" /> Conveyor
      </Label>
    </RadioGroup>
  )
}

test('a radio group takes one choice: Tab reaches it, the arrows move between its choices', async () => {
  const user = userEvent.setup()
  render(<Discharge />)

  expect(screen.getByRole('radiogroup', { name: 'Discharge' })).toBeInTheDocument()
  await user.tab()
  const grab = screen.getByRole('radio', { name: 'Grab' })
  expect(grab).toHaveFocus()
  await user.keyboard(' ')
  expect(grab).toBeChecked()
  // The arrows move the focus (a browser also takes the choice it lands on: jsdom does not
  // run that part of Radix); Space takes it, and frees the other.
  await user.keyboard('{ArrowDown}')
  const conveyor = screen.getByRole('radio', { name: 'Conveyor' })
  expect(conveyor).toHaveFocus()
  await user.keyboard(' ')
  expect(conveyor).toBeChecked()
  expect(grab).not.toBeChecked()
})

test('a choice is made by a click on the text of its label', async () => {
  render(<Discharge />)

  await userEvent.click(screen.getByText('Conveyor'))
  expect(screen.getByRole('radio', { name: 'Conveyor' })).toBeChecked()
})

test('a disabled radio group is skipped by the keyboard and keeps its state', async () => {
  render(<Discharge disabled />)

  await userEvent.tab()
  expect(document.body).toHaveFocus()
  await userEvent.click(screen.getByText('Grab'))
  expect(screen.getByRole('radio', { name: 'Grab' })).not.toBeChecked()
})

test('an invalid radio group says so to assistive technologies', () => {
  render(<Discharge invalid />)

  expect(screen.getByRole('radiogroup', { name: 'Discharge' })).toHaveAttribute(
    'aria-invalid',
    'true',
  )
})

test('a radio takes the size, the radius, the shadow and the hit area of its role', () => {
  render(<Discharge />)

  const grab = screen.getByRole('radio', { name: 'Grab' })
  expect(grab).toHaveClass('size-4', 'rounded-pill', 'shadow-control', 'after:-inset-hit')
  expect(grab).not.toHaveClass('rounded-full', 'shadow-xs')
})

test('a radio draws its focus ring at the width of the tokens, apart from the circle', () => {
  render(<Discharge />)

  const grab = screen.getByRole('radio', { name: 'Grab' })
  expect(grab).toHaveClass(
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
    'focus-visible:ring-offset-2',
    'ring-offset-background',
  )
  expect(grab.className).not.toMatch(/(^|[\s:])ring-\d|ring-\[|ring-ring\/|ring-destructive\//)
})

test('a radio keeps a focus outline in forced colours, and its dot their text colour', async () => {
  render(<Discharge />)

  const grab = screen.getByRole('radio', { name: 'Grab' })
  expect(grab).toHaveClass('outline-none', 'focus-visible:outline-hidden')
  expect(grab).not.toHaveClass('outline-hidden')
  await userEvent.click(grab)
  // The dot is filled with the current colour, which forced colours replace.
  const dot = grab.querySelector('svg')
  expect(dot).toHaveClass('fill-current')
  expect(dot).not.toHaveClass('fill-primary')
})

test('a free radio darkens its border when the circle or its label is hovered', () => {
  render(<Discharge />)

  expect(screen.getByRole('radio', { name: 'Grab' })).toHaveClass(
    'hover:enabled:data-[state=unchecked]:not-aria-invalid:not-in-[[aria-invalid=true]]:border-text',
    'in-[label:hover]:enabled:data-[state=unchecked]:not-aria-invalid:not-in-[[aria-invalid=true]]:border-text',
  )
})

test('every radio of an invalid group draws its border in danger, hovered or not', () => {
  render(<Discharge invalid />)

  for (const radio of screen.getAllByRole('radio')) {
    // The group carries `aria-invalid`: the hover guard reads it too, so that hovering a
    // circle or its label keeps the danger border.
    expect(radio).toHaveClass(
      'in-[[aria-invalid=true]]:border-destructive',
      'hover:enabled:data-[state=unchecked]:not-aria-invalid:not-in-[[aria-invalid=true]]:border-text',
    )
    expect(radio).not.toHaveClass(
      'hover:enabled:data-[state=unchecked]:not-aria-invalid:border-text',
    )
  }
})
