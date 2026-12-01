import { FIELD_ERROR_LABELS, PROBLEM_LABELS, UNKNOWN_FIELD_ERROR_LABEL } from '../constants'
import { ApiError, type ApiFieldError } from './api-error'
import type { FieldErrorCode, ProblemCode } from './problem'

/** The error that `openapi-fetch` returned, as an `ApiError`. */
export function toApiError(error: unknown): ApiError {
  if (!hasCode(error)) {
    return new ApiError(null)
  }
  if (isProblemCode(error.code)) {
    return new ApiError(error.code, { fieldErrors: readFieldErrors(error) })
  }

  return new ApiError(null, { refused: true })
}

// The `errors` member of a problem; an entry that is not a field error is dropped.
function readFieldErrors(problem: object): ApiFieldError[] {
  if (!('errors' in problem) || !Array.isArray(problem.errors)) {
    return []
  }

  return problem.errors.filter(isFieldError).map(({ pointer, code }) => ({
    pointer,
    label: isFieldErrorCode(code) ? FIELD_ERROR_LABELS[code] : UNKNOWN_FIELD_ERROR_LABEL,
  }))
}

/** An entry of the `errors` member of a problem, with a code this build may not know. */
type ProblemFieldError = { pointer: string; code: string }

function isFieldError(value: unknown): value is ProblemFieldError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'pointer' in value &&
    typeof value.pointer === 'string' &&
    'code' in value &&
    typeof value.code === 'string'
  )
}

function isFieldErrorCode(code: string): code is FieldErrorCode {
  return Object.hasOwn(FIELD_ERROR_LABELS, code)
}

/** An error body that carries a `code`, known to this build or not. */
type ErrorWithCode = { code: string }

function hasCode(value: unknown): value is ErrorWithCode {
  return (
    typeof value === 'object' && value !== null && 'code' in value && typeof value.code === 'string'
  )
}

function isProblemCode(code: string): code is ProblemCode {
  return Object.hasOwn(PROBLEM_LABELS, code)
}
