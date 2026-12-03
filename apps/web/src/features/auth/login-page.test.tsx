import type { QueryClient } from '@tanstack/react-query'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'

import { FIELD_ERROR_LABELS, UNREACHABLE_LABEL } from '@/shared/api/constants'
import { problemResponse } from '@/test/problem-response'
import { renderApp } from '@/test/render-app'
import { server } from '@/test/server'

import { LOGIN_LABELS } from './constants'

const LOGIN_PAGE_PATH = '/login'
const LOGIN_PATH = '/api/auth/login'
const HEALTH_PATH = '/api/health'

// The home page until the operations dashboard takes its place (#234).
const HOME_TITLE = 'Service health'

/** Lets every login succeed, and keeps the body of each login request. */
function acceptLogins(): ReadonlyArray<unknown> {
  const bodies: unknown[] = []
  server.use(
    http.post(LOGIN_PATH, async ({ request }) => {
      bodies.push(await request.json())

      return new HttpResponse(null, { status: 204 })
    }),
    http.get(HEALTH_PATH, () => HttpResponse.json({ status: 'up', database: 'up' })),
  )

  return bodies
}

function failLogin() {
  return problemResponse(401, 'LOGIN_FAILED')
}

/** Logs in on the login page once the API refuses it with `response`. */
async function logInRefused(response: () => Response) {
  server.use(http.post(LOGIN_PATH, response))
  const page = await openLoginPage()
  await page.user.type(page.email, 'ada@example.com')
  await page.user.type(page.password, 'wrong')
  await page.user.click(page.submit)

  return page
}

/** What the cache of the server data holds: its reads, and the variables of its mutations. */
function cached(queryClient: QueryClient) {
  const entries = [
    ...queryClient.getQueryCache().getAll(),
    ...queryClient.getMutationCache().getAll(),
  ]

  return JSON.stringify(entries.map(({ state }) => state))
}

async function openLoginPage() {
  const user = userEvent.setup()
  const { queryClient } = renderApp(LOGIN_PAGE_PATH)
  const email = await screen.findByRole('textbox', { name: LOGIN_LABELS.email })
  // The input has no role while it hides the password: it is found by its label.
  const password = screen.getByLabelText(LOGIN_LABELS.password)
  const submit = screen.getByRole('button', { name: LOGIN_LABELS.submit })

  return { user, email, password, submit, queryClient }
}

describe('the login page', () => {
  test('opens in the access frame, the focus on the email, with no error', async () => {
    const { email, password } = await openLoginPage()

    const main = screen.getByRole('main')
    expect(within(main).getByRole('img', { name: 'Portflow' })).toBeVisible()
    expect(within(main).getByRole('heading', { level: 1, name: LOGIN_LABELS.title })).toBeVisible()
    expect(within(main).getByText(LOGIN_LABELS.description)).toBeVisible()
    await waitFor(() => expect(email).toHaveFocus())
    expect(email).toHaveValue('')
    expect(email).toBeValid()
    expect(password).toHaveValue('')
    expect(password).toBeValid()
  })

  test('tells the browser which field holds the user email and which the password', async () => {
    const { email, password } = await openLoginPage()

    expect(email).toHaveAttribute('type', 'email')
    expect(email).toHaveAttribute('autocomplete', 'username')
    expect(password).toHaveAttribute('autocomplete', 'current-password')
  })
})

describe('the password of the login page', () => {
  test('is hidden until the user asks, then hidden again, its value unchanged', async () => {
    const { user, password } = await openLoginPage()
    await user.type(password, 'correct-horse')
    expect(password).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: LOGIN_LABELS.showPassword }))
    expect(password).toHaveAttribute('type', 'text')
    expect(password).toHaveValue('correct-horse')

    await user.click(screen.getByRole('button', { name: LOGIN_LABELS.hidePassword }))
    expect(password).toHaveAttribute('type', 'password')
    expect(password).toHaveValue('correct-horse')
  })

  test('is followed by its control, then by the submit button, with the keyboard', async () => {
    const { user, password, submit } = await openLoginPage()
    await user.click(password)

    await user.tab()
    expect(screen.getByRole('button', { name: LOGIN_LABELS.showPassword })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(password).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: LOGIN_LABELS.hidePassword })).toHaveFocus()
    await user.tab()
    expect(submit).toHaveFocus()
  })
})

