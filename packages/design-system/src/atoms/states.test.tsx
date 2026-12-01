import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  ErrorState,
  ErrorStateActions,
  ErrorStateMessage,
} from '@portflow/design-system/atoms/error-state'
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

test('the error state is an alert whose retry is reached with the keyboard', async () => {
  const retry = vi.fn<() => void>()
  render(
    <ErrorState>
      <ErrorStateMessage>The service cannot be reached.</ErrorStateMessage>
      <ErrorStateActions>
        <Button onClick={retry}>Try again</Button>
      </ErrorStateActions>
    </ErrorState>,
  )

  expect(screen.getByRole('alert')).toHaveTextContent('The service cannot be reached.')
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  expect(retry).toHaveBeenCalledOnce()
})
