import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SettingsIcon, ShipIcon, TruckIcon } from 'lucide-react'
import { afterEach, expect, test, vi } from 'vitest'
import type { Mock } from 'vitest'

import {
  AppLayout,
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbLink,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutNav,
  AppLayoutNavContent,
  AppLayoutHeader,
  AppLayoutNavFooter,
  AppLayoutNavGroup,
  AppLayoutNavHeader,
  AppLayoutNavItem,
  AppLayoutNavLink,
  AppLayoutNavList,
  AppLayoutNavLogo,
  AppLayoutNavTitle,
  AppLayoutNavUser,
  AppLayoutNavUserItem,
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
        <AppLayoutNavHeader>
          <AppLayoutNavTitle>Portflow</AppLayoutNavTitle>
        </AppLayoutNavHeader>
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

type GroupedAppProps = Readonly<{ onLogOut?: Mock<() => void> }>

function GroupedApp({ onLogOut }: GroupedAppProps) {
  return (
    <AppLayout>
      <AppLayoutNav aria-label="Sections">
        <AppLayoutNavHeader>
          <AppLayoutNavLogo data-testid="logo">P</AppLayoutNavLogo>
          <AppLayoutNavTitle>Portflow</AppLayoutNavTitle>
        </AppLayoutNavHeader>
        <AppLayoutNavContent>
          <AppLayoutNavGroup label="Operations">
            <AppLayoutNavItem>
              <AppLayoutNavLink href="#vessels" current tooltip="Vessels">
                <ShipIcon aria-hidden />
                <span>Vessels</span>
              </AppLayoutNavLink>
            </AppLayoutNavItem>
          </AppLayoutNavGroup>
          <AppLayoutNavGroup label="Administration">
            <AppLayoutNavItem>
              <AppLayoutNavLink href="#settings" tooltip="Settings">
                <SettingsIcon aria-hidden />
                <span>Settings</span>
              </AppLayoutNavLink>
            </AppLayoutNavItem>
          </AppLayoutNavGroup>
        </AppLayoutNavContent>
        <AppLayoutNavFooter>
          <AppLayoutNavUser name="Camille Martin" detail="Operations lead">
            <AppLayoutNavUserItem onSelect={onLogOut}>Log out</AppLayoutNavUserItem>
          </AppLayoutNavUser>
        </AppLayoutNavFooter>
      </AppLayoutNav>
      <AppLayoutContent>
        <AppLayoutHeader>
          <AppLayoutTrigger />
          <AppLayoutBreadcrumb>
            <AppLayoutBreadcrumbLink href="#vessels">Vessels</AppLayoutBreadcrumbLink>
            <AppLayoutBreadcrumbPage>Northern Gull</AppLayoutBreadcrumbPage>
          </AppLayoutBreadcrumb>
        </AppLayoutHeader>
        Content
      </AppLayoutContent>
    </AppLayout>
  )
}

test('the links of the app layout are sorted in sections, each a list named by its title', () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)

  expect(
    within(screen.getByRole('list', { name: 'Operations' })).getByRole('link', { name: 'Vessels' }),
  ).toBeVisible()
  expect(screen.getByRole('list', { name: 'Administration' })).toContainElement(
    screen.getByRole('link', { name: 'Settings' }),
  )
})

// Collapsed, a line sets the sections apart. It is a fill, which forced colours paint as
// the page: there it takes the colour of the text.
test('the line between the sections of the collapsed navigation stays seen in forced colours', () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)

  const section = screen.getByRole('list', { name: 'Administration' }).parentElement
  expect(section).toHaveClass(
    'group-data-[collapsible=icon]:not-first:before:bg-sidebar-border',
    'forced-colors:group-data-[collapsible=icon]:not-first:before:bg-[CanvasText]',
  )
})

test('the logo of the app layout comes first in the navigation, before its title', () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)

  const logo = screen.getByTestId('logo')
  const title = screen.getByText('Portflow')
  expect(screen.getByRole('navigation', { name: 'Sections' })).toContainElement(logo)
  expect(logo).toHaveAttribute('aria-hidden', 'true')
  expect(logo.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('the footer of the app layout shows the user signed in, by name and role', () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)

  const navigation = screen.getByRole('navigation', { name: 'Sections' })
  expect(navigation).toHaveTextContent('Camille Martin')
  expect(navigation).toHaveTextContent('Operations lead')
  expect(screen.getByText('CM')).toHaveAttribute('aria-hidden', 'true')
})

test('the user signed in opens a menu, whose Log out runs its action', async () => {
  stubWindowWidth(1280)
  const onLogOut = vi.fn<() => void>()
  render(<GroupedApp onLogOut={onLogOut} />)

  await userEvent.click(screen.getByRole('button', { name: /Camille Martin/ }))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Log out' }))
  expect(onLogOut).toHaveBeenCalledOnce()
  expect(screen.queryByRole('menu')).toBeNull()
})

test('the breadcrumb beside the trigger leads to the page, whose name is the heading', () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)

  const trigger = screen.getByRole('button', { name: 'Toggle sidebar' })
  const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })
  expect(breadcrumb.parentElement).toBe(trigger.parentElement)
  expect(within(breadcrumb).getByRole('link', { name: 'Vessels' })).toHaveAttribute(
    'href',
    '#vessels',
  )
  const title = screen.getByRole('heading', { level: 1, name: 'Northern Gull' })
  expect(breadcrumb).toContainElement(title)
  expect(title).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('main')).toContainElement(breadcrumb)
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
