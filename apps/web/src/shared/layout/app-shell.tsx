import { type NotFoundRouteProps, Outlet, useMatches } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import {
  AppLayout,
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutHeader,
} from '@portflow/design-system/templates/app-layout'

import { PAGE_LABELS } from '@/shared/lib/constants'

import { DefaultNotFound } from './default-not-found'

type AppFrameProps = Readonly<{
  title: string | undefined
  children: ReactNode
}>

function AppFrame({ title, children }: AppFrameProps) {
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
 * The layout every screen of the application shares, around the route shown or its pending
 * or error state. The title is the `staticData.title` of the deepest route that has one, so
 * a route states its title and no screen draws the layout.
 */
export function AppShell() {
  const matches = useMatches()
  const title = matches.findLast((match) => match.staticData.title !== undefined)?.staticData.title

  return (
    <AppFrame title={title}>
      <Outlet />
    </AppFrame>
  )
}

/**
 * The not-found state of the application, in the same layout: the router shows it outside
 * the layout route, and for a path that matches no route.
 */
export function AppShellNotFound(props: NotFoundRouteProps) {
  return (
    <AppFrame title={PAGE_LABELS.notFound}>
      <DefaultNotFound {...props} />
    </AppFrame>
  )
}
