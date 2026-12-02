import { describe, expect, test } from 'vitest'

import { LOGIN_LABELS } from '../constants'
import { loginFieldOf, loginSchema, type LoginValues, toLoginBody } from './login-form'

const VALID: LoginValues = { email: 'ada@example.com', password: 'correct-horse' }

/** The error of each refused field, as the form shows it: the first one. */
function errorsOf(values: Readonly<Partial<LoginValues>>) {
  const errors: Record<string, string> = {}
  const { error } = loginSchema.safeParse({ ...VALID, ...values })
  for (const { path, message } of error?.issues ?? []) {
    errors[String(path[0])] ??= message
  }

  return errors
}

// The form never refuses an email the API accepts, and spares a request for the ones it would
// refuse. Each list starts with the cases of the tests of the API
// (`apps/api/crates/domain/src/users/user_email.rs`). The ones after "Not in the tests of the
// API" come from reading its rule: no test of the API fails if it changes on them.
describe('the email of the login form', () => {
  test.each([
    'ada@example.com',
    'Ada@Example.COM',
    'ada.lovelace+port@mail.example.com',
    "o'brien_1@example-port.com",
    'a@b.co',
    `${'a'.repeat(242)}@example.com`,
    // Not in the tests of the API.
    // Every symbol the API takes before the `@`, dots anywhere included.
    ".!#$%&'*+/=?^_`{|}~-@example.com",
    '..ada..@example.com',
    // Labels of digits, of one character, with dashes inside, and of 63 characters.
    'ada@1.2',
    'ada@a--b.example',
    `ada@${'a'.repeat(63)}.com`,
  ])('is accepted when the API accepts it: %s', (email) => {
    expect(errorsOf({ email })).toEqual({})
  })

  test.each([
    { around: 'spaces', email: '  ada@example.com ' },
    { around: 'many spaces', email: `${' '.repeat(300)}ada@example.com` },
    // Not in the tests of the API.
    { around: 'a tab and a line break', email: '\tada@example.com\n' },
    { around: 'a space that does not break', email: '\u00a0ada@example.com' },
    // A space for Rust, not for `String.prototype.trim`.
    { around: 'a next line character', email: 'ada@example.com\u0085' },
  ])('is accepted with $around around it, as the API does', ({ email }) => {
    expect(errorsOf({ email })).toEqual({})
  })

  // The API gives an over-long email the failed-login outcome, not a malformed one.
  test('is left to the API when it is too long', () => {
    expect(errorsOf({ email: `${'a'.repeat(243)}@example.com` })).toEqual({})
  })

  // The last one is not in the tests of the API.
  test.each(['', '   ', '\u0085'])('is asked for when it is empty: "%s"', (email) => {
    expect(errorsOf({ email })).toEqual({ email: LOGIN_LABELS.emailRequired })
  })

  test.each([
    'ada.example.com',
    'ada @example.com',
    'ada@exam ple.com',
    '@example.com',
    'ada@',
    'ada@example',
    'ada@.com',
    'ada@example..com',
    'ada@-example.com',
    'ada@example-.com',
    'ada@example.com.',
    'ada@port@example.com',
    'ada@example_port.com',
    'ada\n@example.com',
    // Not in the tests of the API.
    `ada@${'a'.repeat(64)}.com`,
    // Letters outside ASCII, the Kelvin sign included, which a regular expression that
    // ignores the case can take for a K.
    'adà@example.com',
    'ada@exämple.com',
    '\u212aada@example.com',
    // A space for `String.prototype.trim`, not for Rust.
    '\ufeffada@example.com',
  ])('is refused when the API refuses it: %s', (email) => {
    expect(errorsOf({ email })).toEqual({ email: LOGIN_LABELS.emailInvalid })
  })
})

describe('the password of the login form', () => {
  test('is asked for when it is empty', () => {
    expect(errorsOf({ password: '' })).toEqual({ password: LOGIN_LABELS.passwordRequired })
  })

  // Its spaces count, and an over-long one is left to the API, as an over-long email.
  test.each([' ', ' correct-horse ', 'a'.repeat(1025)])(
    'is accepted as typed: "%s"',
    (password) => {
      expect(errorsOf({ password })).toEqual({})
    },
  )

  test('is asked for along with the email', () => {
    expect(errorsOf({ email: '', password: '' })).toEqual({
      email: LOGIN_LABELS.emailRequired,
      password: LOGIN_LABELS.passwordRequired,
    })
  })
})

describe('the request of the login form', () => {
  test('carries the email and the password as they were typed', () => {
    expect(toLoginBody({ email: ' Ada@example.com ', password: ' correct-horse ' })).toEqual({
      email: ' Ada@example.com ',
      password: ' correct-horse ',
    })
  })

  test('has one field of the form per pointer of its body', () => {
    expect(loginFieldOf('/email')).toBe('email')
    expect(loginFieldOf('/password')).toBe('password')
  })

  test('has no field for another pointer', () => {
    expect(loginFieldOf('/role')).toBeUndefined()
    expect(loginFieldOf('')).toBeUndefined()
  })
})
