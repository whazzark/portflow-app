import { randomUUID } from 'node:crypto'

import { type APIRequestContext, type APIResponse, expect, type Page } from '@playwright/test'

export const LOGIN_PATH = '/api/auth/login'
export const CURRENT_USER_PATH = '/api/auth/me'

/** What a browser adds by itself to the requests of a page of Portflow. */
export const SAME_ORIGIN_HEADERS = { 'Sec-Fetch-Site': 'same-origin' }

/** The headers that differ for every request, whatever it is (.claude/rules/backend.md). */
const PER_REQUEST_HEADERS: ReadonlyArray<string> = ['date', 'x-request-id']

export type Headers = Readonly<Record<string, string>>

export type Credentials = Readonly<{ email: string; password: string }>

/** A response as a page of the browser received it. */
export type BrowserResponse = Readonly<{ status: number; headers: Headers; body: string }>

export type ComparableResponse = Readonly<{ status: number; headers: Headers; body: string }>

export function unknownEmail(): string {
  return `nobody-${randomUUID()}@example.com`
}

export function logIn(
  request: APIRequestContext,
  data: Readonly<Record<string, string>>,
  headers: Headers = SAME_ORIGIN_HEADERS,
): Promise<APIResponse> {
  return request.post(LOGIN_PATH, { data, headers })
}

/** Logs in from the page. A password the response would repeat is hidden from the failures. */
export async function logInFromPage(
  page: Page,
  credentials: Credentials,
): Promise<BrowserResponse> {
  const loginResponse = page.waitForResponse(
    (response) => response.url().endsWith(LOGIN_PATH) && response.request().method() === 'POST',
  )
  const body = await page.evaluate(
    async ({ path, data }) => {
      const fetched = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      return fetched.text()
    },
    { path: LOGIN_PATH, data: credentials },
  )
  const response = await loginResponse

  return {
    status: response.status(),
    headers: await response.allHeaders(),
    body: body.replaceAll(credentials.password, '[the password]'),
  }
}

export async function expectProblem(
  response: APIResponse,
  status: number,
  code: string,
): Promise<void> {
  expect(response.status()).toBe(status)
  expect(response.headers()['content-type']).toContain('application/problem+json')
  expect(await response.json()).toMatchObject({ status, code })
}

/** No cookie is set, and the same client still has no session. */
export async function expectNoSession(
  request: APIRequestContext,
  response: APIResponse,
): Promise<void> {
  expect(response.headers()).not.toHaveProperty('set-cookie')
  await expectProblem(await request.get(CURRENT_USER_PATH), 401, 'UNAUTHENTICATED')
}

/** The whole response, without the headers that differ for every request. */
export async function toComparable(response: APIResponse): Promise<ComparableResponse> {
  const headers = Object.fromEntries(
    Object.entries(response.headers()).filter(([name]) => !PER_REQUEST_HEADERS.includes(name)),
  )

  return { status: response.status(), headers, body: await response.text() }
}
