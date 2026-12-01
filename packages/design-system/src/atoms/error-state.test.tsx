import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  ErrorState,
  ErrorStateActions,
  ErrorStateMessage,
  ErrorStateTitle,
} from '@portflow/design-system/atoms/error-state'

test('the error state is an alert whose retry is reached with the keyboard', async () => {
  const retry = vi.fn<() => void>()
  render(
    <ErrorState>
      <ErrorStateMessage>The service cannot be reached.</ErrorStateMessage>
      <ErrorStateActions>
        <Button onClick={retry}>Try again</Button>
      </ErrorStateActions>
    </ErrorState>,
  )

  expect(screen.getByRole('alert')).toHaveTextContent('The service cannot be reached.')
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  expect(retry).toHaveBeenCalledOnce()
})

test('the error state takes the radius of a card, its message the body type role', () => {
  render(
    <ErrorState>
      <ErrorStateMessage>The vessels cannot be read.</ErrorStateMessage>
    </ErrorState>,
  )

  const alert = screen.getByRole('alert')
  const message = screen.getByText('The vessels cannot be read.')

  expect(alert).toHaveClass('rounded-card', 'border', 'border-danger', 'bg-surface')
  expect(alert).not.toHaveClass('rounded-lg')
  expect(message).toHaveClass('text-body', 'text-text')
})

// An identifier in a message can be one long word: it wraps inside the error state
// instead of running out of it at a phone width. `anywhere`, not `break-word`: the parts
// are sized to their content (`items-center`), and only `anywhere` lowers that size.
test('the message of an error state breaks a word longer than its width', () => {
  render(
    <ErrorState>
      <ErrorStateMessage>The rotation cannot be read.</ErrorStateMessage>
    </ErrorState>,
  )

  expect(screen.getByText('The rotation cannot be read.')).toHaveClass('wrap-anywhere')
})

test('an error state with a title is an alert named by its title', () => {
  render(
    <ErrorState>
      <ErrorStateTitle>The vessels cannot be read</ErrorStateTitle>
      <ErrorStateMessage>The service cannot be reached.</ErrorStateMessage>
    </ErrorState>,
  )

  const alert = screen.getByRole('alert', { name: 'The vessels cannot be read' })
  const title = screen.getByRole('heading', { level: 2, name: 'The vessels cannot be read' })

  expect(alert).toHaveAttribute('aria-labelledby', title.id)
  expect(title).toHaveClass('text-section-title', 'wrap-anywhere')
})

// The error of a route shows a message and a retry, with no title: the alert stays
// unnamed, its text read out as it appears.
test('an error state without a title points to no missing name', () => {
  render(
    <ErrorState>
      <ErrorStateMessage>The service cannot be reached.</ErrorStateMessage>
    </ErrorState>,
  )

  expect(screen.getByRole('alert')).not.toHaveAttribute('aria-labelledby')
})

test('a title with its own id names the error state by that id', () => {
  render(
    <ErrorState>
      <ErrorStateTitle id="vessels-error-title">The vessels cannot be read</ErrorStateTitle>
    </ErrorState>,
  )

  expect(screen.getByRole('alert', { name: 'The vessels cannot be read' })).toHaveAttribute(
    'aria-labelledby',
    'vessels-error-title',
  )
})

test('the name a caller gives an error state wins over its title', () => {
  render(
    <>
      <h2 id="vessels-heading">Vessels</h2>
      <ErrorState aria-labelledby="vessels-heading">
        <ErrorStateTitle>The vessels cannot be read</ErrorStateTitle>
      </ErrorState>
    </>,
  )

  expect(screen.getByRole('alert', { name: 'Vessels' })).toBeVisible()
})

