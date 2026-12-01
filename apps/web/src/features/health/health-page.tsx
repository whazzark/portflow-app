import { useSuspenseQuery } from '@tanstack/react-query'

import { healthQuery } from './api/health-query'
import { HealthTable } from './components/health-table'

/**
 * The health of the service: a technical screen of the walking skeleton (#11). Its
 * route waits for the data; loading and errors are the states of the route.
 */
export function HealthPage() {
  const { data: status } = useSuspenseQuery(healthQuery())

  return <HealthTable status={status} />
}
