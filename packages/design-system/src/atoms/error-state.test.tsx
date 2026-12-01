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

// An identifier in a message can be one long word: it wraps inside the error state
// instead of running out of it at a phone width. `anywhere`, not `break-word`: the parts
// are sized to their content (`items-start`), and only `anywhere` lowers that size.
test('the message of an error state breaks a word longer than its width', () => {
  render(
    <ErrorState>
      <ErrorStateMessage>The rotation cannot be read.</ErrorStateMessage>
    </ErrorState>,
  )

  expect(screen.getByText('The rotation cannot be read.')).toHaveClass('wrap-anywhere')
})
