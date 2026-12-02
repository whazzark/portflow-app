import { expect, type Page, test } from '@playwright/test'

import { expectProblem, logInFromPage } from '../support/auth.ts'
import { expectNoHorizontalScroll } from '../support/layout.ts'
import { readOrganizationAdmin } from '../support/organization-admin.ts'

// The API documentation is behind the login (#232, spec #202, story 12). The sessions that are
// malformed, unknown or expired, and the list of the open operations, are a matter for the
// integration tests of the API: these tests cover what a browser gets.

// A trace holds the body of every request, so the password: none is kept for this file.
test.use({ trace: 'off' })

const DOCUMENTATION_PATH = '/api/docs'
const CONTRACT_PATH = '/api/docs/openapi.json'

const { email, password } = readOrganizationAdmin()

type Operation = Readonly<{ summary: string }>

type Contract = Readonly<{
  info: Readonly<{ title: string }>
  paths: Readonly<Record<string, Readonly<Record<string, Operation>>>>
}>

type FetchedFile = Readonly<{ path: string; status: number; code: string }>

async function logInAsOrganizationAdmin(page: Page): Promise<void> {
  await page.goto('/')
  const response = await logInFromPage(page, { email, password })

  expect(response.status).toBe(204)
}

/** Opens the page as a logged-in user, and returns the contract the page itself read. */
async function openDocumentation(page: Page): Promise<Contract> {
  const contractResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === CONTRACT_PATH,
  )
  await page.goto(DOCUMENTATION_PATH)
  const response = await contractResponse
  expect(response.status()).toBe(200)
  const contract: Contract = await response.json()
  await expect(page.getByRole('heading', { name: contract.info.title })).toBeVisible()

  return contract
}

/** Every path the browser requests for the page: the page, its files and the contract. */
async function readDocumentationPaths(page: Page): Promise<ReadonlyArray<string>> {
  const paths = new Set<string>([DOCUMENTATION_PATH])
  page.on('response', (response) => {
    const { pathname } = new URL(response.url())

    if (pathname.startsWith(DOCUMENTATION_PATH)) {
      paths.add(pathname)
    }
  })
  await openDocumentation(page)

  expect([...paths]).toContain(CONTRACT_PATH)
  expect(
    [...paths].filter((path) => /\.(?:js|css)$/.test(path)),
    'the page loads scripts and styles of its own',
  ).not.toEqual([])

  return [...paths]
}

test('shows the served contract to a logged-in user', async ({ page }) => {
  await logInAsOrganizationAdmin(page)

  const contract = await openDocumentation(page)

  const operations = Object.values(contract.paths).flatMap((path) => Object.values(path))
  expect(operations).not.toEqual([])

  for (const { summary } of operations) {
    await expect(page.getByText(summary, { exact: true })).toBeVisible()
  }

  await expectNoHorizontalScroll(page)
})

for (const path of [DOCUMENTATION_PATH, `${DOCUMENTATION_PATH}/`, CONTRACT_PATH]) {
  test(`shows nothing of ${path} to a browser without a session`, async ({ page }) => {
    const response = await page.goto(path)

    expect(response?.status()).toBe(401)
    expect(await response?.json()).toMatchObject({ status: 401, code: 'UNAUTHENTICATED' })
    await expect(page.getByText('Portflow API')).toHaveCount(0)
    await expect(page.getByText('/api/auth/login')).toHaveCount(0)
  })
}

test('gives no file of the page to a client without a session', async ({ page, request }) => {
  await logInAsOrganizationAdmin(page)
  const paths = await readDocumentationPaths(page)

  for (const path of paths) {
    await test.step(path, async () => {
      await expectProblem(await request.get(path), 401, 'UNAUTHENTICATED')
    })
  }
})

// The browser must not give back from its cache what the API now refuses.
test('gives nothing to a browser that read the page before it lost its session', async ({
  page,
}) => {
  await logInAsOrganizationAdmin(page)
  const paths = await readDocumentationPaths(page)
  await page.context().clearCookies()
  await page.goto('/')

  const files = await page.evaluate(
    (requestedPaths) =>
      Promise.all(
        requestedPaths.map(async (path): Promise<FetchedFile> => {
          const fetched = await fetch(path)
          const isProblem = fetched.headers.get('content-type')?.includes('problem+json')
          const problem = isProblem ? await fetched.json() : undefined

          return { path, status: fetched.status, code: problem?.code ?? 'no problem' }
        }),
      ),
    paths,
  )

  expect(files).toEqual(paths.map((path) => ({ path, status: 401, code: 'UNAUTHENTICATED' })))

  const response = await page.goto(DOCUMENTATION_PATH)
  expect(response?.status()).toBe(401)
  await expect(page.getByRole('heading', { name: 'Portflow API' })).toHaveCount(0)
})
