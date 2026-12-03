import { HttpResponse } from 'msw'

/** An entry of `errors` as the API sends it, with any code. */
type ProblemFieldError = Readonly<{ pointer: string; code: string }>

/** A response of the API that refuses a request (ADR 0015), with any code. */
export function problemResponse(
  status: number,
  code: string,
  errors?: ReadonlyArray<ProblemFieldError>,
) {
  return HttpResponse.json(
    { type: 'about:blank', title: 'Error', status, detail: 'For the developer', code, errors },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  )
}
