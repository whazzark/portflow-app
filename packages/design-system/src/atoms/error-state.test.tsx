import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  ErrorState,
  ErrorStateActions,
  ErrorStateMessage,
} from '@portflow/design-system/atoms/error-state'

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

test('the error state takes the radius of a card, its message the body type role', () => {
  render(
    <ErrorState>
      <ErrorStateMessage>The vessels cannot be read.</ErrorStateMessage>
    </ErrorState>,
  )

  const alert = screen.getByRole('alert')
  const message = screen.getByText('The vessels cannot be read.')

  expect(alert).toHaveClass('rounded-card', 'border', 'border-danger', 'bg-surface')
  expect(alert).not.toHaveClass('rounded-lg')
  expect(message).toHaveClass('text-body', 'text-text')
})
