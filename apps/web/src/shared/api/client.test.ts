import { describe, expect, test } from 'vitest'

import { unwrap } from './client'
import { REFUSED_LABEL } from './constants'
import { ApiError } from './errors/api-error'

function response<Data>(data: Data | undefined, error: unknown, status: number) {
  return Promise.resolve({ data, error, response: new Response(null, { status }) })
}

describe('unwrap', () => {
  test('returns the data of a successful response', async () => {
    await expect(unwrap(response({ status: 'up' }, undefined, 200))).resolves.toEqual({
      status: 'up',
    })
  })

  test('accepts a successful response without a body', async () => {
    await expect(unwrap(response(undefined, undefined, 204))).resolves.toBeUndefined()
  })

  test('throws the code of the problem the API returned', async () => {
    const problem = { code: 'DATABASE_UNAVAILABLE', status: 503 }

    await expect(unwrap(response(undefined, problem, 503))).rejects.toMatchObject({
      code: 'DATABASE_UNAVAILABLE',
    })
  })

  test('says that the server refused the request when it returns an unknown code', async () => {
    const problem = { code: 'A_CODE_OF_A_NEWER_API', status: 409 }

    const error = await unwrap(response(undefined, problem, 409)).catch((thrown: unknown) => thrown)

    expect(error).toMatchObject({ code: null, label: REFUSED_LABEL })
  })

  test('throws an error without code when the response is not a problem', async () => {
    await expect(unwrap(response(undefined, 'Bad Gateway', 502))).rejects.toMatchObject({
      code: null,
    })
  })

  test('throws an error without code when the request fails', async () => {
    const error = await unwrap(Promise.reject(new TypeError('fetch failed'))).catch(
      (thrown: unknown) => thrown,
    )

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ code: null })
  })

  test('lets a cancelled request keep its own error', async () => {
    const aborted = new DOMException('aborted', 'AbortError')

    await expect(unwrap(Promise.reject(aborted))).rejects.toBe(aborted)
  })

  test('lets a cancelled request keep its error when it comes from another realm', async () => {
    // The `fetch` of Node rejects with its own `DOMException`, not the one of jsdom.
    const aborted = Object.assign(new Error('aborted'), { name: 'AbortError' })

    await expect(unwrap(Promise.reject(aborted))).rejects.toBe(aborted)
  })
})
