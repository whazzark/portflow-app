import { Outlet } from '@tanstack/react-router'
import type { PropsWithChildren } from 'react'

import {
  AppLayout,
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutHeader,
} from '@portflow/design-system/templates/app-layout'

import { DefaultNotFound } from './default-not-found'
import { useTitledStaticData } from './use-titled-static-data'

/**
 * The layout every screen of the application shares, around the route shown or its state
 * (pending, error, not found). The title is the `staticData.title` of the deepest route
 * that has one, so a route states its title and no screen draws the layout.
 */
export function AppShell({ children = <Outlet /> }: PropsWithChildren) {
  const staticData = useTitledStaticData()

  return (
    <AppLayout>
      <AppLayoutContent>
        <AppLayoutHeader>
          <AppLayoutBreadcrumb>
            <AppLayoutBreadcrumbPage>{staticData?.title}</AppLayoutBreadcrumbPage>
          </AppLayoutBreadcrumb>
        </AppLayoutHeader>
        {children}
      </AppLayoutContent>
    </AppLayout>
  )
}

/**
 * `AppShell` around the not-found state, which the router shows in place of the layout
 * route, or in the root route for a path that matches no route.
 */
export function AppShellNotFound() {
  return (
    <AppShell>
      <DefaultNotFound />
    </AppShell>
  )
}
