import { createRoute } from '@tanstack/react-router'
import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Route as AccessRoute } from '@/routes/-access'
import { Route as RootRoute } from '@/routes/__root'
import { Route as AppRoute } from '@/routes/_app'
import { renderApp } from '@/test/render-app'

const ACCESS_SCREEN_PATH = '/access-screen-of-the-test'

/**
 * Renders the whole app at a route that only this file knows, added to the group of the
 * access screens: the frame is tested apart from any real access screen.
 */
function renderAccessScreen() {
  const route = createRoute({
    getParentRoute: () => AccessRoute,
    path: ACCESS_SCREEN_PATH,
    staticData: { title: 'Title of the screen' },
    component: () => <p>Content of the screen</p>,
  })
  RootRoute.addChildren([AppRoute, AccessRoute.addChildren([route])])

  return renderApp(ACCESS_SCREEN_PATH)
}

test('an access screen shows in one main, under the mark of Portflow and its title', async () => {
  renderAccessScreen()

  const main = await screen.findByRole('main')
  expect(await within(main).findByText('Content of the screen')).toBeVisible()
  expect(screen.getAllByRole('main')).toHaveLength(1)
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  expect(within(main).getByRole('heading', { level: 1 })).toHaveAccessibleName(
    'Title of the screen',
  )
  expect(screen.getAllByRole('img')).toHaveLength(1)
  expect(within(main).getByRole('img')).toHaveAccessibleName('Portflow')
})
