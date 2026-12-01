import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { FieldLiveError } from '@portflow/design-system/atoms/field-error'

test('a live field error is a polite live region, kept in the accessibility tree while empty', () => {
  const { rerender } = render(<FieldLiveError id="error" data-testid="message" />)

  // A live region must be there before its text for every screen reader to read it out:
  // empty, it takes no room (`sr-only`) but is not removed (`hidden`, or no element).
  const region = document.getElementById('error')
  expect(region).toBeEmptyDOMElement()
  expect(region).toHaveAttribute('aria-live', 'polite')
  expect(region).toHaveClass('empty:sr-only')
  // Not an alert: one per field would interrupt on each when a form is submitted.
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()

  rerender(
    <FieldLiveError id="error" data-testid="message">
      Enter the plate of the truck
    </FieldLiveError>,
  )
  expect(region).toHaveTextContent('Enter the plate of the truck')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.getByTestId('message')).toHaveClass('text-body', 'text-danger')
})

test('a live field error shows each message once, and a list for several', () => {
  render(
    <FieldLiveError
      id="error"
      errors={[{ message: 'Enter a number' }, { message: 'Enter a weight above zero' }]}
    />,
  )

  const items = screen.getAllByRole('listitem')
  expect(items.map((item) => item.textContent)).toEqual([
    'Enter a number',
    'Enter a weight above zero',
  ])
})
