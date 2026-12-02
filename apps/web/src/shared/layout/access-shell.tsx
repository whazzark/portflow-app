import { Outlet, useMatches } from '@tanstack/react-router'

import {
  AccessLayout,
  AccessLayoutColumn,
  AccessLayoutDescription,
  AccessLayoutHeader,
  AccessLayoutProduct,
  AccessLayoutTitle,
} from '@portflow/design-system/templates/access-layout'

/**
 * The layout every access screen shares, the screens a user sees before they reach the
 * application, around the route shown or its state (pending, error, not found). The title
 * and the optional description are the `staticData` of the deepest route that has a title,
 * so a route states them and no screen draws the layout.
 */
export function AccessShell() {
  const matches = useMatches()
  const titled = matches.findLast((match) => match.staticData.title !== undefined)
  const description = titled?.staticData.description

  return (
    <AccessLayout>
      <AccessLayoutColumn>
        <AccessLayoutHeader>
          <AccessLayoutProduct />
          <AccessLayoutTitle>{titled?.staticData.title}</AccessLayoutTitle>
          {description !== undefined && (
            <AccessLayoutDescription>{description}</AccessLayoutDescription>
          )}
        </AccessLayoutHeader>
        <Outlet />
      </AccessLayoutColumn>
    </AccessLayout>
  )
}
