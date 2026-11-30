import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Input } from '@portflow/design-system/atoms/input'
import { Label } from '@portflow/design-system/atoms/label'

test('an input is named by its label and typed into', async () => {
  render(
    <>
      <Label htmlFor="vessel">Vessel</Label>
      <Input id="vessel" />
    </>,
  )

  await userEvent.click(screen.getByText('Vessel'))
  await userEvent.keyboard('Atlantic Star')
  expect(screen.getByRole('textbox', { name: 'Vessel' })).toHaveValue('Atlantic Star')
})

test('a disabled input is skipped by the keyboard and keeps its value', async () => {
  render(
    <>
      <Label htmlFor="berth">Berth</Label>
      <Input id="berth" disabled defaultValue="North 2" />
    </>,
  )

  const input = screen.getByRole('textbox', { name: 'Berth' })
  expect(input).toBeDisabled()
  await userEvent.tab()
  expect(input).not.toHaveFocus()
  await userEvent.type(input, 'X')
  expect(input).toHaveValue('North 2')
})

test('a read-only input is reached with Tab and keeps its value', async () => {
  render(
    <>
      <Label htmlFor="reference">Reference</Label>
      <Input id="reference" readOnly defaultValue="DSC-0412" />
    </>,
  )

  const input = screen.getByRole('textbox', { name: 'Reference' })
  await userEvent.tab()
  expect(input).toHaveFocus()
  await userEvent.keyboard('X')
  expect(input).toHaveValue('DSC-0412')
})

test('an invalid input says so to assistive technologies', () => {
  render(
    <>
      <Label htmlFor="weight">Gross weight</Label>
      <Input id="weight" aria-invalid defaultValue="-3" />
    </>,
  )

  expect(screen.getByRole('textbox', { name: 'Gross weight' })).toBeInvalid()
})

// The value takes the type of a control, at every width: one density (ADR 0022). The
// corners and the shadow are those of a control; the button of a file input, a label.
test('an input takes the type, the radius and the shadow of its role', () => {
  render(<Input aria-label="Vessel" />)

  const input = screen.getByRole('textbox', { name: 'Vessel' })
  expect(input).toHaveClass('text-control', 'rounded-control', 'shadow-control', 'file:text-label')
  expect(input.className).not.toMatch(/(^|\s)(md:)?text-(base|sm)(\s|$)/)
  expect(input).not.toHaveClass('rounded-md', 'shadow-xs', 'file:text-sm', 'file:font-medium')
})

// The button of a file input is outlined, so that it reads as a button and not as a
// value: a hairline on its transparent fill, the corners of an item, a gap before the
// file name, the full height of the content box so that it sits centred. Its border is
// that of the input, and text-muted in dark, where border-strong on the 30% fill would
// fall under 3:1.
test('the button of a file input is outlined', () => {
  render(<Input aria-label="Weighing ticket" type="file" />)

  const input = screen.getByLabelText('Weighing ticket')
  expect(input).toHaveClass(
    'file:border',
    'file:border-input',
    'dark:file:border-text-muted',
    'file:bg-transparent',
    'file:rounded-item',
    'file:px-2',
    'file:me-2',
    'file:h-full',
    'file:items-center',
  )
  expect(input).not.toHaveClass('file:border-0', 'file:h-7')
})

test('an input keeps a focus outline in forced colours', () => {
  render(<Input aria-label="Vessel" />)

  const input = screen.getByRole('textbox', { name: 'Vessel' })
  // `outline-hidden` draws a transparent outline, which forced colours paint; `outline-none`
  // draws none, and forced colours drop the ring. Only on focus: at rest, no outline.
  expect(input).toHaveClass('outline-none', 'focus-visible:outline-hidden')
  expect(input).not.toHaveClass('outline-hidden')
})

// The ring shows at once on focus; only the colours of the border and the fill fade.
test('an input fades only its colours, never its focus ring', () => {
  render(<Input aria-label="Vessel" />)

  const input = screen.getByRole('textbox', { name: 'Vessel' })
  expect(input).toHaveClass('transition-colors')
  expect(input.className).not.toMatch(/transition-\[[^\]]*box-shadow/)
})

// Hovered, an editable input darkens its border to the colour of the text; a read-only
// one keeps its resting border: it cannot be edited. The condition sits in `:where()`, so
// the hover keeps the specificity of one pseudo-class: focus and an error come later in
// the stylesheet, with the same specificity, and keep their own border. The variant reads
// the `readonly` attribute, not `:read-only`, which a disabled input and a file input
// match too.
test('a hovered input darkens its border, unless it is read-only', () => {
  render(<Input aria-label="Vessel" />)

  const input = screen.getByRole('textbox', { name: 'Vessel' })
  expect(input).toHaveClass('hover:not-[:where([readonly])]:border-text')
  expect(input).not.toHaveClass('hover:border-text')
  expect(input.className).not.toMatch(/(^|\s)[^\s]*read-only:[^\s]*border/)
})

// An invalid input keeps its danger border and draws no ring at rest. On focus it draws
// the ordinary ring, in `ring`, over its danger border: focus reads the same everywhere.
test('an invalid input draws the ordinary focus ring over its danger border', () => {
  render(<Input aria-label="Gross weight" aria-invalid />)

  const input = screen.getByRole('textbox', { name: 'Gross weight' })
  expect(input).toHaveClass(
    'aria-invalid:border-destructive',
    'focus-visible:ring-3',
    'focus-visible:ring-ring',
  )
  expect(input.className).not.toMatch(/(^|\s)[^\s]*:ring-destructive(\s|$)/)
  expect(input.className).not.toMatch(/(^|\s)(aria-invalid:)?ring-\d/)
})

// A disabled input takes no pointer events: a cursor set on it would never show.
test('a disabled input ignores the pointer and sets no cursor it cannot show', () => {
  render(<Input aria-label="Berth" disabled />)

  const input = screen.getByRole('textbox', { name: 'Berth' })
  expect(input).toHaveClass('disabled:pointer-events-none')
  expect(input.className).not.toMatch(/cursor-/)
})

// A read-only input does not look editable: it takes the muted fill, in every theme. The
// variant reads the `readonly` attribute, not `:read-only`, which a disabled input and a
// file input match too. Its specificity outweighs the dark fill.
test('a read-only input takes the muted fill, and only a read-only one', () => {
  render(<Input aria-label="Reference" readOnly defaultValue="DSC-0412" />)

  const input = screen.getByRole('textbox', { name: 'Reference' })
  expect(input).toHaveClass('[&[readonly]]:bg-surface-muted')
  expect(input.className).not.toMatch(/(^|\s)read-only:/)
})

// In light the input is a white well on the tinted page; in dark, a fill of border-strong.
test('an input is filled with the surface in light and bg-input in dark', () => {
  render(<Input aria-label="Vessel" />)

  const input = screen.getByRole('textbox', { name: 'Vessel' })
  expect(input).toHaveClass('bg-surface', 'dark:bg-input/30', 'file:bg-transparent')
  expect(input).not.toHaveClass('bg-transparent')
})
