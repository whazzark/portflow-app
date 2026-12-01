import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { FieldDivider } from '@portflow/design-system/atoms/field-divider'

test('a divider between fields is one decorative hairline, with no fill', () => {
  render(<FieldDivider data-testid="divider" />)

  const divider = screen.getByTestId('divider')
  expect(screen.queryByRole('separator')).not.toBeInTheDocument()
  expect(divider).toHaveAttribute('data-content', 'false')
  expect(divider.querySelectorAll('[data-slot=separator]')).toHaveLength(1)
  expect(divider.className).not.toMatch(/(^|\s)bg-/)
})

test('a divider with a text sets it between two lines, read as text, on no fill', () => {
  render(<FieldDivider data-testid="divider">Or</FieldDivider>)

  const divider = screen.getByTestId('divider')
  expect(divider).toHaveAttribute('data-content', 'true')
  // Line, text, line: no patch of the page colour behind the text, so that it is right on
  // a surface too.
  expect(divider.querySelectorAll('[data-slot=separator]')).toHaveLength(2)
  expect(divider).toHaveClass('flex', 'items-center', 'gap-2')
  const text = screen.getByText('Or')
  expect(text).toHaveClass('text-body', 'text-text-muted')
  expect(text.className).not.toMatch(/(^|\s)bg-/)
  expect(screen.queryByRole('separator')).not.toBeInTheDocument()
})

test('a divider grows with a text that wraps, centred between its lines', () => {
  render(<FieldDivider data-testid="divider">Then the weighing of the truck</FieldDivider>)

  // A fixed 20px would let a text on two lines, in a narrow column or zoomed in, run over
  // the fields around it.
  const divider = screen.getByTestId('divider')
  expect(divider).toHaveClass('min-h-5')
  expect(divider).not.toHaveClass('h-5')
  expect(screen.getByText('Then the weighing of the truck')).toHaveClass('text-center')
  // Its lines keep 16px each, so that it still reads line, text, line.
  for (const line of divider.querySelectorAll('[data-slot=separator]')) {
    expect(line).toHaveClass('min-w-4')
  }
})