// Inside a section that has its own h2, the title of an error state is an h3.
test('the title of an error state renders the heading a caller gives it', () => {
  render(
    <ErrorState>
      <ErrorStateTitle asChild>
        <h3 id="shift-error-title">The downtimes cannot be read</h3>
      </ErrorStateTitle>
    </ErrorState>,
  )

  const title = screen.getByRole('heading', { level: 3, name: 'The downtimes cannot be read' })

  expect(title).toHaveClass('text-section-title', 'wrap-anywhere')
  expect(title).toHaveAttribute('id', 'shift-error-title')
  expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  expect(screen.getByRole('alert', { name: 'The downtimes cannot be read' })).toHaveAttribute(
    'aria-labelledby',
    'shift-error-title',
  )
})

// Inside a card or a table, the surface is already the box: a second border would nest.
test('a plain error state draws no box, for inside a surface', () => {
  render(
    <ErrorState variant="plain">
      <ErrorStateMessage>The weighings cannot be read.</ErrorStateMessage>
    </ErrorState>,
  )

  const alert = screen.getByRole('alert')

  expect(alert).toHaveAttribute('data-variant', 'plain')
  expect(alert).not.toHaveClass('border', 'border-danger', 'bg-surface', 'rounded-card')
})

test('an error state is a box bordered in danger on the page by default', () => {
  render(
    <ErrorState>
      <ErrorStateMessage>The weighings cannot be read.</ErrorStateMessage>
    </ErrorState>,
  )

  const alert = screen.getByRole('alert')

  expect(alert).toHaveAttribute('data-variant', 'default')
  expect(alert).toHaveClass('rounded-card', 'border', 'border-danger', 'bg-surface')
})

// Less padding at a phone width, where the width is short; the full one from 640px.
test('an error state pads less at a phone width', () => {
  render(
    <>
      <ErrorState>
        <ErrorStateTitle>The vessels cannot be read</ErrorStateTitle>
      </ErrorState>
      <ErrorState variant="plain">
        <ErrorStateTitle>The rotations cannot be read</ErrorStateTitle>
      </ErrorState>
    </>,
  )

  for (const name of ['The vessels cannot be read', 'The rotations cannot be read']) {
    const alert = screen.getByRole('alert', { name })

    expect(alert).toHaveClass('p-4', 'sm:p-6')
    expect(alert).not.toHaveClass('p-6')
  }
})

// 8px between the title and its message; the actions stand 8px further apart.
test('an error state keeps its title close to its message and its actions apart', () => {
  render(
    <ErrorState>
      <ErrorStateTitle>The vessels cannot be read</ErrorStateTitle>
      <ErrorStateMessage>The service cannot be reached.</ErrorStateMessage>
      <ErrorStateActions>
        <Button>Try again</Button>
      </ErrorStateActions>
    </ErrorState>,
  )

  const alert = screen.getByRole('alert', { name: 'The vessels cannot be read' })
  const actions = screen.getByRole('button', { name: 'Try again' }).parentElement

  expect(alert).toHaveClass('gap-2')
  expect(alert).not.toHaveClass('gap-3')
  expect(actions).toHaveClass('mt-2')
})

// On a wide screen, a line of the message stays short enough to read.
test('the message of an error state keeps a readable line length', () => {
  render(
    <ErrorState>
      <ErrorStateMessage>The service cannot be reached.</ErrorStateMessage>
    </ErrorState>,
  )

  expect(screen.getByText('The service cannot be reached.')).toHaveClass('max-w-prose')
})

test('an error state centres its title, message and actions, as an empty state does', () => {
  render(
    <ErrorState>
      <ErrorStateTitle>The vessels cannot be read</ErrorStateTitle>
      <ErrorStateMessage>The service cannot be reached.</ErrorStateMessage>
      <ErrorStateActions>
        <Button>Try again</Button>
      </ErrorStateActions>
    </ErrorState>,
  )

  const alert = screen.getByRole('alert', { name: 'The vessels cannot be read' })
  const actions = screen.getByRole('button', { name: 'Try again' }).parentElement

  expect(alert).toHaveClass('items-center', 'text-center')
  expect(alert).not.toHaveClass('items-start')
  expect(actions).toHaveClass('justify-center')
})