describe('the login form, before anything is sent', () => {
  test('asks for an empty email when it is submitted', async () => {
    const requests = acceptLogins()
    const { user, email, password, submit } = await openLoginPage()
    await user.type(password, 'correct-horse')

    await user.click(submit)

    await waitFor(() => expect(email).toHaveAccessibleDescription(LOGIN_LABELS.emailRequired))
    expect(email).toBeInvalid()
    expect(password).toBeValid()
    expect(password).toHaveValue('correct-horse')
    expect(requests).toEqual([])
  })

  test('asks for an empty password when it is submitted', async () => {
    const requests = acceptLogins()
    const { user, email, password, submit } = await openLoginPage()
    await user.type(email, 'ada@example.com')

    await user.click(submit)

    await waitFor(() => expect(password).toHaveAccessibleDescription(LOGIN_LABELS.passwordRequired))
    expect(password).toBeInvalid()
    expect(email).toBeValid()
    expect(requests).toEqual([])
  })

  test('refuses an invalid email once it loses the focus, until it is corrected', async () => {
    const requests = acceptLogins()
    const { user, email, password } = await openLoginPage()

    await user.type(email, 'ada.example.com')
    // Not `toBeValid`: it reads the validity of the browser too, which the form does not use.
    expect(email).not.toHaveAttribute('aria-invalid')
    expect(email).not.toHaveAccessibleDescription()
    await user.type(password, 'correct-horse')
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription(LOGIN_LABELS.emailInvalid)
    await user.keyboard('{Enter}')
    expect(email).toHaveAccessibleDescription(LOGIN_LABELS.emailInvalid)
    expect(requests).toEqual([])

    await user.clear(email)
    await user.type(email, 'ada@example.co')
    expect(email).toBeValid()
    expect(email).not.toHaveAccessibleDescription()
  })

  test('keeps the error of the email while it is still wrong, until it is valid', async () => {
    const { user, email, password } = await openLoginPage()
    await user.type(email, 'ada@example')
    await user.click(password)
    expect(email).toHaveAccessibleDescription(LOGIN_LABELS.emailInvalid)

    await user.type(email, '.')
    expect(email).toHaveValue('ada@example.')
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription(LOGIN_LABELS.emailInvalid)

    await user.type(email, 'c')
    expect(email).toHaveValue('ada@example.c')
    expect(email).not.toHaveAttribute('aria-invalid')
    expect(email).not.toHaveAccessibleDescription()
  })
})

describe('a login', () => {
  test('takes an email with spaces around it, and the password as typed', async () => {
    const requests = acceptLogins()
    const { user, email, password, submit } = await openLoginPage()

    await user.type(email, '  ada@example.com ')
    await user.type(password, ' correct-horse')
    await user.click(submit)

    await waitFor(() => expect(requests).toHaveLength(1))
    // The browser gives the value of an email input without the spaces around it.
    expect(requests[0]).toEqual({ email: 'ada@example.com', password: ' correct-horse' })
  })

  test('is sent with Enter, from the password typed last', async () => {
    const requests = acceptLogins()
    const { user, email, password } = await openLoginPage()

    await user.type(email, 'ada@example.com')
    await user.type(password, 'correct-horse{Enter}')

    await waitFor(() => expect(requests).toHaveLength(1))
  })

  test('leads to the home page, with no toast', async () => {
    acceptLogins()
    const { user, email, password, submit } = await openLoginPage()
    await user.type(email, 'ada@example.com')
    await user.type(password, 'correct-horse')

    await user.click(submit)

    expect(await screen.findByRole('heading', { level: 1, name: HOME_TITLE })).toBeVisible()
    expect(screen.queryByLabelText(LOGIN_LABELS.password)).not.toBeInTheDocument()
    const toasts = screen.getByRole('region', { name: /^Notifications/ })
    expect(within(toasts).queryByRole('listitem')).not.toBeInTheDocument()
  })

  test('keeps the values and cannot be sent again while its request runs', async () => {
    let requests = 0
    server.use(
      http.post(LOGIN_PATH, async () => {
        requests += 1
        await delay('infinite')

        return new HttpResponse(null, { status: 204 })
      }),
    )
    const { user, email, password, submit } = await openLoginPage()
    await user.type(email, 'ada@example.com')
    await user.type(password, 'correct-horse')

    await user.click(submit)

    await waitFor(() => expect(submit).toHaveAttribute('aria-busy', 'true'))
    expect(submit).toHaveAttribute('aria-disabled', 'true')
    await waitFor(() => expect(requests).toBe(1))
    await user.click(submit)
    await user.type(password, '{Enter}')
    expect(requests).toBe(1)
    expect(email).toHaveValue('ada@example.com')
    expect(password).toHaveValue('correct-horse')
  })
})

