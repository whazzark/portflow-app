import { randomUUID } from 'node:crypto'

import { type APIRequestContext, type APIResponse, expect, test } from '@playwright/test'

import { STORYBOOK_URL } from '../constants.ts'

// Open a session with an email and a password (#230, spec #202). This ticket has no screen
// and no user exists yet (#204): these tests cover what anyone without an account observes
// of the API, through the origin of the web app.

const LOGIN_PATH = '/api/auth/login'
const CURRENT_USER_PATH = '/api/auth/me'
const PASSWORD = 'correct-horse'

/** What a browser adds by itself to the requests of a page of Portflow. */
const SAME_ORIGIN_HEADERS = { 'Sec-Fetch-Site': 'same-origin' }

const MAX_EMAIL_LENGTH = 254
const MAX_PASSWORD_BYTES = 1024

/**
 * Far over any valid login, yet small enough to be fully sent before the API refuses it: with
 * a larger body, the connection can close while it is being sent, and the status is lost.
 */
const OVERSIZED_PASSWORD_LENGTH = 64 * 1024

/** The headers that differ for every request, whatever it is (.claude/rules/backend.md). */
const PER_REQUEST_HEADERS: ReadonlyArray<string> = ['date', 'x-request-id']

type Headers = Readonly<Record<string, string>>

type FieldError = Readonly<{ pointer: string; code: string }>

type MalformedLogin = Readonly<{
  title: string
  body: Readonly<Record<string, string>>
  error: FieldError
}>

type ComparableResponse = Readonly<{ status: number; headers: Headers; body: string }>

const MALFORMED_LOGINS: ReadonlyArray<MalformedLogin> = [
  {
    title: 'no email',
    body: { password: PASSWORD },
    error: { pointer: '/email', code: 'REQUIRED' },
  },
  {
    title: 'an empty email',
    body: { email: '', password: PASSWORD },
    error: { pointer: '/email', code: 'REQUIRED' },
  },
  {
    title: 'no password',
    body: { email: 'ada@example.com' },
    error: { pointer: '/password', code: 'REQUIRED' },
  },
  {
    title: 'an empty password',
    body: { email: 'ada@example.com', password: '' },
    error: { pointer: '/password', code: 'REQUIRED' },
  },
  {
    title: 'an email that is not an email address',
    body: { email: 'ada.example.com', password: PASSWORD },
    error: { pointer: '/email', code: 'INVALID_FORMAT' },
  },
  {
    title: 'a space inside the email',
    body: { email: 'ada @example.com', password: PASSWORD },
    error: { pointer: '/email', code: 'INVALID_FORMAT' },
  },
]

function unknownEmail(): string {
  return `nobody-${randomUUID()}@example.com`
}

/** A well-formed email address, one character over the limit. */
function overLongEmail(): string {
  const start = `nobody-${randomUUID()}@`
  const end = '.example.com'
  const labels = `${'a'.repeat(60)}.`.repeat(3)
  const padding = MAX_EMAIL_LENGTH + 1 - start.length - labels.length - end.length

  return `${start}${labels}${'b'.repeat(padding)}${end}`
}

function logIn(
  request: APIRequestContext,
  data: Readonly<Record<string, string>>,
  headers: Headers = SAME_ORIGIN_HEADERS,
): Promise<APIResponse> {
  return request.post(LOGIN_PATH, { data, headers })
}

async function expectProblem(response: APIResponse, status: number, code: string): Promise<void> {
  expect(response.status()).toBe(status)
  expect(response.headers()['content-type']).toContain('application/problem+json')
  expect(await response.json()).toMatchObject({ status, code })
}

/** No cookie is set, and the same client still has no session. */
async function expectNoSession(request: APIRequestContext, response: APIResponse): Promise<void> {
  expect(response.headers()).not.toHaveProperty('set-cookie')
  await expectProblem(await request.get(CURRENT_USER_PATH), 401, 'UNAUTHENTICATED')
}

/** The whole response, without the headers that differ for every request. */
async function toComparable(response: APIResponse): Promise<ComparableResponse> {
  const headers = Object.fromEntries(
    Object.entries(response.headers()).filter(([name]) => !PER_REQUEST_HEADERS.includes(name)),
  )

  return { status: response.status(), headers, body: await response.text() }
}

test('refuses the session representation without a session', async ({ request }) => {
  const response = await request.get(CURRENT_USER_PATH)

  await expectProblem(response, 401, 'UNAUTHENTICATED')
})

