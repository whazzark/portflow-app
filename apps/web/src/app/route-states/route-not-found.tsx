import { Link } from '@tanstack/react-router'

import { buttonVariants } from '@portflow/design-system/atoms/button-variants'
import { PageLayout, PageLayoutTitle } from '@portflow/design-system/templates/page-layout'

import { PAGE_LABELS } from '@/shared/lib/constants'

/** What the router shows for a path that matches no route. */
export function RouteNotFound() {
  return (
    <PageLayout>
      <PageLayoutTitle>{PAGE_LABELS.notFound}</PageLayoutTitle>
      <Link to="/" className={buttonVariants({ variant: 'outline' })}>
        {PAGE_LABELS.home}
      </Link>
    </PageLayout>
  )
}
