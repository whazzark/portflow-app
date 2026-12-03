import { Outlet, useMatch } from '@tanstack/react-router'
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

type AppShellProps = PropsWithChildren<{ title?: string }>

/**
 * The layout every screen of the application shares, around the route shown or its state
 * (pending, error, not found). The title is the `staticData.title` of the deepest route
 * that has one, so a route states its title and no screen draws the layout. `title`
 * replaces it.
 */
export function AppShell({ title, children = <Outlet /> }: AppShellProps) {
  const staticData = useTitledStaticData()

  return (
    <AppLayout>
      <AppLayoutContent>
        <AppLayoutHeader>
          <AppLayoutBreadcrumb>
            <AppLayoutBreadcrumbPage>{title ?? staticData?.title}</AppLayoutBreadcrumbPage>
          </AppLayoutBreadcrumb>
        </AppLayoutHeader>
        {children}
      </AppLayoutContent>
    </AppLayout>
  )
}

/**
 * `AppShell` around the not-found state, which the router shows in place of the layout
 * route. The title is the one of the route that shows the state, when it has one: the root
 * route, for a path that matches no route, even below a screen (`/login/nowhere`). A screen
 * that finds nothing keeps its own.
 */
export function AppShellNotFound() {
  const { staticData } = useMatch({ strict: false })

  return (
    <AppShell title={staticData.title}>
      <DefaultNotFound />
    </AppShell>
  )
}
