import { Link } from '@tanstack/react-router'

import { buttonVariants } from '@portflow/design-system/atoms/button-variants'
import {
  AppLayout,
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutHeader,
} from '@portflow/design-system/templates/app-layout'

import { PAGE_LABELS } from '@/shared/lib/constants'

/** What the router shows for a path that matches no route. */
export function RouteNotFound() {
  return (
    <AppLayout>
      <AppLayoutContent>
        <AppLayoutHeader>
          <AppLayoutBreadcrumb>
            <AppLayoutBreadcrumbPage>{PAGE_LABELS.notFound}</AppLayoutBreadcrumbPage>
          </AppLayoutBreadcrumb>
        </AppLayoutHeader>
        <Link to="/" className={buttonVariants({ variant: 'outline' })}>
          {PAGE_LABELS.home}
        </Link>
      </AppLayoutContent>
    </AppLayout>
  )
}
