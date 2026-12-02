import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext } from '@tanstack/react-router'

import { AppShellNotFound } from '@/shared/layout/app-shell'

type RouterContext = {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  // A path that matches no route shows in the frame of the application, and so does a
  // screen of the application that finds nothing to show.
  notFoundComponent: AppShellNotFound,
})
