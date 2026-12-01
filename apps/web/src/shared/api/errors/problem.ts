import type { components } from '@portflow/contracts'

/** The body of every error the API returns (RFC 9457, ADR 0015). */
export type Problem = components['schemas']['Problem']
export type ProblemCode = components['schemas']['ProblemCode']
export type FieldErrorCode = components['schemas']['FieldErrorCode']
