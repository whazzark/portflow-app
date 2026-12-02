import { randomBytes, randomUUID } from 'node:crypto'

import { type APIRequestContext, type Cookie, expect, type Page, test } from '@playwright/test'

import { STORYBOOK_URL } from '../constants.ts'
import {
  CURRENT_USER_PATH,
  expectNoSession,
  expectProblem,
  type Headers,
  logIn,
  LOGIN_PATH,
  SAME_ORIGIN_HEADERS,
  toComparable,
  unknownEmail,
} from '../support/auth.ts'
import { readOrganizationAdmin } from '../support/organization-admin.ts'

// The logins of an existing user (#230, spec #202), with the first organization admin of the
// seed script (#204). The requests are sent by a page of Portflow, without its login form
// (`login-page.spec.ts`), so that the browser itself adds the CSRF proof, keeps the cookie and
// sends it back.

// A trace holds the body of every request, so the password: none is kept for this file.
test.use({ trace: 'off' })

const ORGANIZATION_ADMIN = readOrganizationAdmin()

type Credentials = Readonly<{ email: string; password: string }>

type BrowserResponse = Readonly<{ status: number; headers: Headers; body: string }>

const CREDENTIALS: Credentials = {
  email: ORGANIZATION_ADMIN.email,
  password: ORGANIZATION_ADMIN.password,
}

const SESSION_REPRESENTATION = {
  first_name: ORGANIZATION_ADMIN.firstName,
  last_name: ORGANIZATION_ADMIN.lastName,
  role: 'organization_admin',
}

function wrongPassword(): string {
  return `wrong-${randomUUID()}`
}

function swapCase(text: string): string {
  return Array.from(text, (character) =>
    character === character.toUpperCase() ? character.toLowerCase() : character.toUpperCase(),
  ).join('')
}

