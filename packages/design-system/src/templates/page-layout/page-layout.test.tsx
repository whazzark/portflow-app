import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { PageLayout, PageLayoutTitle } from '@portflow/design-system/templates/page-layout'

test('the page layout is the main content with its heading', () => {
  render(
    <PageLayout>
      <PageLayoutTitle>Service health</PageLayoutTitle>
    </PageLayout>,
  )

  expect(screen.getByRole('main')).toContainElement(
    screen.getByRole('heading', { level: 1, name: 'Service health' }),
  )
})
