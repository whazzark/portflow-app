import { PROBLEM_LABELS, REFUSED_LABEL, UNREACHABLE_LABEL } from '../constants'
import type { ProblemCode } from './problem'

/** A field of the request body the API refused (ADR 0021). */
export type ApiFieldError = {
  /** A JSON Pointer into the body of the request, such as `/tonnage`. */
  pointer: string
  /** The text to show under the field. */
  label: string
}

type ApiErrorOptions = ErrorOptions & {
  /** The API returned a problem, with a code this build does not know. */
  refused?: boolean
  /** The fields of the request body the problem names. */
  fieldErrors?: ReadonlyArray<ApiFieldError>
}

/**
 * What a read throws when the API returns an error. `code` is `null` when the response
 * is not a problem this build knows: no network, a proxy that responded in its place,
 * or a code of a newer API (`refused`).
 */
export class ApiError extends Error {
  readonly code: ProblemCode | null
  readonly refused: boolean
  /** The fields of the request body the API refused; empty when it names none. */
  readonly fieldErrors: ReadonlyArray<ApiFieldError>

  constructor(
    code: ProblemCode | null,
    { refused = false, fieldErrors = [], ...options }: ApiErrorOptions = {},
  ) {
    super(code ?? (refused ? 'REFUSED' : 'UNREACHABLE'), options)
    this.name = 'ApiError'
    this.code = code
    this.refused = refused
    this.fieldErrors = fieldErrors
  }

  /** The text to show to the user. */
  get label(): string {
    if (this.code !== null) {
      return PROBLEM_LABELS[this.code]
    }

    return this.refused ? REFUSED_LABEL : UNREACHABLE_LABEL
  }
}

// The error of a query is any `Error`, never only an `ApiError`: a read throws an
// `ApiError` when the API returns an error or cannot be reached (see `unwrap`), a
// `ZodError` when the response does not match its schema, and TanStack Query throws
// an `Error` of its own when a read resolves without data. Narrow it with
// `instanceof ApiError` before reading `label` or `code`.
declare module '@tanstack/react-query' {
  // Module augmentation merges declarations, which only an interface does.
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface Register {
    defaultError: Error
  }
}
