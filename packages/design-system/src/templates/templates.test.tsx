import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import {
  AppLayout,
  AppLayoutContent,
  AppLayoutNav,
  AppLayoutNavItem,
  AppLayoutNavList,
} from '@portflow/design-system/templates/app-layout'
import { PageLayout, PageLayoutTitle } from '@portflow/design-system/templates/page-layout'

test('the app layout has a named navigation and a main content', () => {
  render(
    <AppLayout>
      <AppLayoutNav aria-label="Sections">
        <AppLayoutNavList>
          <AppLayoutNavItem>
            <a href="/vessels">Vessels</a>
          </AppLayoutNavItem>
        </AppLayoutNavList>
      </AppLayoutNav>
      <AppLayoutContent>Content</AppLayoutContent>
    </AppLayout>,
  )

  expect(screen.getByRole('navigation', { name: 'Sections' })).toContainElement(
    screen.getByRole('link', { name: 'Vessels' }),
  )
  expect(screen.getByRole('main')).toHaveTextContent('Content')
})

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
