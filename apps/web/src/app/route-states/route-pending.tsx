import {
  LoadingState,
  LoadingStateLabel,
  LoadingStatePlaceholder,
} from '@portflow/design-system/atoms/loading-state'
import {
  AppLayout,
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutHeader,
} from '@portflow/design-system/templates/app-layout'

import { PAGE_LABELS } from '@/shared/lib/constants'

/** What a route shows while its loader waits for the data of the page. */
export function RoutePending() {
  return (
    <AppLayout>
      <AppLayoutContent>
        <AppLayoutHeader>
          <AppLayoutBreadcrumb>
            <AppLayoutBreadcrumbPage>{PAGE_LABELS.loading}</AppLayoutBreadcrumbPage>
          </AppLayoutBreadcrumb>
        </AppLayoutHeader>
        <LoadingState>
          <LoadingStateLabel>{PAGE_LABELS.loading}</LoadingStateLabel>
          <LoadingStatePlaceholder />
        </LoadingState>
      </AppLayoutContent>
    </AppLayout>
  )
}
