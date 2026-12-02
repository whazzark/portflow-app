import { ENV_FILE } from '../constants.ts'

// The first organization admin, created by the seed script when the suite starts the
// application (#204). The variables come from the environment or from `.env`, which
// `constants.ts` loads, and have no default value: no password is in the repository.

export type OrganizationAdmin = Readonly<{
  email: string
  firstName: string
  lastName: string
  password: string
}>

const VARIABLES = {
  email: 'SEED_ORGANIZATION_ADMIN_EMAIL',
  firstName: 'SEED_ORGANIZATION_ADMIN_FIRST_NAME',
  lastName: 'SEED_ORGANIZATION_ADMIN_LAST_NAME',
  password: 'SEED_ORGANIZATION_ADMIN_PASSWORD',
} as const

/** Fails with the names of the missing variables, and never with a value. */
export function readOrganizationAdmin(): OrganizationAdmin {
  const missing = Object.values(VARIABLES).filter((name) => !process.env[name]?.trim())

  if (missing.length > 0) {
    throw new Error(
      `The end-to-end suite needs the first organization admin. Set these variables in the environment or in ${ENV_FILE} (see .env.example): ${missing.join(', ')}`,
    )
  }

  return {
    email: process.env[VARIABLES.email] ?? '',
    firstName: process.env[VARIABLES.firstName] ?? '',
    lastName: process.env[VARIABLES.lastName] ?? '',
    password: process.env[VARIABLES.password] ?? '',
  }
}