/** Logs in from the page. A password the response would repeat is hidden from the failures. */
async function logInFromPage(page: Page, credentials: Credentials): Promise<BrowserResponse> {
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

async function readSessionFromPage(page: Page): Promise<BrowserResponse> {
  return page.evaluate(async (path) => {
    const fetched = await fetch(path)

    return {
      status: fetched.status,
      headers: Object.fromEntries(fetched.headers.entries()),
      body: await fetched.text(),
    }
  }, CURRENT_USER_PATH)
}

async function expectLoggedIn(page: Page): Promise<void> {
  const session = await readSessionFromPage(page)

  expect(session.status).toBe(200)
  expect(JSON.parse(session.body)).toEqual(SESSION_REPRESENTATION)
}

async function expectFailedLogin(page: Page, response: BrowserResponse): Promise<void> {
  expect(response.status).toBe(401)
  expect(JSON.parse(response.body)).toMatchObject({ status: 401, code: 'LOGIN_FAILED' })
  await expectNoCookieNorSession(page, response)
}

async function expectNoCookieNorSession(page: Page, response: BrowserResponse): Promise<void> {
  expect(response.headers).not.toHaveProperty('set-cookie')
  expect(await page.context().cookies()).toEqual([])

  const session = await readSessionFromPage(page)
  expect(session.status).toBe(401)
  expect(JSON.parse(session.body)).toMatchObject({ code: 'UNAUTHENTICATED' })
}

/** The only cookie of the browser. */
async function sessionCookie(page: Page): Promise<Cookie> {
  const [cookie, ...others] = await page.context().cookies()

  if (!cookie || others.length > 0) {
    throw new Error(`Expected one cookie, got ${cookie ? others.length + 1 : 0}`)
  }

  return cookie
}

/** Reads the session from a client that sends only this cookie. */
function readSessionWith(request: APIRequestContext, name: string, value: string) {
  return request.get(CURRENT_USER_PATH, { headers: { Cookie: `${name}=${value}` } })
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('logs in the first organization admin of the seed script', async ({ page }) => {
  const response = await logInFromPage(page, CREDENTIALS)

  expect(response.status).toBe(204)
  await expectLoggedIn(page)

  await page.reload()
  await expectLoggedIn(page)
})

test('opens the session with a cookie that lasts as long as the browser keeps it', async ({
  page,
}) => {
  const response = await logInFromPage(page, CREDENTIALS)

  expect(response.status).toBe(204)
  expect(response.body).toBe('')
  expect(response.headers['cache-control']).toBe('no-store')

  const cookie = await sessionCookie(page)
  expect(cookie).toMatchObject({ httpOnly: true, secure: true, path: '/', expires: -1 })
  expect(['Lax', 'Strict']).toContain(cookie.sameSite)

  const attributes = (response.headers['set-cookie'] ?? '')
    .split(';')
    .slice(1)
    .map((attribute) => attribute.trim().split('=')[0]?.toLowerCase())
  expect(attributes.toSorted()).toEqual(['httponly', 'path', 'samesite', 'secure'])
})

test('names only the logged-in user in the session representation', async ({ page }) => {
  await logInFromPage(page, CREDENTIALS)

  const session = await readSessionFromPage(page)

  expect(session.status).toBe(200)
  expect(session.headers['cache-control']).toBe('no-store')
  expect(JSON.parse(session.body)).toEqual(SESSION_REPRESENTATION)
})

test('creates a new session identifier when the client sends one never issued', async ({
  page,
  playwright,
  baseURL,
  request,
}) => {
  await logInFromPage(page, CREDENTIALS)
  const { name, value: firstValue } = await sessionCookie(page)
  const neverIssued = randomBytes(32).toString('base64url')

  // Playwright cannot put a `__Host-` cookie in a browser over http: this client sends it
  // itself. It is not `request`, which must hold no cookie for the checks below.
  const otherClient = await playwright.request.newContext({ baseURL })
  const response = await logIn(otherClient, CREDENTIALS, {
    ...SAME_ORIGIN_HEADERS,
    Cookie: `${name}=${neverIssued}`,
  })
  expect(response.status()).toBe(204)
  const [newCookie = ''] = (response.headers()['set-cookie'] ?? '').split(';')
  await otherClient.dispose()

  expect(newCookie.startsWith(`${name}=`), 'the response sets the session cookie').toBe(true)
  const newValue = newCookie.slice(name.length + 1)
  expect(newValue === neverIssued, 'the value that was sent is adopted').toBe(false)
  expect(newValue === firstValue, 'two logins share one identifier').toBe(false)
  expect((await readSessionWith(request, name, newValue)).status()).toBe(200)
  await expectProblem(await readSessionWith(request, name, neverIssued), 401, 'UNAUTHENTICATED')
})

test('refuses valid credentials without the CSRF proof', async ({ request }) => {
  const refusedHeaders: ReadonlyArray<Headers> = [
    {},
    { 'Sec-Fetch-Site': 'same-site' },
    { 'Sec-Fetch-Site': 'cross-site' },
  ]

  for (const headers of refusedHeaders) {
    const response = await logIn(request, CREDENTIALS, headers)

    await expectProblem(response, 403, 'INVALID_REQUEST')
    await expectNoSession(request, response)
  }
})

test('refuses valid credentials sent by a page of another origin', async ({ page, baseURL }) => {
  await page.goto(STORYBOOK_URL)
  const loginUrl = new URL(LOGIN_PATH, baseURL).href
  const loginResponse = page.waitForResponse(loginUrl)

  // A request the browser sends to another origin without asking first (no preflight).
  await page.evaluate(
    async ({ url, data }) => {
      const body = JSON.stringify(data)
      await fetch(url, { method: 'POST', mode: 'no-cors', credentials: 'include', body })
    },
    { url: loginUrl, data: CREDENTIALS },
  )

  const response = await loginResponse
  expect(response.status()).toBe(403)
  expect(await response.headerValue('set-cookie')).toBeNull()
  await page.goto('/')
  expect(await page.context().cookies()).toEqual([])
  expect((await readSessionFromPage(page)).status).toBe(401)
})

test('recognises the email whatever its case', async ({ page }) => {
  const response = await logInFromPage(page, {
    ...CREDENTIALS,
    email: swapCase(CREDENTIALS.email),
  })

  expect(response.status).toBe(204)
  await expectLoggedIn(page)
})

test('ignores the spaces around the email', async ({ page }) => {
  const response = await logInFromPage(page, { ...CREDENTIALS, email: `  ${CREDENTIALS.email}  ` })

  expect(response.status).toBe(204)
  await expectLoggedIn(page)
})

test('opens no session for the email with a space inside', async ({ page }) => {
  const response = await logInFromPage(page, {
    ...CREDENTIALS,
    email: CREDENTIALS.email.replace('@', ' @'),
  })

  expect(response.status).toBe(422)
  expect(JSON.parse(response.body)).toMatchObject({ code: 'VALIDATION_FAILED' })
  await expectNoCookieNorSession(page, response)
})

test('refuses the password in another case', async ({ page }) => {
  const password = swapCase(CREDENTIALS.password)
  expect(
    password === CREDENTIALS.password,
    'SEED_ORGANIZATION_ADMIN_PASSWORD needs a letter for this test',
  ).toBe(false)

  await expectFailedLogin(page, await logInFromPage(page, { ...CREDENTIALS, password }))
})

test('refuses the password with a space before it', async ({ page }) => {
  const password = ` ${CREDENTIALS.password}`

  await expectFailedLogin(page, await logInFromPage(page, { ...CREDENTIALS, password }))
})

test('gives the failed-login outcome to a wrong password', async ({ page }) => {
  const credentials = { ...CREDENTIALS, password: wrongPassword() }

  await expectFailedLogin(page, await logInFromPage(page, credentials))
})

test('gives the same response to a wrong password and to an unknown email', async ({ request }) => {
  const password = wrongPassword()
  const knownEmail = await logIn(request, { email: CREDENTIALS.email, password })
  const otherEmail = await logIn(request, { email: unknownEmail(), password })

  await expectProblem(knownEmail, 401, 'LOGIN_FAILED')
  await expectNoSession(request, knownEmail)
  expect(await toComparable(otherEmail)).toEqual(await toComparable(knownEmail))
})

test('keeps the session of the browser after a failed login', async ({ page }) => {
  await logInFromPage(page, CREDENTIALS)
  const before = await sessionCookie(page)

  const response = await logInFromPage(page, { ...CREDENTIALS, password: wrongPassword() })

  expect(response.status).toBe(401)
  expect(response.headers).not.toHaveProperty('set-cookie')
  const after = await sessionCookie(page)
  expect(after.value === before.value, 'the session cookie is unchanged').toBe(true)
  await expectLoggedIn(page)
})