test('gives the failed-login outcome to an unknown email sent from a page of Portflow', async ({
  page,
}) => {
  await page.goto('/')
  const loginResponse = page.waitForResponse(
    (response) => response.url().endsWith(LOGIN_PATH) && response.request().method() === 'POST',
  )

  // The browser adds the CSRF proof by itself: the request sets no header for it.
  const problem = await page.evaluate(
    async ({ path, body }) => {
      const fetched = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      })
      const fetchedBody: unknown = await fetched.json()

      return fetchedBody
    },
    { path: LOGIN_PATH, body: JSON.stringify({ email: unknownEmail(), password: PASSWORD }) },
  )

  const response = await loginResponse
  expect(response.status()).toBe(401)
  expect(problem).toMatchObject({ status: 401, code: 'LOGIN_FAILED' })
  expect(await response.headerValue('set-cookie')).toBeNull()
  expect(await page.context().cookies()).toEqual([])
  await expectProblem(await page.request.get(CURRENT_USER_PATH), 401, 'UNAUTHENTICATED')
})

test('gives the same response to every login that fails without an account', async ({
  request,
}) => {
  const reference = await logIn(request, { email: unknownEmail(), password: PASSWORD })
  await expectProblem(reference, 401, 'LOGIN_FAILED')
  await expectNoSession(request, reference)
  const expected = await toComparable(reference)

  const otherEmail = await logIn(request, { email: unknownEmail(), password: 'wrong' })
  expect(await toComparable(otherEmail)).toEqual(expected)

  // Spaces around the email are ignored: it is an email address, so not a malformed request.
  const spacedEmail = await logIn(request, {
    email: `  ${unknownEmail().toUpperCase()}  `,
    password: PASSWORD,
  })
  expect(await toComparable(spacedEmail)).toEqual(expected)
})

test('gives the failed-login outcome to an over-long email', async ({ request }) => {
  const email = overLongEmail()
  expect(email).toHaveLength(MAX_EMAIL_LENGTH + 1)

  const response = await logIn(request, { email, password: PASSWORD })

  await expectProblem(response, 401, 'LOGIN_FAILED')
  await expectNoSession(request, response)
})

test('gives the failed-login outcome to an over-long password', async ({ request }) => {
  const response = await logIn(request, {
    email: unknownEmail(),
    password: 'a'.repeat(MAX_PASSWORD_BYTES + 1),
  })

  await expectProblem(response, 401, 'LOGIN_FAILED')
  await expectNoSession(request, response)
})

test('rejects an over-sized body before it validates the fields', async ({ request }) => {
  const response = await logIn(request, { password: 'a'.repeat(OVERSIZED_PASSWORD_LENGTH) })

  await expectProblem(response, 413, 'INVALID_REQUEST')
  await expectNoSession(request, response)
})

for (const { title, body, error } of MALFORMED_LOGINS) {
  test(`gives the validation problem code to a login with ${title}`, async ({ request }) => {
    const response = await logIn(request, body)

    await expectProblem(response, 422, 'VALIDATION_FAILED')
    expect(await response.json()).toHaveProperty('errors', [error])
    await expectNoSession(request, response)
  })
}

test('refuses a login without the CSRF proof', async ({ request }) => {
  const credentials = { email: unknownEmail(), password: PASSWORD }
  const refusedHeaders: ReadonlyArray<Headers> = [
    {},
    { 'Sec-Fetch-Site': 'none' },
    { 'Sec-Fetch-Site': 'same-site' },
    { 'Sec-Fetch-Site': 'cross-site' },
  ]

  for (const headers of refusedHeaders) {
    const response = await logIn(request, credentials, headers)

    await expectProblem(response, 403, 'INVALID_REQUEST')
    await expectNoSession(request, response)
  }
})

test('refuses a login sent by a page of another origin', async ({ page, baseURL }) => {
  await page.goto(STORYBOOK_URL)
  const loginUrl = new URL(LOGIN_PATH, baseURL).href
  const loginResponse = page.waitForResponse(loginUrl)

  // A request the browser sends to another origin without asking first (no preflight).
  await page.evaluate(
    async ({ url, body }) => {
      await fetch(url, { method: 'POST', mode: 'no-cors', credentials: 'include', body })
    },
    { url: loginUrl, body: JSON.stringify({ email: unknownEmail(), password: PASSWORD }) },
  )

  const response = await loginResponse
  expect(response.status()).toBe(403)
  expect(await response.headerValue('set-cookie')).toBeNull()
  expect(await page.context().cookies(loginUrl)).toEqual([])
})
