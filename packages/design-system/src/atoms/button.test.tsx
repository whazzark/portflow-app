import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'

test('a button is reached with Tab and pressed with Enter or Space', async () => {
  const onClick = vi.fn<() => void>()
  render(<Button onClick={onClick}>Save</Button>)

  await userEvent.tab()
  expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await userEvent.keyboard(' ')
  expect(onClick).toHaveBeenCalledTimes(2)
})

test('a disabled button cannot be pressed', async () => {
  const onClick = vi.fn<() => void>()
  render(
    <Button disabled onClick={onClick}>
      Save
    </Button>,
  )

  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
  expect(onClick).not.toHaveBeenCalled()
})

// The label takes the type of a control, not the raw scale; the corners and the shadow
// are those of a control.
test.each(['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const)(
  'a %s button takes the type and the corners of a control',
  (variant) => {
    render(<Button variant={variant}>Save</Button>)

    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveClass('text-label', 'rounded-control')
    expect(button).not.toHaveClass('text-sm', 'font-medium', 'rounded-md')
  },
)

test('an outlined button takes the shadow of a control', () => {
  render(<Button variant="outline">Cancel</Button>)

  const button = screen.getByRole('button', { name: 'Cancel' })
  expect(button).toHaveClass('shadow-control')
  expect(button).not.toHaveClass('shadow-xs')
})

test('a button with an icon keeps the padding of the density', () => {
  render(
    <Button>
      <svg aria-hidden />
      Save
    </Button>,
  )

  expect(screen.getByRole('button', { name: 'Save' }).className).not.toMatch(/has-\[>svg\]:px-/)
})

// Forced colours drop the ring, a shadow: a transparent outline is what they paint. On
// keyboard focus only: an outline at rest would draw every button the same, focused or not.
test.each(['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const)(
  'the focus ring of a %s button shows in forced colours, on the focused button only',
  (variant) => {
    render(<Button variant={variant}>Save</Button>)

    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveClass(
      'focus-visible:ring-focus',
      'outline-none',
      'focus-visible:outline-hidden',
    )
    expect(button).not.toHaveClass('outline-hidden')
  },
)

// One width for every focus ring, the token's: no raw `ring-2` or `ring-3`.
test.each(['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const)(
  'the focus ring of a %s button takes the width of the tokens',
  (variant) => {
    render(<Button variant={variant}>Save</Button>)

    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveClass('focus-visible:ring-focus')
    expect(button.className).not.toMatch(/(^|[\s:])ring-\d/)
  },
)

// The ring is drawn in `ring`, the colour of the primary fill, and in `destructive` on a
// destructive button: on those fills a halo of the page colour sets it apart.
test.each(['default', 'destructive'] as const)(
  'the focus ring of a %s button stands apart from its fill',
  (variant) => {
    render(<Button variant={variant}>Save</Button>)

    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
      'focus-visible:ring-offset-2',
      'focus-visible:ring-offset-background',
    )
  },
)

// The other variants have no fill of the ring's colour: their ring sits on the page.
test.each(['secondary', 'outline', 'ghost', 'link'] as const)(
  'the focus ring of a %s button has no halo',
  (variant) => {
    render(<Button variant={variant}>Save</Button>)

    expect(screen.getByRole('button', { name: 'Save' }).className).not.toMatch(/ring-offset/)
  },
)

// The border of a control reaches 3:1 against the page in every theme: `border-input`
// (border-strong), not the hairline `border` it took outside the dark theme.
test('an outlined button draws its border in the colour of a control in every theme', () => {
  render(<Button variant="outline">Cancel</Button>)

  const button = screen.getByRole('button', { name: 'Cancel' })
  expect(button).toHaveClass('border', 'border-input')
  expect(button).not.toHaveClass('dark:border-input')
})

// With a border, a secondary button looked like an outlined one: only its fill sets it
// apart (1.17:1 against the page in light, 1.76:1 in dark), its label names it.
test('a secondary button draws no border, unlike an outlined one', () => {
  render(<Button variant="secondary">Export</Button>)

  const button = screen.getByRole('button', { name: 'Export' })
  expect(button).not.toHaveClass('border')
  expect(button).not.toHaveClass('border-input')
})

// At half its alpha the dark hover of a ghost button barely shows (1.05 to 1.09:1): it
// takes the full `accent`, as in the light theme.
test('a ghost button hovers in the full accent in every theme', () => {
  render(<Button variant="ghost">Filter</Button>)

  const button = screen.getByRole('button', { name: 'Filter' })
  expect(button).toHaveClass('hover:bg-accent')
  expect(button.className).not.toMatch(/bg-accent\/\d+/)
})

// At 80% of its fill over the page, a hovered secondary button barely changed (1.03:1 in
// light): it darkens to the `border` fill instead.
test('a hovered secondary button darkens to the border fill', () => {
  render(<Button variant="secondary">Export</Button>)

  const button = screen.getByRole('button', { name: 'Export' })
  expect(button).toHaveClass('hover:bg-border')
  expect(button.className).not.toMatch(/bg-secondary\/\d+/)
})

// A label longer than the room it has ends with an ellipsis: the text sits in a span that
// truncates, the button never grows past its container, and its name stays whole.
test('a button truncates a long label and keeps its whole name', () => {
  const label = 'Export the weighings of the discharge as a spreadsheet'
  render(
    <Button>
      <svg aria-hidden />
      {label}
    </Button>,
  )

  const button = screen.getByRole('button', { name: label })
  expect(button).toHaveClass('max-w-full')
  const text = screen.getByText(label)
  expect(text.tagName).toBe('SPAN')
  expect(text).toHaveClass('truncate')
  expect(button.querySelector('svg')?.parentElement).toBe(button)
})

test('an icon button is named by its aria-label and is as high as it is wide', () => {
  render(
    <Button size="icon" aria-label="Close">
      <svg aria-hidden />
    </Button>,
  )

  expect(screen.getByRole('button', { name: 'Close' })).toHaveClass('size-control')
})

test('a button rendered as its child keeps the role of the child and the look of a button', () => {
  render(
    <Button asChild variant="outline">
      <a href="/">Back to the home page</a>
    </Button>,
  )

  const link = screen.getByRole('link', { name: 'Back to the home page' })
  expect(link).toHaveClass('h-control', 'border-input')
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

// A hover fades its colours; the focus ring shows at once, and nothing else is animated.
test('a button fades only its colours, never its focus ring', () => {
  render(<Button>Save</Button>)

  const button = screen.getByRole('button', { name: 'Save' })
  expect(button).toHaveClass('transition-colors')
  expect(button).not.toHaveClass('transition-all')
})

// As an invalid input: an outlined button that triggers a field (a date picker, say) draws
// its border in danger, and on focus the ordinary ring, in `ring`, so that focus reads the
// same on every control.
test('an invalid outlined button draws its border in danger and the ordinary focus ring', () => {
  render(
    <Button variant="outline" aria-invalid>
      Pick a date
    </Button>,
  )

  const button = screen.getByRole('button', { name: 'Pick a date' })
  expect(button).toHaveClass('aria-invalid:border-destructive', 'focus-visible:ring-ring')
  expect(button.className).not.toMatch(/(^|\s)aria-invalid:ring-destructive(\s|$)/)
})
