import { expect, type Locator, type Page, test } from '@playwright/test'

import { HEALTH_PATH } from '../constants.ts'
import { expectNoHorizontalScroll } from '../support/layout.ts'

// The login page (#233, spec #202), up to the moment a request is sent. No test here sends a
// login: the whole suite reaches the API from one client, which login throttling refuses after
// 5 failures (#235). The web tests cover the submission and the failed login.

const LOGIN_PAGE_PATH = '/login'

const EMAIL = 'ada@example.com'
const INVALID_EMAIL = 'ada.example.com'
const PASSWORD = 'correct-horse'

const EMPTY_EMAIL_ERROR = 'Enter your email'
const INVALID_EMAIL_ERROR = 'Enter a valid email, like name@example.com'
const EMPTY_PASSWORD_ERROR = 'Enter your password'

/** The narrowest screen an access page is usable on (#159), below the widths of the suite. */
const NARROWEST_VIEWPORT = { width: 320, height: 568 }

type LoginPage = Readonly<{
  email: Locator
  password: Locator
  showPassword: Locator
  hidePassword: Locator
  submit: Locator
  /** The requests the page tried to send to the API to change something. None gets there. */
  sentRequests: ReadonlyArray<string>
}>

async function openLoginPage(page: Page): Promise<LoginPage> {
  const sentRequests: string[] = []

  await page.route('**/api/**', async (route) => {
    const request = route.request()

    if (request.method() === 'GET') {
      await route.continue()
    } else {
      sentRequests.push(`${request.method()} ${new URL(request.url()).pathname}`)
      await route.abort()
    }
  })
  await page.goto(LOGIN_PAGE_PATH)

  return {
    email: page.getByRole('textbox', { name: 'Email', exact: true }),
    // A password input has no role: its label is what the user perceives.
    password: page.getByLabel('Password', { exact: true }),
    showPassword: page.getByRole('button', { name: 'Show password', exact: true }),
    hidePassword: page.getByRole('button', { name: 'Hide password', exact: true }),
    submit: page.getByRole('button', { name: 'Log in', exact: true }),
    sentRequests,
  }
}

/** The page had the time of a full exchange with the API, and sent nothing of its own. */
async function expectNothingSent(page: Page, { sentRequests }: LoginPage): Promise<void> {
  await page.evaluate(async (path) => {
    await fetch(path)
  }, HEALTH_PATH)

  expect(sentRequests).toEqual([])
  // A form sent by the browser itself would put its values in the address.
  await expect(page).toHaveURL(LOGIN_PAGE_PATH)
}

async function boundingBox(locator: Locator) {
  const box = await locator.boundingBox()

  if (!box) {
    throw new Error('Expected the element to be on screen')
  }

  return box
}

/** The error is announced with the field, and drawn under it, before what comes next. */
async function expectErrorUnder(field: Locator, message: string, next: Locator): Promise<void> {
  const error = field.page().getByText(message, { exact: true })

  await expect(error).toBeVisible()
  await expect(field).toHaveAccessibleDescription(message)

  const fieldBox = await boundingBox(field)
  const errorBox = await boundingBox(error)
  const nextBox = await boundingBox(next)
  expect(errorBox.y).toBeGreaterThanOrEqual(fieldBox.y + fieldBox.height)
  expect(errorBox.y + errorBox.height).toBeLessThanOrEqual(nextBox.y)
}

async function expectNoFieldError({ email, password }: LoginPage): Promise<void> {
  await expect(email).toHaveAccessibleDescription('')
  await expect(password).toHaveAccessibleDescription('')

  for (const message of [EMPTY_EMAIL_ERROR, INVALID_EMAIL_ERROR, EMPTY_PASSWORD_ERROR]) {
    await expect(email.page().getByText(message, { exact: true })).toBeHidden()
  }
}

/** Every control can be reached, and the page does not scroll sideways. */
async function expectUsable(page: Page, controls: ReadonlyArray<Locator>): Promise<void> {
  for (const control of controls) {
    await control.scrollIntoViewIfNeeded()
    await expect(control).toBeInViewport({ ratio: 1 })
    await expect(control).toBeEnabled()
  }

  await expectNoHorizontalScroll(page)
}

test('opens with the labels of the mock-up, the focus on the email and no error', async ({
  page,
}) => {
  const loginPage = await openLoginPage(page)
  const { email, password, showPassword, submit } = loginPage

  await expect(email).toBeFocused()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Log in to Portflow')
  await expect(page.getByText("Your site's discharges, from vessel to warehouse.")).toBeVisible()
  await expect(page.getByRole('img', { name: 'Portflow', exact: true })).toBeVisible()
  await expect(email).toHaveValue('')
  await expect(password).toHaveValue('')
  await expectNoFieldError(loginPage)
  await expectUsable(page, [email, password, showPassword, submit])
})

test('refuses an empty email before sending', async ({ page }) => {
  const loginPage = await openLoginPage(page)
  const { email, password, showPassword, submit } = loginPage

  await password.fill(PASSWORD)
  await submit.click()

  await expectErrorUnder(email, EMPTY_EMAIL_ERROR, password)
  await expect(password).toHaveAccessibleDescription('')
  await expectNothingSent(page, loginPage)
  await expectUsable(page, [email, password, showPassword, submit])
})

test('refuses an empty password before sending', async ({ page }) => {
  const loginPage = await openLoginPage(page)
  const { email, password, showPassword, submit } = loginPage

  await email.fill(EMAIL)
  await email.press('Enter')

  await expectErrorUnder(password, EMPTY_PASSWORD_ERROR, submit)
  await expect(email).toHaveAccessibleDescription('')
  await expectNothingSent(page, loginPage)
  await expectUsable(page, [email, password, showPassword, submit])
})

