import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from '@portflow/design-system/atoms/empty-state'

test('the empty state names what is missing and offers its action', () => {
  render(
    <EmptyState aria-labelledby="empty-title">
      <EmptyStateTitle id="empty-title">No vessel yet</EmptyStateTitle>
      <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
      <EmptyStateActions>
        <Button>Announce a vessel</Button>
      </EmptyStateActions>
    </EmptyState>,
  )

  expect(screen.getByRole('region', { name: 'No vessel yet' })).toBeVisible()
  expect(screen.getByRole('heading', { name: 'No vessel yet' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Announce a vessel' })).toBeVisible()
})
