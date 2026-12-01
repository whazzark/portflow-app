import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ShipIcon, TruckIcon } from 'lucide-react'
import { afterEach, expect, test, vi } from 'vitest'

import {
  AppLayout,
  AppLayoutContent,
  AppLayoutNav,
  AppLayoutNavItem,
  AppLayoutNavLink,
  AppLayoutNavList,
  AppLayoutNavTitle,
  AppLayoutTrigger,
} from '@portflow/design-system/templates/app-layout'
import { OfficeLayout } from '@portflow/design-system/templates/office-layout'
import { PageLayout, PageLayoutTitle } from '@portflow/design-system/templates/page-layout'
import { stubWindowWidth } from '@portflow/design-system/test/match-media'

afterEach(() => {
  vi.unstubAllGlobals()
  document.cookie = 'sidebar_state=; max-age=0; path=/'
})

function App() {
  return (
    <AppLayout>
      <AppLayoutNav aria-label="Sections">
        <AppLayoutNavTitle>Portflow</AppLayoutNavTitle>
        <AppLayoutNavList>
          <AppLayoutNavItem>
            <AppLayoutNavLink href="#vessels" current tooltip="Vessels">
              <ShipIcon aria-hidden />
              <span>Vessels</span>
            </AppLayoutNavLink>
          </AppLayoutNavItem>
          <AppLayoutNavItem>
            <AppLayoutNavLink href="#trucks" tooltip="Trucks">
              <TruckIcon aria-hidden />
              <span>Trucks</span>
            </AppLayoutNavLink>
          </AppLayoutNavItem>
        </AppLayoutNavList>
      </AppLayoutNav>
      <AppLayoutContent>
        <AppLayoutTrigger />
        Content
      </AppLayoutContent>
    </AppLayout>
  )
}

function navigationColumn(): HTMLElement | null {
  return document.querySelector('[data-slot=sidebar]')
}

test('the app layout has a named navigation and a main content', () => {
  stubWindowWidth(1280)
  render(<App />)

  const navigation = screen.getByRole('navigation', { name: 'Sections' })
  expect(navigation).toContainElement(screen.getByRole('link', { name: 'Vessels' }))
  expect(navigation).toHaveTextContent('Portflow')
  expect(screen.getByRole('main')).toHaveTextContent('Content')
})

test('the current link of the app layout is the page', () => {
  stubWindowWidth(1280)
  render(<App />)

  expect(screen.getByRole('link', { name: 'Vessels' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Trucks' })).not.toHaveAttribute('aria-current')
})

test.each(['{Control>}b{/Control}', '{Meta>}b{/Meta}'])(
  'on a computer %s collapses the navigation to its icons and opens it again',
  async (keys) => {
    stubWindowWidth(1280)
    render(<App />)
    expect(navigationColumn()).toHaveAttribute('data-state', 'expanded')

    await userEvent.keyboard(keys)
    expect(navigationColumn()).toHaveAttribute('data-state', 'collapsed')
    expect(navigationColumn()).toHaveAttribute('data-collapsible', 'icon')
    expect(screen.getByRole('button', { name: 'Toggle sidebar' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    await userEvent.keyboard(keys)
    expect(navigationColumn()).toHaveAttribute('data-state', 'expanded')
  },
)

test('on a phone the trigger opens the navigation in a sheet, which a link closes', async () => {
  stubWindowWidth(390)
  render(<App />)
  expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull()

  await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))
  const sheet = screen.getByRole('dialog', { name: 'Sections' })
  const navigation = screen.getByRole('navigation', { name: 'Sections' })
  expect(sheet).toContainElement(navigation)

  await userEvent.click(screen.getByRole('link', { name: 'Trucks' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('the office layout is the former name of the app layout', () => {
  expect(OfficeLayout).toBe(AppLayout)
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
