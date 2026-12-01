import { Link } from '@tanstack/react-router'

import { buttonVariants } from '@portflow/design-system/atoms/button-variants'

import { PAGE_LABELS } from '@/shared/lib/constants'

/** What the router shows for a path that matches no route. */
export function RouteNotFound() {
  return (
    <Link to="/" className={buttonVariants({ variant: 'outline' })}>
      {PAGE_LABELS.home}
    </Link>
  )
}
