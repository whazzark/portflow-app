import { createRoute } from '@tanstack/react-router'

import { AccessShell, AccessShellNotFound } from '@/shared/layout/access-shell'

import { Route as RootRoute } from './__root'

/**
 * The group of the access screens, in the frame they share. The `-` keeps it out of the
 * generated route tree, which refuses a layout route with no screen: it has the path `/`,
 * as the home page has. The first access screen renames this file to `_access.tsx`, with
 * `createFileRoute('/_access')`, and goes in `_access/`.
 */
export const Route = createRoute({
  getParentRoute: () => RootRoute,
  id: '_access',
  component: AccessShell,
  notFoundComponent: AccessShellNotFound,
})
