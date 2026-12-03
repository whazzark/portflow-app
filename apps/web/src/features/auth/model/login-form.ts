import { z } from 'zod'

import type { components } from '@portflow/contracts'

import { LOGIN_LABELS } from '../constants'

type LoginRequest = components['schemas']['LoginRequest']

// What a user email may be, as the API reads it (`UserEmail` of the API): the rule of the
// email fields of HTML, with two labels at least in the domain, in ASCII. The spaces around
// it do not count: `White_Space` is the set Rust trims, which `trim()` is not exactly.
const LOCAL_PART = "[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+"
const DOMAIN_LABEL = '[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?'
const USER_EMAIL = new RegExp(
  `^\\p{White_Space}*${LOCAL_PART}@${DOMAIN_LABEL}(?:\\.${DOMAIN_LABEL})+\\p{White_Space}*$`,
  'u',
)
const NOT_BLANK = /\P{White_Space}/u

/**
 * The login form, on the values the user types. It never refuses what the API accepts. It does
 * not check the lengths: the API responds to an over-long email or password as to a failed
 * login.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .regex(NOT_BLANK, { error: LOGIN_LABELS.emailRequired, abort: true })
    .regex(USER_EMAIL, LOGIN_LABELS.emailInvalid),
  // Exactly as typed: its spaces count.
  password: z.string().min(1, LOGIN_LABELS.passwordRequired),
})

export type LoginValues = z.input<typeof loginSchema>

/** The body of the login request. Both go as typed: the API reads the email in any spelling. */
export function toLoginBody({ email, password }: Readonly<LoginValues>): LoginRequest {
  return { email, password }
}

/** The field of the form a JSON Pointer of the body names. */
export function loginFieldOf(pointer: string): keyof LoginValues | undefined {
  switch (pointer) {
    case '/email':
      return 'email'
    case '/password':
      return 'password'
    default:
      return undefined
  }
}
