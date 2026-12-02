import { Outlet, useMatches } from '@tanstack/react-router'

import {
  AccessLayout,
  AccessLayoutColumn,
  AccessLayoutHeader,
  AccessLayoutProduct,
  AccessLayoutTitle,
} from '@portflow/design-system/templates/access-layout'

/**
 * The layout every access screen shares, the screens a user sees before they reach the
 * application, around the route shown or its state (pending, error, not found). The title
 * is the `staticData.title` of the deepest route that has one, as in `AppShell`.
 */
export function AccessShell() {
  const matches = useMatches()
  const title = matches.findLast((match) => match.staticData.title !== undefined)?.staticData.title

  return (
    <AccessLayout>
      <AccessLayoutColumn>
        <AccessLayoutHeader>
          <AccessLayoutProduct />
          <AccessLayoutTitle>{title}</AccessLayoutTitle>
        </AccessLayoutHeader>
        <Outlet />
      </AccessLayoutColumn>
    </AccessLayout>
  )
}
