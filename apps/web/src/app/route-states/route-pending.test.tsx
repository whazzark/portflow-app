import { screen } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'

import { PAGE_LABELS } from '@/shared/lib/constants'
import { renderApp } from '@/test/render-app'
import { server } from '@/test/server'

describe('a route that waits for its data', () => {
  test('says that it is loading, in one main and under one title', async () => {
    server.use(
      http.get('/api/health', async () => {
        await delay('infinite')
        return HttpResponse.json({ status: 'up', database: 'up' })
      }),
    )

    renderApp('/')

    expect(await screen.findByRole('status')).toHaveTextContent(PAGE_LABELS.loading)
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })
})
