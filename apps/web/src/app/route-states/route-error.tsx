import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { type ErrorComponentProps, useRouter } from '@tanstack/react-router'

import { Button } from '@portflow/design-system/atoms/button'
import {
  ErrorState,
  ErrorStateActions,
  ErrorStateMessage,
} from '@portflow/design-system/atoms/error-state'
import {
  AppLayout,
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutHeader,
} from '@portflow/design-system/templates/app-layout'

import { ApiError } from '@/shared/api/errors/api-error'
import { PAGE_LABELS } from '@/shared/lib/constants'

/**
 * What a route shows when its loader, or a suspended query of the page, failed: the
 * label of the error of the API, or a general one for any other error (a bug, not the
 * network). Trying again clears the failed queries and runs the loaders again.
 */
export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter()
  const queryErrorResetBoundary = useQueryErrorResetBoundary()

  function retry() {
    queryErrorResetBoundary.reset()
    void router.invalidate()
  }

  const message = error instanceof ApiError ? error.label : PAGE_LABELS.unexpectedError

  return (
    <AppLayout>
      <AppLayoutContent>
        <AppLayoutHeader>
          <AppLayoutBreadcrumb>
            <AppLayoutBreadcrumbPage>{message}</AppLayoutBreadcrumbPage>
          </AppLayoutBreadcrumb>
        </AppLayoutHeader>
        <ErrorState>
          <ErrorStateMessage>{message}</ErrorStateMessage>
          <ErrorStateActions>
            <Button variant="outline" onClick={retry}>
              {PAGE_LABELS.retry}
            </Button>
          </ErrorStateActions>
        </ErrorState>
      </AppLayoutContent>
    </AppLayout>
  )
}
