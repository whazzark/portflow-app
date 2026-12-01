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
