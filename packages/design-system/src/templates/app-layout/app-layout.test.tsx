import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SettingsIcon, ShipIcon, TruckIcon } from 'lucide-react'
import { createRef } from 'react'
import type { ReactNode } from 'react'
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
          <AppLayoutNavLogo data-testid="logo" />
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

test('the logo of the app layout comes first in the navigation, alone in its header: no title repeats the name', () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)

  const logo = screen.getByTestId('logo')
  const navigation = screen.getByRole('navigation', { name: 'Sections' })
  expect(navigation).toContainElement(logo)
  expect(logo.parentElement).toHaveTextContent('')
  expect(
    logo.compareDocumentPosition(screen.getByText('Operations')) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
})

test('the logo of the app layout is one image named Portflow, read once, with no heading', () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)

  const navigation = screen.getByRole('navigation', { name: 'Sections' })
  expect(within(navigation).getAllByRole('img', { name: 'Portflow' })).toHaveLength(1)
  expect(screen.getByRole('img', { name: 'Portflow' })).toBe(screen.getByTestId('logo'))
  expect(screen.getByTestId('logo')).not.toHaveAttribute('aria-hidden')
  expect(screen.getByTestId('logo')).toBeEmptyDOMElement()
  expect(screen.queryByRole('heading', { name: 'Portflow' })).toBeNull()
  expect(within(navigation).queryAllByRole('heading')).toHaveLength(0)
})

test('expanded, the logo of the app layout is the full logo, which follows the theme', () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)
  expect(navigationColumn()).toHaveAttribute('data-state', 'expanded')

  const classes = screen.getByTestId('logo').className
  expect(classes).toContain('bg-(image:--access-logo-image)')
  expect(classes).toContain('aspect-[544/160]')
  expect(classes).toContain('h-12')
  expect(classes).toContain('max-w-full')
  expect(classes).toContain('mt-2')
  expect(classes).toContain('ml-2')
  expect(classes).toContain('group-data-[collapsible=icon]:m-0')
  expect(classes).toContain('group-data-[collapsible=icon]:bg-(image:--app-logo-image)')
})

test('collapsed, the logo of the app layout stays a square at the height of a control, named once', async () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)
  await userEvent.keyboard('{Control>}b{/Control}')
  expect(navigationColumn()).toHaveAttribute('data-state', 'collapsed')
  expect(navigationColumn()).toHaveAttribute('data-collapsible', 'icon')

  const logo = screen.getByRole('img', { name: 'Portflow' })
  expect(screen.getAllByRole('img', { name: 'Portflow' })).toHaveLength(1)
  expect(logo).toBe(screen.getByTestId('logo'))
  // The swap is one element: the classes of the collapsed state answer to the column.
  expect(navigationColumn()).toContainElement(logo)
  expect(logo.className).toContain('group-data-[collapsible=icon]:size-control')
  expect(logo.className).toContain('shrink-0')
  expect(logo.className).not.toContain('sr-only')
  expect(logo.className).not.toContain('hidden')
})

test('on a phone, the sheet shows the full logo, named once, with no heading', async () => {
  stubWindowWidth(390)
  render(<GroupedApp />)
  await userEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }))

  const sheet = screen.getByRole('dialog', { name: 'Sections' })
  // No column around it sets `data-collapsible`: only the expanded classes apply.
  expect(sheet.closest('[data-collapsible]')).toBeNull()
  expect(within(sheet).getAllByRole('img', { name: 'Portflow' })).toHaveLength(1)
  expect(within(sheet).getByRole('img', { name: 'Portflow' }).className).toContain(
    'bg-(image:--access-logo-image)',
  )
  expect(within(sheet).queryByRole('heading', { name: 'Portflow' })).toBeNull()
})

