import { createMemoryHistory } from '@tanstack/react-router'
import { render } from '@testing-library/react'

import { App } from '@/app/app'
import { createQueryClient } from '@/app/query-client'
import { createAppRouter } from '@/app/router'

/**
 * Loads the component of every route, which the router loads on the first visit of the route.
 * That import takes as long as the machine makes it, more than a second under the load of the
 * whole suite, and would be part of the time a `findBy` waits. Loaded with this file, it is
 * part of the imports of the test file, which no test waits for.
 */
async function loadRouteComponents() {
  const router = createAppRouter(createQueryClient())
  const routes = Object.values(router.routesById)
  await Promise.all(routes.map((route) => router.loadRouteChunk(route)))
}

await loadRouteComponents()

/**
 * Renders the whole app at `path`, through the real router, with fresh clients. The
 * network is mocked by MSW (`server.use`), never the API client. Queries do not retry,
 * and a route shows its pending state without delay while its loader waits. The query client
 * is returned for the tests of what the cache must not hold.
 */
export function renderApp(path: string) {
  // The client of the app, without its retry: a failed read shows its error at once.
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions({ queries: { retry: false } })
  const router = createAppRouter(queryClient)
  router.update({
    ...router.options,
    history: createMemoryHistory({ initialEntries: [path] }),
    // The pending state of a route shows at once, not after the delay the app waits.
    defaultPendingMs: 0,
    defaultPendingMinMs: 0,
  })

  return { ...render(<App queryClient={queryClient} router={router} />), queryClient }
}
