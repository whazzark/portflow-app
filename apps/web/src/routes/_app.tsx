import { createFileRoute } from '@tanstack/react-router'

import { AppShell } from '@/shared/layout/app-shell'

/** The group of the screens of the application, in the frame they share. */
export const Route = createFileRoute('/_app')({
  component: AppShell,
})
