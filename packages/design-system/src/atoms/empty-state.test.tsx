import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from '@portflow/design-system/atoms/empty-state'

test('the empty state names what is missing and offers its action', () => {
  render(
    <EmptyState>
      <EmptyStateTitle>No vessel yet</EmptyStateTitle>
      <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
      <EmptyStateActions>
        <Button>Announce a vessel</Button>
      </EmptyStateActions>
    </EmptyState>,
  )

  expect(screen.getByRole('region', { name: 'No vessel yet' })).toBeVisible()
  expect(screen.getByRole('heading', { name: 'No vessel yet' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'Announce a vessel' })).toBeVisible()
})

test('the empty state is a region named by its title', () => {
  render(
    <EmptyState>
      <EmptyStateTitle>No vessel yet</EmptyStateTitle>
    </EmptyState>,
  )

  const region = screen.getByRole('region', { name: 'No vessel yet' })
  const title = screen.getByRole('heading', { name: 'No vessel yet' })

  expect(region).toHaveAttribute('aria-labelledby', title.id)
})

test('a title with its own id names the empty state by that id', () => {
  render(
    <EmptyState>
      <EmptyStateTitle id="vessels-empty-title">No vessel yet</EmptyStateTitle>
    </EmptyState>,
  )

  expect(screen.getByRole('region', { name: 'No vessel yet' })).toHaveAttribute(
    'aria-labelledby',
    'vessels-empty-title',
  )
})

test('the name a caller gives an empty state wins over its title', () => {
  render(
    <>
      <h2 id="vessels-heading">Vessels</h2>
      <EmptyState aria-labelledby="vessels-heading">
        <EmptyStateTitle>No vessel yet</EmptyStateTitle>
      </EmptyState>
    </>,
  )

  expect(screen.getByRole('region', { name: 'Vessels' })).toBeVisible()
})

test('an empty state without a title points to no missing name', () => {
  const { container } = render(
    <EmptyState>
      <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
    </EmptyState>,
  )

  expect(container.querySelector('section')).not.toHaveAttribute('aria-labelledby')
})

test('the empty state takes the radius of a card, its title and description their type roles', () => {
  render(
    <EmptyState>
      <EmptyStateTitle>No vessel yet</EmptyStateTitle>
      <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
    </EmptyState>,
  )

  const region = screen.getByRole('region', { name: 'No vessel yet' })
  const title = screen.getByRole('heading', { level: 2, name: 'No vessel yet' })
  const description = screen.getByText('Vessels appear here once announced.')

  expect(region).toHaveClass('rounded-card', 'border-dashed', 'border-border-strong')
  expect(region).not.toHaveClass('rounded-lg')
  expect(title).toHaveClass('text-section-title')
  expect(title).not.toHaveClass('text-lg', 'font-semibold')
  expect(description).toHaveClass('text-body', 'text-text-muted')
  expect(description).not.toHaveClass('text-sm')
})

// A filter value or an identifier can be one long word: it wraps inside the empty state
// instead of running out of it at a phone width. `anywhere`, not `break-word`: the parts
// are sized to their content (`items-center`), and only `anywhere` lowers that size.
test('the title and description of an empty state break a word longer than their width', () => {
  render(
    <EmptyState>
      <EmptyStateTitle>No vessel matches</EmptyStateTitle>
      <EmptyStateDescription>Nothing found for this search.</EmptyStateDescription>
    </EmptyState>,
  )

  expect(screen.getByRole('heading', { name: 'No vessel matches' })).toHaveClass('wrap-anywhere')
  expect(screen.getByText('Nothing found for this search.')).toHaveClass('wrap-anywhere')
})

// Inside a section that has its own h2, the title of an empty state is an h3.
test('the title of an empty state renders the heading a caller gives it', () => {
  render(
    <EmptyState>
      <EmptyStateTitle asChild>
        <h3>No vessel yet</h3>
      </EmptyStateTitle>
    </EmptyState>,
  )

  const title = screen.getByRole('heading', { level: 3, name: 'No vessel yet' })

  expect(title).toHaveClass('text-section-title', 'wrap-anywhere')
  expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  expect(screen.getByRole('region', { name: 'No vessel yet' })).toBeVisible()
})

