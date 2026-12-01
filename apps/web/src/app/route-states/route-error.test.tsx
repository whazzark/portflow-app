import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'

import { PAGE_LABELS } from '@/shared/lib/constants'
import { renderApp } from '@/test/render-app'
import { server } from '@/test/server'

describe('a route that failed', () => {
  test('says that something went wrong, in one main and under one title, and tries again', async () => {
    server.use(
      http.get('/api/health', () => new HttpResponse(null, { status: 200 }), { once: true }),
      http.get('/api/health', () => HttpResponse.json({ status: 'up', database: 'up' })),
    )

    renderApp('/')

    expect(await screen.findByRole('alert')).toHaveTextContent(PAGE_LABELS.unexpectedError)
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: PAGE_LABELS.retry }))
    expect(await screen.findByRole('table')).toBeVisible()
  })
})
