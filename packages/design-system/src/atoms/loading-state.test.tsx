import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import {
  LoadingState,
  LoadingStateLabel,
  LoadingStatePlaceholder,
} from '@portflow/design-system/atoms/loading-state'
import { Skeleton } from '@portflow/design-system/atoms/skeleton'

test('the loading state is a status that reads its label only', () => {
  render(
    <LoadingState>
      <LoadingStateLabel>Loading…</LoadingStateLabel>
      <LoadingStatePlaceholder />
    </LoadingState>,
  )

  expect(screen.getByRole('status')).toHaveTextContent(/^Loading…$/)
})

test('the label of the loading state takes the body type role, muted', () => {
  render(<LoadingStateLabel>Loading…</LoadingStateLabel>)
  const label = screen.getByText('Loading…')

  expect(label).toHaveClass('text-body', 'text-text-muted')
  expect(label).not.toHaveClass('text-sm')
})

test('the placeholder stands for three lines when it is given no shape', () => {
  const { container } = render(<LoadingStatePlaceholder />)
  const placeholder = container.firstElementChild

  expect(placeholder).toHaveAttribute('aria-hidden', 'true')
  expect(placeholder?.querySelectorAll('[data-slot=skeleton]')).toHaveLength(3)
})

// A placeholder shaped like the content it stands for moves less when the content comes.
test('the placeholder takes the shapes it is given, hidden from assistive technologies', () => {
  const { container } = render(
    <LoadingStatePlaceholder>
      <Skeleton className="h-control w-1/2" />
    </LoadingStatePlaceholder>,
  )
  const placeholder = container.firstElementChild

  expect(placeholder).toHaveAttribute('aria-hidden', 'true')
  expect(placeholder?.querySelectorAll('[data-slot=skeleton]')).toHaveLength(1)
  expect(placeholder?.querySelector('[data-slot=skeleton]')).toHaveClass('w-1/2')
})
