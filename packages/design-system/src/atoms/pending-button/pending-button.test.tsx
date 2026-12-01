import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { FormEvent } from 'react'
import { expect, test, vi } from 'vitest'

import { PendingButton } from '@portflow/design-system/atoms/pending-button'

test('a pending button says it is unavailable and busy, and keeps its name', () => {
  render(<PendingButton pending>Save</PendingButton>)

  const button = screen.getByRole('button', { name: 'Save' })
  expect(button).toHaveAttribute('aria-disabled', 'true')
  expect(button).toHaveAttribute('aria-busy', 'true')
})

// A focused button that becomes `disabled` loses the focus to the page: a pending button
// stays focusable, so that a keyboard or screen-reader user keeps their place.
test('a button keeps the focus when it becomes pending', async () => {
  const user = userEvent.setup()
  const { rerender } = render(<PendingButton pending={false}>Save</PendingButton>)
  const button = screen.getByRole('button', { name: 'Save' })
  await user.tab()

  rerender(<PendingButton pending>Save</PendingButton>)

  expect(button).toBeEnabled()
  expect(button).toHaveFocus()
})

test('pressing a pending button does nothing, with the mouse or the keyboard', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn<() => void>()
  render(
    <PendingButton pending onClick={onClick}>
      Save
    </PendingButton>,
  )

  await user.click(screen.getByRole('button', { name: 'Save' }))
  await user.keyboard('{Enter}[Space]')

  expect(onClick).not.toHaveBeenCalled()
})

test('a pending submit button does not send its form again, nor does Enter in a field', async () => {
  const user = userEvent.setup()
  const onSubmit = vi.fn<(event: FormEvent<HTMLFormElement>) => void>((event) =>
    event.preventDefault(),
  )
  render(
    <form aria-label="Hold" onSubmit={onSubmit}>
      <input aria-label="Name" />
      <PendingButton type="submit" pending>
        Save
      </PendingButton>
    </form>,
  )

  await user.click(screen.getByRole('button', { name: 'Save' }))
  await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Hold 1{Enter}')

  expect(onSubmit).not.toHaveBeenCalled()
})

test('a button that is not pending calls its action when pressed', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn<() => void>()
  render(
    <PendingButton pending={false} onClick={onClick}>
      Save
    </PendingButton>,
  )

  await user.click(screen.getByRole('button', { name: 'Save' }))

  expect(onClick).toHaveBeenCalledOnce()
})

test('a button that is not pending can be pressed and is not busy', () => {
  render(<PendingButton pending={false}>Save</PendingButton>)

  const button = screen.getByRole('button', { name: 'Save' })
  expect(button).toBeEnabled()
  expect(button).not.toHaveAttribute('aria-disabled')
  expect(button).not.toHaveAttribute('aria-busy')
})

test('a button disabled for another reason stays disabled when it is not pending', () => {
  render(
    <PendingButton pending={false} disabled>
      Save
    </PendingButton>,
  )

  expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
})

test('a button disabled for another reason stays disabled while it is pending', () => {
  render(
    <PendingButton pending disabled>
      Save
    </PendingButton>,
  )

  expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
})

test('a pending button shows a spinner that assistive technologies do not read', () => {
  const { rerender } = render(<PendingButton pending>Save</PendingButton>)

  const spinner = screen.getByRole('button', { name: 'Save' }).querySelector('svg')
  expect(spinner).toHaveAttribute('aria-hidden', 'true')

  rerender(<PendingButton pending={false}>Save</PendingButton>)

  expect(screen.getByRole('button', { name: 'Save' }).querySelector('svg')).toBeNull()
})

// Opacity dims what an element draws, its focus ring included: a pending button keeps
// the focus, so it is dimmed only while it does not show it.
test('a pending button is dimmed, except while it shows the keyboard focus', () => {
  render(<PendingButton pending>Save</PendingButton>)

  const button = screen.getByRole('button', { name: 'Save' })
  expect(button).toHaveClass('aria-disabled:not-focus-visible:opacity-50')
  expect(button).not.toHaveClass('aria-disabled:opacity-50')
})
