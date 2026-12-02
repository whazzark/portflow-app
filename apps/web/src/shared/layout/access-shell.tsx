import { type NotFoundRouteProps, Outlet, useMatches } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import {
  AccessLayout,
  AccessLayoutColumn,
  AccessLayoutDescription,
  AccessLayoutHeader,
  AccessLayoutProduct,
  AccessLayoutTitle,
} from '@portflow/design-system/templates/access-layout'

import { PAGE_LABELS } from '@/shared/lib/constants'

import { DefaultNotFound } from './default-not-found'

type AccessFrameProps = Readonly<{
  title: string | undefined
  description?: string | undefined
  children: ReactNode
}>

function AccessFrame({ title, description, children }: AccessFrameProps) {
  return (
    <AccessLayout>
      <AccessLayoutColumn>
        <AccessLayoutHeader>
          <AccessLayoutProduct />
          <AccessLayoutTitle>{title}</AccessLayoutTitle>
          {description !== undefined && (
            <AccessLayoutDescription>{description}</AccessLayoutDescription>
          )}
        </AccessLayoutHeader>
        {children}
      </AccessLayoutColumn>
    </AccessLayout>
  )
}

/**
 * The layout every access screen shares (the screens a user sees before they reach the
 * application), around the route shown or its pending or error state. The title and the
 * optional description are the `staticData` of the deepest route that has a title, so a
 * route states them and no screen draws the layout.
 */
export function AccessShell() {
  const matches = useMatches()
  const staticData = matches.findLast((match) => match.staticData.title !== undefined)?.staticData

  return (
    <AccessFrame title={staticData?.title} description={staticData?.description}>
      <Outlet />
    </AccessFrame>
  )
}

/**
 * The not-found state of an access screen, in the same layout: the router shows it in place
 * of the layout route, `AccessShell` included.
 */
export function AccessShellNotFound(props: NotFoundRouteProps) {
  return (
    <AccessFrame title={PAGE_LABELS.notFound}>
      <DefaultNotFound {...props} />
    </AccessFrame>
  )
}
