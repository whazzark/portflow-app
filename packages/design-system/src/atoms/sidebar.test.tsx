import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HouseIcon } from 'lucide-react'
import { afterEach, expect, test, vi } from 'vitest'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@portflow/design-system/atoms/sidebar'
import { stubWindowWidth } from '@portflow/design-system/test/match-media'

afterEach(() => {
  vi.unstubAllGlobals()
  document.cookie = 'sidebar_state=; max-age=0; path=/'
})

function Navigation() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" mobileTitle="Sections">
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive tooltip="Vessels">
                  <a href="#vessels" aria-current="page">
                    <HouseIcon aria-hidden />
                    <span>Vessels</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        Content
      </SidebarInset>
    </SidebarProvider>
  )
}

function sidebar(): HTMLElement | null {
  return document.querySelector('[data-slot=sidebar]')
}

test('on a computer the trigger collapses the sidebar to its icons and opens it again', async () => {
  stubWindowWidth(1280)
  render(<Navigation />)
  const trigger = screen.getByRole('button', { name: 'Toggle sidebar' })
  expect(sidebar()).toHaveAttribute('data-state', 'expanded')
  expect(trigger).toHaveAttribute('aria-expanded', 'true')

  await userEvent.click(trigger)
  expect(sidebar()).toHaveAttribute('data-state', 'collapsed')
  expect(sidebar()).toHaveAttribute('data-collapsible', 'icon')
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(document.cookie).toContain('sidebar_state=false')

  await userEvent.click(trigger)
  expect(sidebar()).toHaveAttribute('data-state', 'expanded')
})

test.each(['{Control>}b{/Control}', '{Meta>}b{/Meta}'])('%s toggles the sidebar', async (keys) => {
  stubWindowWidth(1280)
  render(<Navigation />)

  await userEvent.keyboard(keys)
  expect(sidebar()).toHaveAttribute('data-state', 'collapsed')
  await userEvent.keyboard(keys)
  expect(sidebar()).toHaveAttribute('data-state', 'expanded')
})

test('collapsed, a link of the sidebar shows its name in a tooltip on keyboard focus', async () => {
  stubWindowWidth(1280)
  render(<Navigation />)
  await userEvent.keyboard('{Control>}b{/Control}')

  await userEvent.tab()

  expect(screen.getByRole('link', { name: 'Vessels' })).toHaveFocus()
  expect(await screen.findByRole('tooltip')).toHaveTextContent('Vessels')
})

test('expanded, a link of the sidebar shows no tooltip', async () => {
  stubWindowWidth(1280)
  render(<Navigation />)

  await userEvent.tab()

  expect(screen.getByRole('link', { name: 'Vessels' })).toHaveFocus()
  expect(screen.queryByRole('tooltip')).toBeNull()
})

test('on a phone the sidebar is a sheet, named, that the trigger opens and Escape closes', async () => {
  stubWindowWidth(390)
  render(<Navigation />)
  expect(screen.queryByRole('link', { name: 'Vessels' })).toBeNull()
  const trigger = screen.getByRole('button', { name: 'Toggle sidebar' })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')

  await userEvent.click(trigger)
  const sheet = screen.getByRole('dialog', { name: 'Sections' })
  expect(sheet).toContainElement(screen.getByRole('link', { name: 'Vessels' }))

  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(trigger).toHaveFocus()
})

test('a link of the sidebar and its trigger draw the focus ring at the width of the token', () => {
  stubWindowWidth(1280)
  render(<Navigation />)

  for (const control of [
    screen.getByRole('link', { name: 'Vessels' }),
    screen.getByRole('button', { name: 'Toggle sidebar' }),
  ]) {
    expect(control).toHaveClass('focus-visible:ring-focus', 'focus-visible:ring-ring')
    expect(control.className).not.toMatch(/ring-2/)
  }
})

test('a link of the sidebar and its trigger take the height of a control', () => {
  stubWindowWidth(1280)
  render(<Navigation />)

  expect(screen.getByRole('link', { name: 'Vessels' })).toHaveClass('h-control')
  expect(screen.getByRole('button', { name: 'Toggle sidebar' })).toHaveClass('size-control')
})

test('the current link of the sidebar is marked by a primary bar, Highlight in forced colours', () => {
  stubWindowWidth(1280)
  render(<Navigation />)

  expect(screen.getByRole('link', { name: 'Vessels' })).toHaveClass(
    'data-[active=true]:before:bg-primary',
    'forced-colors:data-[active=true]:before:bg-[Highlight]',
  )
})
