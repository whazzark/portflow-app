import { CatchNotFound, Outlet } from '@tanstack/react-router'
import type { PropsWithChildren } from 'react'

import {
  AccessLayout,
  AccessLayoutColumn,
  AccessLayoutDescription,
  AccessLayoutHeader,
  AccessLayoutProduct,
  AccessLayoutTitle,
} from '@portflow/design-system/templates/access-layout'

import { DefaultNotFound } from './default-not-found'
import { useTitledStaticData } from './use-titled-static-data'

/**
 * The layout every access screen shares (the screens a user sees before they reach the
 * application), around the route shown or its state (pending, error, not found). The title
 * and the optional description are the `staticData` of the deepest route that has a title,
 * so a route states them and no screen draws the layout.
 */
export function AccessShell({ children = <AccessOutlet /> }: PropsWithChildren) {
  const staticData = useTitledStaticData()

  return (
    <AccessLayout>
      <AccessLayoutColumn>
        <AccessLayoutHeader>
          <AccessLayoutProduct />
          <AccessLayoutTitle>{staticData?.title}</AccessLayoutTitle>
          {staticData?.description !== undefined && (
            <AccessLayoutDescription>{staticData.description}</AccessLayoutDescription>
          )}
        </AccessLayoutHeader>
        {children}
      </AccessLayoutColumn>
    </AccessLayout>
  )
}

function renderNotFound() {
  return <DefaultNotFound />
}

/**
 * The route shown, or the not-found state when its component finds nothing to show: the
 * boundary of the layout route refuses that error, which the router marks as the one of the
 * screen.
 */
function AccessOutlet() {
  return (
    <CatchNotFound fallback={renderNotFound}>
      <Outlet />
    </CatchNotFound>
  )
}

/**
 * `AccessShell` around the not-found state of a loader, which the router shows in place of
 * the component of the layout route.
 */
export function AccessShellNotFound() {
  return (
    <AccessShell>
      <DefaultNotFound />
    </AccessShell>
  )
}
