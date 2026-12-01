import { render, screen, waitForElementToBeRemoved, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { act } from 'react'
import { expect, test, vi } from 'vitest'

import { Toaster } from '@portflow/design-system/atoms/sonner'
import {
  showErrorToast,
  showInfoToast,
  showNeutralToast,
  showSuccessToast,
  showUndoToast,
  showWarningToast,
} from '@portflow/design-system/atoms/toasts'

test('a success toast says what was done', async () => {
  render(<Toaster />)

  act(() => {
    showSuccessToast('Vessel announced')
  })

  expect(await screen.findByText('Vessel announced')).toBeVisible()
  expect(screen.getByText('Vessel announced').closest('[data-sonner-toast]')).toHaveAttribute(
    'data-type',
    'success',
  )
})

test('an error toast says what went wrong', async () => {
  render(<Toaster />)

  act(() => {
    showErrorToast('The service cannot be reached.')
  })

  expect(await screen.findByText('The service cannot be reached.')).toBeVisible()
  expect(
    screen.getByText('The service cannot be reached.').closest('[data-sonner-toast]'),
  ).toHaveAttribute('data-type', 'error')
})

test('an info toast gives a piece of information', async () => {
  render(<Toaster />)

  act(() => {
    showInfoToast('Weighing area 2 is unavailable from 14:00.')
  })

  expect(await screen.findByText('Weighing area 2 is unavailable from 14:00.')).toBeVisible()
  expect(
    screen.getByText('Weighing area 2 is unavailable from 14:00.').closest('[data-sonner-toast]'),
  ).toHaveAttribute('data-type', 'info')
})

test('a warning toast tells what needs attention', async () => {
  render(<Toaster />)

  act(() => {
    showWarningToast('Hold 2 is almost full.')
  })

  expect(await screen.findByText('Hold 2 is almost full.')).toBeVisible()
  expect(screen.getByText('Hold 2 is almost full.').closest('[data-sonner-toast]')).toHaveAttribute(
    'data-type',
    'warning',
  )
})

test('a neutral toast has no state and no action', async () => {
  render(<Toaster />)

  act(() => {
    showNeutralToast('Export started')
  })

  const item = (await screen.findByText('Export started')).closest<HTMLElement>(
    '[data-sonner-toast]',
  )
  // Sonner colours a toast by its type: a neutral one has none of the states.
  expect(['success', 'error', 'warning', 'info']).not.toContain(item?.dataset.type)
  expect(item?.querySelector('[data-button]')).toBeNull()
})

test('the undo toast says what was done and is undone with the keyboard', async () => {
  const onUndo = vi.fn<() => void>()
  render(<Toaster />)

  act(() => {
    showUndoToast({ message: 'Weighing deleted', undoLabel: 'Undo', onUndo })
  })

  const message = await screen.findByText('Weighing deleted')
  expect(message).toBeVisible()
  const item = within(message.closest<HTMLElement>('[data-sonner-toast]') ?? document.body)
  // The first Tab reaches the toast itself, the second its close button on its corner,
  // the third its action.
  await userEvent.tab()
  await userEvent.tab()
  expect(item.getByRole('button', { name: 'Close toast' })).toHaveFocus()
  await userEvent.tab()
  expect(item.getByRole('button', { name: 'Undo' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  expect(onUndo).toHaveBeenCalledOnce()
})

// ADR 0021: a success and an error stay the same time, the default of sonner.
test('a success and an error toast leave after the same time', async () => {
  vi.useFakeTimers()
  try {
    render(<Toaster />)

    act(() => {
      showSuccessToast('Vessel berthed')
      showErrorToast('The service cannot be reached again.')
    })
    // Sonner hands a toast to its list on the next tick.
    act(() => {
      vi.advanceTimersByTime(0)
    })

    expect(screen.getByText('Vessel berthed')).toBeInTheDocument()
    expect(screen.getByText('The service cannot be reached again.')).toBeInTheDocument()

    // Sonner's default time is 4s, then the toast leaves with a short animation.
    act(() => {
      vi.advanceTimersByTime(3_900)
    })
    expect(screen.getByText('Vessel berthed')).toBeInTheDocument()
    expect(screen.getByText('The service cannot be reached again.')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(screen.queryByText('Vessel berthed')).not.toBeInTheDocument()
    expect(screen.queryByText('The service cannot be reached again.')).not.toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})

// The undo toast offers its action twice as long as a success or an error stays.
test('the undo toast stays 8 seconds', async () => {
  vi.useFakeTimers()
  try {
    render(<Toaster />)

    act(() => {
      showUndoToast({ message: 'Weighing removed', undoLabel: 'Undo', onUndo: () => {} })
    })
    act(() => {
      vi.advanceTimersByTime(0)
    })

    act(() => {
      vi.advanceTimersByTime(7_900)
    })
    expect(screen.getByText('Weighing removed')).toBeInTheDocument()

    // Then it leaves with a short animation.
    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(screen.queryByText('Weighing removed')).not.toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})

// Every toast can be closed before its time, with the pointer or the keyboard.
test.each([
  ['showNeutralToast', () => showNeutralToast('Export started'), 'Export started'],
  [
    'showUndoToast',
    () => showUndoToast({ message: 'Weighing deleted', undoLabel: 'Undo', onUndo: () => {} }),
    'Weighing deleted',
  ],
  ['showSuccessToast', () => showSuccessToast('Vessel announced'), 'Vessel announced'],
  [
    'showErrorToast',
    () => showErrorToast('The service cannot be reached.'),
    'The service cannot be reached.',
  ],
  [
    'showInfoToast',
    () => showInfoToast('Weighing area 2 is unavailable from 14:00.'),
    'Weighing area 2 is unavailable from 14:00.',
  ],
  ['showWarningToast', () => showWarningToast('Hold 2 is almost full.'), 'Hold 2 is almost full.'],
])('the toast of %s closes with its close button', async (_helper, show, message) => {
  const user = userEvent.setup()
  render(<Toaster />)

  act(() => {
    show()
  })

  const item = (await screen.findByText(message)).closest<HTMLElement>('[data-sonner-toast]')
  const close = within(item ?? document.body).getByRole('button', { name: 'Close toast' })
  close.focus()
  await user.keyboard('{Enter}')

  await waitForElementToBeRemoved(() => screen.queryByText(message))
  expect(screen.queryByText(message)).not.toBeInTheDocument()
})
