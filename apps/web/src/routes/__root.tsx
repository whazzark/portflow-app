import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext } from '@tanstack/react-router'

import { AppShellNotFound } from '@/shared/layout/app-shell'
import { PAGE_LABELS } from '@/shared/lib/constants'

type RouterContext = {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  // The title of the screens with no route of their own: a path that matches no route.
  staticData: { title: PAGE_LABELS.notFound },
  // A path that matches no route shows in the frame of the application. A screen that finds
  // nothing to show stays in the frame of its group (`_app.tsx`, `_access.tsx`).
  notFoundComponent: AppShellNotFound,
})
