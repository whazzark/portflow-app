import { createFileRoute } from '@tanstack/react-router'

import { LOGIN_LABELS } from '@/features/auth/constants'
import { LoginPage } from '@/features/auth/login-page'

export const Route = createFileRoute('/_access/login')({
  staticData: { title: LOGIN_LABELS.title, description: LOGIN_LABELS.description },
  component: LoginPage,
})
