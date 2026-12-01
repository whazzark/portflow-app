import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@portflow/design-system/atoms/breadcrumb'

function Trail() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#discharges">Discharges</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Northern Gull</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

test('a breadcrumb is a named navigation: links to the pages above, then the page itself', () => {
  render(<Trail />)

  const navigation = screen.getByRole('navigation', { name: 'Breadcrumb' })
  expect(navigation).toContainElement(screen.getByRole('link', { name: 'Discharges' }))
  const page = screen.getByText('Northern Gull')
  expect(page).toHaveAttribute('aria-current', 'page')
  expect(page).not.toHaveAttribute('role')
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
})

test('a link of a breadcrumb draws the focus ring at the width of the token', () => {
  render(<Trail />)

  const link = screen.getByRole('link', { name: 'Discharges' })
  expect(link).toHaveClass('focus-visible:ring-focus', 'focus-visible:ring-ring', 'rounded-item')
  expect(link.className).not.toMatch(/ring-2/)
})

test('a breadcrumb takes the body text, its pages above in muted text', () => {
  render(<Trail />)

  expect(screen.getByRole('list')).toHaveClass('text-body', 'text-text-muted')
  expect(screen.getByText('Northern Gull')).toHaveClass('text-text')
})

// Unscoped, `outline-hidden` outlines every link in forced colours, focused or not.
test('only the focused link of a breadcrumb is outlined in forced colours', () => {
  render(<Trail />)

  const link = screen.getByRole('link', { name: 'Discharges' })
  expect(link).toHaveClass('outline-none', 'focus-visible:outline-hidden')
  expect(link).not.toHaveClass('outline-hidden')
})
