import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { renderApp } from '@/test/render-app'

import { LOGIN_LABELS } from './constants'

const LOGIN_PAGE_PATH = '/login'

async function openLoginPage() {
  const user = userEvent.setup()
  renderApp(LOGIN_PAGE_PATH)
  const email = await screen.findByRole('textbox', { name: LOGIN_LABELS.email })
  // The input has no role while it hides the password: it is found by its label.
  const password = screen.getByLabelText(LOGIN_LABELS.password)
  const submit = screen.getByRole('button', { name: LOGIN_LABELS.submit })

  return { user, email, password, submit }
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
