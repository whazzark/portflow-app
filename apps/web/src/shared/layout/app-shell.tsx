import { Outlet, useMatches } from '@tanstack/react-router'

import {
  AppLayout,
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutHeader,
} from '@portflow/design-system/templates/app-layout'

/**
 * The layout every screen of the app shares, around the route shown or its state
 * (pending, error, not found). The title is the `staticData.title` of the deepest route
 * that has one, so a route states its title and no screen draws the layout.
 */
export function AppShell() {
  const matches = useMatches()
  const title = matches.findLast((match) => match.staticData.title !== undefined)?.staticData.title

  return (
    <AppLayout>
      <AppLayoutContent>
        <AppLayoutHeader>
          <AppLayoutBreadcrumb>
            <AppLayoutBreadcrumbPage>{title}</AppLayoutBreadcrumbPage>
          </AppLayoutBreadcrumb>
        </AppLayoutHeader>
        <Outlet />
      </AppLayoutContent>
    </AppLayout>
  )
}
