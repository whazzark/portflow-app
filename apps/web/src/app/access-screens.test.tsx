import { createRoute } from '@tanstack/react-router'
import { screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { Route as AccessRoute } from '@/routes/-access'
import { Route as RootRoute } from '@/routes/__root'
import { Route as AppRoute } from '@/routes/_app'
import { renderApp } from '@/test/render-app'

const ACCESS_SCREEN_PATH = '/access-screen-of-the-test'

type AccessScreenOptions = Readonly<{
  description?: string
  loader?: () => Promise<void>
}>

/**
 * Renders the whole app at a route that only this file knows, added to the group of the
 * access screens: the frame is tested apart from any real access screen.
 */
function renderAccessScreen({ description, loader }: AccessScreenOptions = {}) {
  const route = createRoute({
    getParentRoute: () => AccessRoute,
    path: ACCESS_SCREEN_PATH,
    staticData: { title: 'Title of the screen', description },
    loader,
    component: () => <p>Content of the screen</p>,
  })
  RootRoute.addChildren([AppRoute, AccessRoute.addChildren([route])])

  return renderApp(ACCESS_SCREEN_PATH)
}

/** The frame of the access screens, once: one `main`, one `h1`, one image, the mark. */
function expectAccessFrame(title: string) {
  const main = screen.getByRole('main')
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  expect(within(main).getByRole('heading', { level: 1, name: title })).toBeVisible()
  expect(screen.getAllByRole('img')).toHaveLength(1)
  expect(within(main).getByRole('img', { name: 'Portflow' })).toBeVisible()

  return main
}

describe('an access screen', () => {
  test('shows in one main, under the mark of Portflow and the title of its route', async () => {
    renderAccessScreen()

    const content = await screen.findByText('Content of the screen')
    const main = expectAccessFrame('Title of the screen')
    // No empty paragraph stands for the description the route does not have.
    expect(within(main).getAllByRole('paragraph')).toEqual([content])
  })

  test('shows the description of its route when it has one', async () => {
    renderAccessScreen({ description: 'Description of the screen' })

    await screen.findByText('Content of the screen')
    const main = expectAccessFrame('Title of the screen')
    expect(within(main).getByText('Description of the screen')).toBeVisible()
  })
})
