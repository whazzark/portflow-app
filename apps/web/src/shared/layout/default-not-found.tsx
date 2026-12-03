import { useMatch, useRouter } from '@tanstack/react-router'

/**
 * The not-found state every route shares, `defaultNotFoundComponent` of the router, for a
 * shell that frames it. It is read from the router: `shared` never imports `app`.
 */
export function DefaultNotFound() {
  const { defaultNotFoundComponent: NotFound } = useRouter().options
  const { routeId } = useMatch({ strict: false })

  return NotFound === undefined ? null : <NotFound isNotFound routeId={routeId} />
}
