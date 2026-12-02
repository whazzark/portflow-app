import { type NotFoundRouteProps, Outlet, useMatches } from '@tanstack/react-router'
import type { PropsWithChildren } from 'react'

import {
  AppLayout,
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutHeader,
} from '@portflow/design-system/templates/app-layout'

import { DefaultNotFound } from './default-not-found'

/**
 * The layout every screen of the application shares, around the route shown or its state
 * (pending, error), or around the children given. The title is the `staticData.title` of the deepest route
 * that has one, so a route states its title and no screen draws the layout.
 */
export function AppShell({ children = <Outlet /> }: PropsWithChildren) {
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
        {children}
      </AppLayoutContent>
    </AppLayout>
  )
}

/**
 * The not-found state in the layout of the application. The router shows it in place of
 * the layout route, so it draws the layout again.
 */
export function AppShellNotFound(props: NotFoundRouteProps) {
  return (
    <AppShell>
      <DefaultNotFound {...props} />
    </AppShell>
  )
}
