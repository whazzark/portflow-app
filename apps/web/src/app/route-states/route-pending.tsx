import {
  LoadingState,
  LoadingStateLabel,
  LoadingStatePlaceholder,
} from '@portflow/design-system/atoms/loading-state'
import { PageLayout } from '@portflow/design-system/templates/page-layout'

import { PAGE_LABELS } from '@/shared/lib/constants'

/** What a route shows while its loader waits for the data of the page. */
export function RoutePending() {
  return (
    <PageLayout>
      <LoadingState>
        <LoadingStateLabel>{PAGE_LABELS.loading}</LoadingStateLabel>
        <LoadingStatePlaceholder />
      </LoadingState>
    </PageLayout>
  )
}
