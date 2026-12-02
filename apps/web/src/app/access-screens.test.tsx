import { createRoute, notFound } from '@tanstack/react-router'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { Route as AccessRoute } from '@/routes/-access'
import { Route as RootRoute } from '@/routes/__root'
import { PAGE_LABELS } from '@/shared/lib/constants'
import { addTestRoute } from '@/test/add-test-route'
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
  addTestRoute(AccessRoute, route)
  // The group is not in the generated route tree yet (`routes/-access.tsx`).
  addTestRoute(RootRoute, AccessRoute)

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

  test('says that it is loading, in the frame, while its loader waits', async () => {
    renderAccessScreen({
      description: 'Description of the screen',
      loader: () => new Promise(() => {}),
    })

    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent(PAGE_LABELS.loading)
    expect(expectAccessFrame('Title of the screen')).toContainElement(status)
  })

  test('says that something went wrong, in the frame, and tries again', async () => {
    const loader = vi.fn<() => Promise<void>>()
    loader.mockRejectedValueOnce(new Error('The loader failed')).mockResolvedValue()
    renderAccessScreen({ loader })

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(PAGE_LABELS.unexpectedError)
    expect(expectAccessFrame('Title of the screen')).toContainElement(alert)
    await userEvent.click(screen.getByRole('button', { name: PAGE_LABELS.retry }))
    expect(await screen.findByText('Content of the screen')).toBeVisible()
  })

  test('says that what it shows does not exist, in the frame, and leads home', async () => {
    renderAccessScreen({
      description: 'Description of the screen',
      loader: async () => {
        throw notFound()
      },
    })

    const link = await screen.findByRole('link', { name: PAGE_LABELS.home })
    const main = expectAccessFrame(PAGE_LABELS.notFound)
    expect(main).toContainElement(link)
    expect(within(main).queryByText('Description of the screen')).toBeNull()
  })
})
