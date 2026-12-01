import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import {
  LoadingState,
  LoadingStateLabel,
  LoadingStatePlaceholder,
} from '@portflow/design-system/atoms/loading-state'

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
