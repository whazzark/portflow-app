import { useSuspenseQuery } from '@tanstack/react-query'

import {
  AppLayout,
  AppLayoutBreadcrumb,
  AppLayoutBreadcrumbPage,
  AppLayoutContent,
  AppLayoutHeader,
} from '@portflow/design-system/templates/app-layout'

import { healthQuery } from './api/health-query'
import { HealthTable } from './components/health-table'
import { HEALTH_LABELS } from './constants'

/**
 * The health of the service: a technical screen of the walking skeleton (#11). Its
 * route waits for the data; loading and errors are the states of the route.
 */
export function HealthPage() {
  const { data: status } = useSuspenseQuery(healthQuery())

  return (
    <AppLayout>
      <AppLayoutContent>
        <AppLayoutHeader>
          <AppLayoutBreadcrumb>
            <AppLayoutBreadcrumbPage>{HEALTH_LABELS.title}</AppLayoutBreadcrumbPage>
          </AppLayoutBreadcrumb>
        </AppLayoutHeader>
        <HealthTable status={status} />
      </AppLayoutContent>
    </AppLayout>
  )
}
