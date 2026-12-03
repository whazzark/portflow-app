import { createRoute, notFound } from '@tanstack/react-router'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'

import { Route as AppRoute } from '@/routes/_app'
import { PAGE_LABELS } from '@/shared/lib/constants'
import { addTestRoute } from '@/test/add-test-route'
import { renderApp } from '@/test/render-app'
import { server } from '@/test/server'

describe('a path that matches no route', () => {
  test('says that the page does not exist and leads back home', async () => {
    server.use(http.get('/api/health', () => HttpResponse.json({ status: 'up', database: 'up' })))

    renderApp('/nowhere')

    expect(await screen.findByRole('heading', { name: PAGE_LABELS.notFound })).toBeVisible()
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    await userEvent.click(screen.getByRole('link', { name: PAGE_LABELS.home }))
    expect(await screen.findByRole('table')).toBeVisible()
  })

  test('says so in the frame of the application, below an access screen too', async () => {
    renderApp('/login/nowhere')

    expect(await screen.findByRole('link', { name: PAGE_LABELS.home })).toBeVisible()
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: PAGE_LABELS.notFound })).toBeVisible()
    // The mark of Portflow is the one image of the access frame.
    expect(screen.queryByRole('img', { name: 'Portflow' })).not.toBeInTheDocument()
  })
})

describe('a screen of the application that finds nothing to show', () => {
  test('leads back home, in one main and under the title of its route', async () => {
    const route = createRoute({
      getParentRoute: () => AppRoute,
      path: '/nothing-to-show',
      staticData: { title: 'Title of the screen' },
      loader: async () => {
        throw notFound()
      },
    })
    addTestRoute(AppRoute, route)

    renderApp('/nothing-to-show')

    expect(await screen.findByRole('link', { name: PAGE_LABELS.home })).toBeVisible()
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Title of the screen' })).toBeVisible()
  })
})
