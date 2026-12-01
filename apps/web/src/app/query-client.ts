import { QueryClient } from '@tanstack/react-query'

import { isTransient } from '@/shared/api/errors/is-transient'

/**
 * The cache of the server data of the app (ADR 0017). A failed read is tried once more,
 * and only when the failure can pass, so that the route shows its error within about a
 * second rather than after three retries.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: (failureCount, error) => failureCount < 1 && isTransient(error) },
    },
  })
}