describe('a failed login', () => {
  test('says so in a toast, and blames neither the email nor the password', async () => {
    const { email, password } = await logInRefused(failLogin)

    const toasts = screen.getByRole('region', { name: /^Notifications/ })
    expect(
      await within(toasts).findByText(
        'The email or the password is incorrect. Check them and try again.',
      ),
    ).toBeVisible()
    for (const field of [email, password]) {
      expect(field).not.toHaveAttribute('aria-invalid')
      expect(field).not.toHaveAccessibleDescription()
    }
  })

  test('keeps the email, clears the password and gives it the focus', async () => {
    const { email, password, submit } = await logInRefused(failLogin)

    await waitFor(() => expect(password).toHaveValue(''))
    expect(password).toHaveFocus()
    expect(email).toHaveValue('ada@example.com')
    expect(screen.getByRole('heading', { level: 1, name: LOGIN_LABELS.title })).toBeVisible()
    await waitFor(() => expect(submit).not.toHaveAttribute('aria-disabled'))
  })

  test('can be followed at once by another login', async () => {
    const { user, password } = await logInRefused(failLogin)
    await waitFor(() => expect(password).toHaveFocus())
    const requests = acceptLogins()

    await user.keyboard('correct-horse{Enter}')

    expect(await screen.findByRole('heading', { level: 1, name: HOME_TITLE })).toBeVisible()
    expect(requests).toEqual([{ email: 'ada@example.com', password: 'correct-horse' }])
  })

  test('leaves a password shown readable, until the user hides it', async () => {
    server.use(http.post(LOGIN_PATH, failLogin))
    const { user, email, password, submit } = await openLoginPage()
    await user.type(email, 'ada@example.com')
    await user.type(password, 'wrong')
    await user.click(screen.getByRole('button', { name: LOGIN_LABELS.showPassword }))

    await user.click(submit)

    await waitFor(() => expect(password).toHaveValue(''))
    await user.type(password, 'correct-horse')
    expect(password).toHaveValue('correct-horse')
    expect(password).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: LOGIN_LABELS.hidePassword }))
    expect(password).toHaveAttribute('type', 'password')
    expect(password).toHaveValue('correct-horse')
  })
})

describe('a login the API could not check', () => {
  test('says that the service cannot be reached, and clears the password', async () => {
    const { email, password } = await logInRefused(() => HttpResponse.error())

    expect(await screen.findByText(UNREACHABLE_LABEL)).toBeVisible()
    expect(email).toHaveValue('ada@example.com')
    expect(password).toHaveValue('')
    expect(password).toHaveFocus()
  })

  test('shows under its field an email the API refuses', async () => {
    const { email, password } = await logInRefused(() =>
      problemResponse(422, 'VALIDATION_FAILED', [{ pointer: '/email', code: 'INVALID_FORMAT' }]),
    )

    await waitFor(() =>
      expect(email).toHaveAccessibleDescription(FIELD_ERROR_LABELS.INVALID_FORMAT),
    )
    expect(password).toHaveValue('')
    expect(password).not.toHaveAttribute('aria-invalid')
  })
})

describe('the password, once the API has responded', () => {
  test('is not kept after a successful login', async () => {
    acceptLogins()
    const { user, email, password, submit, queryClient } = await openLoginPage()
    await user.type(email, 'ada@example.com')
    await user.type(password, 'correct-horse')

    await user.click(submit)

    await screen.findByRole('heading', { level: 1, name: HOME_TITLE })
    // The input has left the page: it was cleared before, not when the next page was ready.
    expect(password).not.toBeInTheDocument()
    expect(password).toHaveValue('')
    expect(cached(queryClient)).not.toContain('correct-horse')
  })

  test('is not kept after a failed login', async () => {
    const { password, queryClient } = await logInRefused(failLogin)

    await waitFor(() => expect(password).toHaveValue(''))
    expect(cached(queryClient)).not.toContain('wrong')
  })
})

type RefusalCase = Readonly<{ when: string; response: () => Response }>

describe('a login sent from the email', () => {
  test.each<RefusalCase>([
    { when: 'it fails', response: failLogin },
    { when: 'the API cannot be reached', response: () => HttpResponse.error() },
  ])('moves to the password, with no error under a field, when $when', async ({ response }) => {
    server.use(http.post(LOGIN_PATH, response))
    const { user, email, password, submit } = await openLoginPage()
    await user.type(password, 'wrong')

    await user.type(email, 'ada@example.com{Enter}')

    await waitFor(() => expect(password).toHaveFocus())
    await waitFor(() => expect(submit).not.toHaveAttribute('aria-disabled'))
    expect(password).toHaveValue('')
    expect(email).toHaveValue('ada@example.com')
    for (const field of [email, password]) {
      expect(field).not.toHaveAttribute('aria-invalid')
      expect(field).not.toHaveAccessibleDescription()
    }
  })
})
