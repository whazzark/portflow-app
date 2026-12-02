import { createFileRoute } from '@tanstack/react-router'

import { healthQuery } from '@/features/health/api/health-query'
import { HEALTH_LABELS } from '@/features/health/constants'
import { HealthPage } from '@/features/health/health-page'

export const Route = createFileRoute('/_app/')({
  // The page has nothing to show without the health: the route waits for it.
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(healthQuery())
  },
  staticData: { title: HEALTH_LABELS.title },
  component: HealthPage,
})
