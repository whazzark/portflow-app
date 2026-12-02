import { type NotFoundRouteProps, useRouter } from '@tanstack/react-router'

/**
 * The not-found state every route shares, `defaultNotFoundComponent` of the router, for a
 * shell that frames it. It is read from the router: `shared` never imports `app`.
 */
export function DefaultNotFound(props: NotFoundRouteProps) {
  const { defaultNotFoundComponent: NotFound } = useRouter().options

  return NotFound === undefined ? null : <NotFound {...props} />
}