test('collapsed, the logo of the app layout stays a square at the height of a control, named once', async () => {
  stubWindowWidth(1280)
  render(<GroupedApp />)
  await userEvent.keyboard('{Control>}b{/Control}')
  expect(navigationColumn()).toHaveAttribute('data-state', 'collapsed')

  const logo = screen.getByRole('img', { name: 'Portflow' })
  expect(screen.getAllByRole('img', { name: 'Portflow' })).toHaveLength(1)
  expect(logo).toBe(screen.getByTestId('logo'))
  expect(logo.className).toContain('size-control')
  expect(logo.className).toContain('shrink-0')
  expect(logo.className).not.toContain('sr-only')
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

type AppWithUserProps = Readonly<{ user: ReactNode }>

function AppWithUser({ user }: AppWithUserProps) {
  return (
    <AppLayout>
      <AppLayoutNav aria-label="Sections">
        <AppLayoutNavFooter>{user}</AppLayoutNavFooter>
      </AppLayoutNav>
      <AppLayoutContent>
        <AppLayoutTrigger />
      </AppLayoutContent>
    </AppLayout>
  )
}

test('with no menu item, the logged-in user is text with their initials, no button', async () => {
  stubWindowWidth(1280)
  render(
    <AppWithUser
      user={<AppLayoutNavUser name="Camille Martin" detail="Operations lead" data-testid="user" />}
    />,
  )

  const user = screen.getByTestId('user')
  const trigger = screen.getByRole('button', { name: 'Toggle sidebar' })
  expect(user).toContainElement(screen.getByText('Camille Martin'))
  expect(user).toContainElement(screen.getByText('Operations lead'))
  expect(within(user).getByText('CM')).toHaveAttribute('aria-hidden', 'true')
  // No chevron.
  expect(user.querySelector('svg')).toBeNull()
  expect(screen.getAllByRole('button')).toEqual([trigger])

  await userEvent.tab()
  expect(trigger).toHaveFocus()
})

test.each<{ case: string; items: ReactNode }>([
  { case: 'null', items: null },
  { case: 'false', items: false },
  { case: 'a list of items all left out', items: [false, null, undefined] },
])('a menu whose items are $case is no menu', ({ items }) => {
  stubWindowWidth(1280)
  render(<AppWithUser user={<AppLayoutNavUser name="Camille Martin">{items}</AppLayoutNavUser>} />)

  expect(screen.getByText('Camille Martin')).toBeVisible()
  expect(screen.queryByRole('button', { name: /Camille Martin/ })).toBeNull()
})

test('one item among those left out is enough for the menu of the user', async () => {
  stubWindowWidth(1280)
  render(
    <AppWithUser
      user={
        <AppLayoutNavUser name="Camille Martin">
          {false}
          <AppLayoutNavUserItem>Log out</AppLayoutNavUserItem>
        </AppLayoutNavUser>
      }
    />,
  )

  await userEvent.click(screen.getByRole('button', { name: 'Camille Martin' }))
  expect(screen.getByRole('menuitem', { name: 'Log out' })).toBeVisible()
})

test.each<{ case: string; items: ReactNode }>([
  { case: 'without a menu', items: undefined },
  { case: 'with a menu', items: <AppLayoutNavUserItem>Log out</AppLayoutNavUserItem> },
])('the logged-in user takes a class, a ref and attributes $case', ({ items }) => {
  stubWindowWidth(1280)
  const ref = createRef<HTMLElement>()
  render(
    <AppWithUser
      user={
        <AppLayoutNavUser ref={ref} name="Camille Martin" className="mt-4" data-testid="user">
          {items}
        </AppLayoutNavUser>
      }
    />,
  )

  const user = screen.getByTestId('user')
  expect(user).toHaveClass('mt-4', 'h-12')
  expect(user).toHaveTextContent('Camille Martin')
  expect(ref.current).toBe(user)
})

// jsdom has no layout: what shows collapsed, and what is read, is checked in a browser
// (packages/e2e/tests/design-system.spec.ts).
test('collapsed, the name and the detail of a user without a menu are hidden but still read', async () => {
  stubWindowWidth(1280)
  render(
    <AppWithUser
      user={<AppLayoutNavUser name="Camille Martin" detail="Operations lead" data-testid="user" />}
    />,
  )
  await userEvent.keyboard('{Control>}b{/Control}')
  expect(navigationColumn()).toHaveAttribute('data-collapsible', 'icon')

  const text = screen.getByText('Camille Martin').parentElement
  expect(text).toContainElement(screen.getByText('Operations lead'))
  expect(text).toHaveClass('group-data-[collapsible=icon]:sr-only')
  expect(screen.getByText('CM')).not.toHaveClass('group-data-[collapsible=icon]:sr-only')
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