test('refuses an invalid email address before sending', async ({ page }) => {
  const loginPage = await openLoginPage(page)
  const { email, password, showPassword, submit } = loginPage

  await email.pressSequentially(INVALID_EMAIL)
  await email.press('Tab')
  await expectErrorUnder(email, INVALID_EMAIL_ERROR, password)

  await password.fill(PASSWORD)
  await submit.click()

  await expectNothingSent(page, loginPage)
  await expectErrorUnder(email, INVALID_EMAIL_ERROR, password)
  await expect(email).toHaveValue(INVALID_EMAIL)
  await expectUsable(page, [email, password, showPassword, submit])
})

test('waits for the email field to lose focus, then drops the error once corrected', async ({
  page,
}) => {
  const loginPage = await openLoginPage(page)
  const { email, password } = loginPage

  for (const character of INVALID_EMAIL) {
    await email.press(character)
    await expectNoFieldError(loginPage)
  }

  await password.fill(PASSWORD)
  await expectErrorUnder(email, INVALID_EMAIL_ERROR, password)

  // The first dot becomes an `@` in one change, and the focus stays in the field.
  await email.press('Home')
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'Shift+ArrowRight', '@']) {
    await email.press(key)
  }

  await expect(email).toHaveValue(EMAIL)
  await expect(email).toBeFocused()
  await expectNoFieldError(loginPage)
})

// Regression: the error went away at the first change, while the email was still invalid.
test('keeps the error of the email until the value is valid', async ({ page }) => {
  const loginPage = await openLoginPage(page)
  const { email, password } = loginPage

  await email.pressSequentially('ada@example')
  await password.fill(PASSWORD)
  await expectErrorUnder(email, INVALID_EMAIL_ERROR, password)

  await email.press('End')
  await email.press('.')
  await expect(email).toHaveValue('ada@example.')
  await expectErrorUnder(email, INVALID_EMAIL_ERROR, password)

  await email.pressSequentially('com')
  await expect(email).toHaveValue(EMAIL)
  await expectNoFieldError(loginPage)
})

test('shows the error of the email when the form is submitted from the field', async ({ page }) => {
  const loginPage = await openLoginPage(page)
  const { email, password } = loginPage

  await email.pressSequentially(INVALID_EMAIL)
  await expectNoFieldError(loginPage)
  await email.press('Enter')

  await expectErrorUnder(email, INVALID_EMAIL_ERROR, password)
  await expectNothingSent(page, loginPage)
})

test('shows no error for an email with spaces around it', async ({ page }) => {
  const loginPage = await openLoginPage(page)
  const { email, password } = loginPage

  await email.pressSequentially(`  ${EMAIL} `)
  await email.press('Tab')
  await password.fill(PASSWORD)
  await password.press('Tab')

  await expect(password).not.toBeFocused()
  await expectNoFieldError(loginPage)
})

test('hides the password, shows it on request, then hides it again', async ({ page }) => {
  const loginPage = await openLoginPage(page)
  const { email, password, showPassword, hidePassword, submit } = loginPage

  await email.fill(EMAIL)
  await password.fill(PASSWORD)
  await expect(password).toHaveAttribute('type', 'password')

  await showPassword.click()
  await expect(password).toHaveAttribute('type', 'text')
  await expect(password).toHaveValue(PASSWORD)
  await expect(showPassword).toBeHidden()
  await expectNothingSent(page, loginPage)
  await expectUsable(page, [email, password, hidePassword, submit])

  await hidePassword.click()
  await expect(password).toHaveAttribute('type', 'password')
  await expect(password).toHaveValue(PASSWORD)
  await expect(hidePassword).toBeHidden()
  await expect(showPassword).toBeVisible()
  await expectNothingSent(page, loginPage)
  await expectNoFieldError(loginPage)
})

test('reaches and uses the control of the password with the keyboard', async ({ page }) => {
  const loginPage = await openLoginPage(page)
  const { email, password, showPassword, hidePassword } = loginPage

  await email.fill(EMAIL)
  await password.fill(PASSWORD)
  await password.press('Tab')
  await expect(showPassword).toBeFocused()

  await page.keyboard.press('Space')
  await expect(hidePassword).toBeFocused()
  await expect(password).toHaveAttribute('type', 'text')

  await page.keyboard.press('Enter')
  await expect(showPassword).toBeFocused()
  await expect(password).toHaveAttribute('type', 'password')
  await expect(password).toHaveValue(PASSWORD)
  await expectNothingSent(page, loginPage)
})

test('is usable without sideways scroll on a screen 320px wide', async ({ page }) => {
  await page.setViewportSize(NARROWEST_VIEWPORT)
  const loginPage = await openLoginPage(page)
  const { email, password, showPassword, hidePassword, submit } = loginPage
  await expectUsable(page, [email, password, showPassword, submit])

  await submit.click()
  await expectErrorUnder(email, EMPTY_EMAIL_ERROR, password)
  await expectErrorUnder(password, EMPTY_PASSWORD_ERROR, submit)
  await expectUsable(page, [email, password, showPassword, submit])

  // The longest error of the page.
  await email.fill(INVALID_EMAIL)
  await email.press('Tab')
  await expectErrorUnder(email, INVALID_EMAIL_ERROR, password)
  await expectUsable(page, [email, password, showPassword, submit])

  // Both values are wider than their fields.
  await email.fill(`${'a'.repeat(60)}@example.com`)
  await password.fill(PASSWORD.repeat(5))
  await showPassword.click()
  await expectNoFieldError(loginPage)
  await expectUsable(page, [email, password, hidePassword, submit])
  await expectNothingSent(page, loginPage)
})
