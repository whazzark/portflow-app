import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Badge } from '@portflow/design-system/atoms/badge'

test('a badge says its status in words and takes no keyboard focus', async () => {
  render(<Badge variant="success">Discharged</Badge>)

  expect(screen.getByText('Discharged')).toBeVisible()
  await userEvent.tab()
  expect(document.body).toHaveFocus()
})

const VARIANTS = [
  'default',
  'secondary',
  'destructive',
  'success',
  'warning',
  'info',
  'outline',
] as const

test.each(VARIANTS)('a %s badge is never a link: nothing changes on hover or focus', (variant) => {
  render(<Badge variant={variant}>Status</Badge>)

  const badge = screen.getByText('Status')
  expect(badge.tagName).toBe('SPAN')
  for (const effect of ['hover:', 'focus-visible:', '[a&]', 'transition', 'underline']) {
    expect(badge.className).not.toContain(effect)
  }
})

test('a badge is a status, not a field: it draws no invalid state', () => {
  render(<Badge aria-invalid>Status</Badge>)

  expect(screen.getByText('Status').className).not.toContain('aria-invalid:')
})

test.each(['success', 'warning', 'info'] as const)(
  'a %s badge is filled with its state colour and writes in its text colour',
  (state) => {
    render(<Badge variant={state}>Status</Badge>)

    const badge = screen.getByText('Status')
    expect(badge).toHaveAttribute('data-variant', state)
    expect(badge).toHaveClass(`bg-${state}`, `text-${state}-foreground`)
  },
)

test('a badge takes the type and the corners of its role, not a step of a scale', () => {
  render(<Badge>Active</Badge>)

  const badge = screen.getByText('Active')
  expect(badge).toHaveClass('text-badge', 'rounded-pill')
  for (const raw of ['text-xs', 'font-medium', 'rounded-full']) {
    expect(badge).not.toHaveClass(raw)
  }
})

test('a badge with no variant is a neutral status', () => {
  render(<Badge>Planned</Badge>)

  const badge = screen.getByText('Planned')
  expect(badge).toHaveAttribute('data-variant', 'secondary')
  expect(badge).toHaveClass('bg-secondary', 'text-secondary-foreground')
})
