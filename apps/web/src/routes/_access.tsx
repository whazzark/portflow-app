import { createFileRoute } from '@tanstack/react-router'

import { AccessShell, AccessShellNotFound } from '@/shared/layout/access-shell'

/** The group of the access screens, in the frame they share. */
export const Route = createFileRoute('/_access')({
  component: AccessShell,
  notFoundComponent: AccessShellNotFound,
})
