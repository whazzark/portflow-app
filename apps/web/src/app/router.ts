import type { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'

import { routeTree } from '@/routeTree.gen'

import { RouteError } from './route-states/route-error'
import { RouteNotFound } from './route-states/route-not-found'
import { RoutePending } from './route-states/route-pending'

/**
 * The router of the app. Its loaders reach TanStack Query through the context: each one
 * awaits the data of its page with `ensureQueryData`, and the page reads it with
 * `useSuspenseQuery` (`.claude/rules/frontend.md`, State).
 */
export function createAppRouter(queryClient: QueryClient) {
  return createRouter({
    routeTree,
    context: { queryClient },
    // Hovering or focusing a link runs the loader of its route ahead of the click.
    defaultPreload: 'intent',
    // The states every route shows: while its loader waits (after `defaultPendingMs`,
    // 1s), when the loader or the page fails, and for a path that matches no route.
    defaultPendingComponent: RoutePending,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: RouteNotFound,
    // The root route shows a path that matches no route, even below a screen that exists
    // (`/login/nowhere`), not the group of that screen.
    notFoundMode: 'root',
    // The router keeps no data of its own, so a preload always runs the loader; the
    // data is cached once, by TanStack Query, which `ensureQueryData` reads first.
    defaultPreloadStaleTime: 0,
    scrollRestoration: true,
  })
}

declare module '@tanstack/react-router' {
  // The title of a route, which its layout shows: the `h1` of its screen. An access screen
  // may have a description too, the line under its title.
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface StaticDataRouteOption {
    title?: string
    description?: string
  }

  // Module augmentation merges declarations, which only an interface does.
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
