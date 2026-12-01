import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Label } from '@portflow/design-system/atoms/label'
import { Textarea } from '@portflow/design-system/atoms/textarea'

test('a textarea is named by its label and typed into, over several lines', async () => {
  render(
    <>
      <Label htmlFor="comment">Comment</Label>
      <Textarea id="comment" />
    </>,
  )

  await userEvent.click(screen.getByText('Comment'))
  await userEvent.keyboard('Hold 2 swept.{Enter}Grab changed.')

  const textarea = screen.getByRole('textbox', { name: 'Comment' })
  expect(textarea).toHaveFocus()
  expect(textarea).toHaveValue('Hold 2 swept.\nGrab changed.')
  expect(textarea).toHaveAttribute('aria-multiline', 'true')
})

test('a disabled textarea is skipped by the keyboard and keeps its value', async () => {
  render(
    <>
      <Label htmlFor="note">Note</Label>
      <Textarea id="note" disabled defaultValue="Rain on the quay." />
    </>,
  )

  const textarea = screen.getByRole('textbox', { name: 'Note' })
  expect(textarea).toBeDisabled()
  await userEvent.tab()
  expect(textarea).not.toHaveFocus()
  await userEvent.type(textarea, 'X')
  expect(textarea).toHaveValue('Rain on the quay.')
})

test('a read-only textarea is reached with Tab and keeps its value', async () => {
  render(
    <>
      <Label htmlFor="closure">Closure</Label>
      <Textarea id="closure" readOnly defaultValue="Closed after the last grab." />
    </>,
  )

  const textarea = screen.getByRole('textbox', { name: 'Closure' })
  await userEvent.tab()
  expect(textarea).toHaveFocus()
  await userEvent.keyboard('X')
  expect(textarea).toHaveValue('Closed after the last grab.')
})

test('an invalid textarea says so to assistive technologies', () => {
  render(
    <>
      <Label htmlFor="reason">Reason</Label>
      <Textarea id="reason" aria-invalid />
    </>,
  )

  expect(screen.getByRole('textbox', { name: 'Reason' })).toBeInvalid()
})

// The text takes the type of a control, at every width: one density (ADR 0022). The
// corners, the shadow and the padding are those of an input.
test('a textarea takes the type, the radius, the shadow and the padding of a control', () => {
  render(<Textarea aria-label="Comment" />)

  const textarea = screen.getByRole('textbox', { name: 'Comment' })
  expect(textarea).toHaveClass('text-control', 'rounded-control', 'shadow-control', 'px-control-x')
  expect(textarea.className).not.toMatch(/(^|\s)(md:)?text-(base|sm)(\s|$)/)
  expect(textarea).not.toHaveClass('rounded-md', 'shadow-xs', 'px-3')
})

// It opens at two lines (64px), grows with its text, and is resized only in height: a
// wider textarea would leave the column of its form.
test('a textarea opens at two lines, grows with its text, and resizes only in height', () => {
  render(<Textarea aria-label="Comment" />)

  const textarea = screen.getByRole('textbox', { name: 'Comment' })
  expect(textarea).toHaveClass('min-h-16', 'field-sizing-content', 'resize-y', 'w-full')
})

test('a textarea keeps a focus outline in forced colours', () => {
  render(<Textarea aria-label="Comment" />)

  const textarea = screen.getByRole('textbox', { name: 'Comment' })
  // `outline-hidden` draws a transparent outline, which forced colours paint; `outline-none`
  // draws none, and forced colours drop the ring. Only on focus: at rest, no outline.
  expect(textarea).toHaveClass('outline-none', 'focus-visible:outline-hidden')
  expect(textarea).not.toHaveClass('outline-hidden')
})

// The ring shows at once on focus; only the colours of the border and the fill fade.
test('a textarea fades only its colours, never its focus ring', () => {
  render(<Textarea aria-label="Comment" />)

  const textarea = screen.getByRole('textbox', { name: 'Comment' })
  expect(textarea).toHaveClass('transition-colors')
  expect(textarea.className).not.toMatch(/transition-\[[^\]]*box-shadow/)
})

// As an input: hovered, an editable textarea darkens its border to the colour of the
// text; a read-only one keeps its resting border. The condition sits in `:where()`, so
// the hover keeps the specificity of one pseudo-class, and reads the `readonly`
// attribute, not `:read-only`, which a disabled textarea matches too.
test('a hovered textarea darkens its border, unless it is read-only', () => {
  render(<Textarea aria-label="Comment" />)

  const textarea = screen.getByRole('textbox', { name: 'Comment' })
  expect(textarea).toHaveClass('hover:not-[:where([readonly])]:border-text')
  expect(textarea).not.toHaveClass('hover:border-text')
  expect(textarea.className).not.toMatch(/(^|\s)[^\s]*read-only:[^\s]*border/)
})

// As an input: an invalid textarea keeps its danger border and draws no ring at rest; on
// focus it draws the ordinary ring, in `ring`, at the width of the token.
test('an invalid textarea draws the ordinary focus ring over its danger border', () => {
  render(<Textarea aria-label="Reason" aria-invalid />)

  const textarea = screen.getByRole('textbox', { name: 'Reason' })
  expect(textarea).toHaveClass(
    'aria-invalid:border-destructive',
    'focus-visible:border-ring',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
  )
  expect(textarea.className).not.toMatch(/(^|[\s:])ring-\d/)
  expect(textarea.className).not.toMatch(/(^|[\s:])ring-\[/)
  expect(textarea.className).not.toMatch(/ring-(ring|destructive)\//)
  expect(textarea.className).not.toMatch(/(^|\s)[^\s]*:ring-destructive(\s|$)/)
})

// A disabled textarea takes no pointer events: a cursor set on it would never show.
test('a disabled textarea ignores the pointer and sets no cursor it cannot show', () => {
  render(<Textarea aria-label="Note" disabled />)

  const textarea = screen.getByRole('textbox', { name: 'Note' })
  expect(textarea).toHaveClass('disabled:pointer-events-none', 'disabled:opacity-50')
  expect(textarea.className).not.toMatch(/cursor-/)
})

// A read-only textarea does not look editable: it takes the muted fill, in every theme.
test('a read-only textarea takes the muted fill, and only a read-only one', () => {
  render(<Textarea aria-label="Closure" readOnly />)

  const textarea = screen.getByRole('textbox', { name: 'Closure' })
  expect(textarea).toHaveClass('[&[readonly]]:bg-surface-muted')
  expect(textarea.className).not.toMatch(/(^|\s)read-only:/)
})

// In light the textarea is a white well on the tinted page; in dark, a fill of
// border-strong, the alpha the contrast test reads from the atoms.
test('a textarea is filled with the surface in light and bg-input in dark', () => {
  render(<Textarea aria-label="Comment" />)

  const textarea = screen.getByRole('textbox', { name: 'Comment' })
  expect(textarea).toHaveClass(
    'bg-surface',
    'dark:bg-input/30',
    'placeholder:text-muted-foreground',
  )
  expect(textarea).not.toHaveClass('bg-transparent')
})
