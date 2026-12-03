import type { components } from '@portflow/contracts'

import { apiClient, unwrap } from '@/shared/api/client'

type LoginRequest = components['schemas']['LoginRequest']

/**
 * Logs in (`POST /api/auth/login`): the browser keeps the session cookie of the response,
 * which has no body. It throws an `ApiError` when the login fails.
 *
 * Not a mutation of TanStack Query, whose cache would keep the password with the variables of
 * the request.
 */
export async function logIn(body: LoginRequest): Promise<void> {
  await unwrap(apiClient.POST('/api/auth/login', { body }))
}