test('the heading given with asChild names the empty state by its own id', () => {
  render(
    <EmptyState>
      <EmptyStateTitle asChild>
        <h3 id="shift-empty-title">No downtime on this shift</h3>
      </EmptyStateTitle>
    </EmptyState>,
  )

  expect(screen.getByRole('heading', { level: 3 })).toHaveAttribute('id', 'shift-empty-title')
  expect(screen.getByRole('region', { name: 'No downtime on this shift' })).toHaveAttribute(
    'aria-labelledby',
    'shift-empty-title',
  )
})

// Inside a card or a table, the surface is already the box: a second border would nest.
test('a plain empty state draws no box, for inside a surface', () => {
  render(
    <EmptyState variant="plain">
      <EmptyStateTitle>No vessel yet</EmptyStateTitle>
    </EmptyState>,
  )

  const region = screen.getByRole('region', { name: 'No vessel yet' })

  expect(region).toHaveAttribute('data-variant', 'plain')
  expect(region).not.toHaveClass('border', 'border-dashed', 'border-border-strong', 'rounded-card')
})

test('an empty state is a dashed box on the page by default', () => {
  render(
    <EmptyState>
      <EmptyStateTitle>No vessel yet</EmptyStateTitle>
    </EmptyState>,
  )

  const region = screen.getByRole('region', { name: 'No vessel yet' })

  expect(region).toHaveAttribute('data-variant', 'default')
  expect(region).toHaveClass('rounded-card', 'border', 'border-dashed', 'border-border-strong')
})

// Less padding at a phone width, where the width is short; the full one from 640px.
test('an empty state pads less at a phone width', () => {
  render(
    <>
      <EmptyState>
        <EmptyStateTitle>No vessel yet</EmptyStateTitle>
      </EmptyState>
      <EmptyState variant="plain">
        <EmptyStateTitle>No rotation yet</EmptyStateTitle>
      </EmptyState>
    </>,
  )

  for (const name of ['No vessel yet', 'No rotation yet']) {
    const region = screen.getByRole('region', { name })

    expect(region).toHaveClass('p-4', 'sm:p-6')
    expect(region).not.toHaveClass('p-6')
  }
})

// 8px between the title and its description; the actions stand 8px further apart.
test('an empty state keeps its title close to its description and its actions apart', () => {
  render(
    <EmptyState>
      <EmptyStateTitle>No vessel yet</EmptyStateTitle>
      <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
      <EmptyStateActions>
        <Button>Announce a vessel</Button>
      </EmptyStateActions>
    </EmptyState>,
  )

  const region = screen.getByRole('region', { name: 'No vessel yet' })
  const actions = screen.getByRole('button', { name: 'Announce a vessel' }).parentElement

  expect(region).toHaveClass('gap-2')
  expect(region).not.toHaveClass('gap-3')
  expect(actions).toHaveClass('mt-2')
})

// On a wide screen, a line of the description stays short enough to read.
test('the description of an empty state keeps a readable line length', () => {
  render(
    <EmptyState>
      <EmptyStateTitle>No vessel yet</EmptyStateTitle>
      <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
    </EmptyState>,
  )

  expect(screen.getByText('Vessels appear here once announced.')).toHaveClass('max-w-prose')
})

test('an empty state centres its title, description and actions', () => {
  render(
    <EmptyState>
      <EmptyStateTitle>No vessel yet</EmptyStateTitle>
      <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
      <EmptyStateActions>
        <Button>Announce a vessel</Button>
      </EmptyStateActions>
    </EmptyState>,
  )

  const region = screen.getByRole('region', { name: 'No vessel yet' })
  const actions = screen.getByRole('button', { name: 'Announce a vessel' }).parentElement

  expect(region).toHaveClass('items-center', 'text-center')
  expect(region).not.toHaveClass('items-start')
  expect(actions).toHaveClass('justify-center')
})
