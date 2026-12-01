import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { act } from 'react'
import { toast } from 'sonner'
import { expect, test, vi } from 'vitest'

import { Toaster } from '@portflow/design-system/atoms/sonner'
import {
  showErrorToast,
  showInfoToast,
  showSuccessToast,
  showUndoToast,
} from '@portflow/design-system/atoms/toasts'

test('options given to the toaster keep the classes of its toasts and of their action', async () => {
  render(<Toaster toastOptions={{ duration: 60_000 }} />)

  act(() => {
    showUndoToast({ message: 'Hold closed', undoLabel: 'Undo', onUndo: () => {} })
  })

  expect(await screen.findByRole('button', { name: 'Undo' })).toHaveClass('h-control!')
  expect(screen.getByText('Hold closed').closest('[data-sonner-toast]')).toHaveClass(
    'focus-visible:ring-ring!',
  )
})

test('a style given to the toaster keeps the colours of the tokens', async () => {
  render(<Toaster style={{ zIndex: 50 }} />)

  act(() => {
    showUndoToast({ message: 'Hold closed', undoLabel: 'Undo', onUndo: () => {} })
  })

  // Sonner renders its list once a toast is shown.
  const list = (await screen.findByText('Hold closed')).closest<HTMLElement>(
    '[data-sonner-toaster]',
  )
  expect(list?.style.getPropertyValue('--normal-bg')).toBe('var(--surface)')
  expect(list?.style.zIndex).toBe('50')
})

test('a success, an error, a warning and an information are coloured', async () => {
  render(<Toaster />)

  act(() => {
    showSuccessToast('Vessel announced')
    showErrorToast('The weighing was refused')
    toast.warning('Hold almost full')
    showInfoToast('The weighbridge restarts at 14:00.')
  })

  for (const message of [
    'Vessel announced',
    'The weighing was refused',
    'Hold almost full',
    'The weighbridge restarts at 14:00.',
  ]) {
    expect((await screen.findByText(message)).closest('[data-sonner-toast]')).toHaveAttribute(
      'data-rich-colors',
      'true',
    )
  }
})

test('the colours of a coloured toast are those of the tokens of its state', async () => {
  render(<Toaster />)

  act(() => {
    showSuccessToast('Discharge started')
  })

  const list = (await screen.findByText('Discharge started')).closest<HTMLElement>(
    '[data-sonner-toaster]',
  )
  // Sonner names the text of a state as the tokens do (`--success-text`): the toaster
  // reads the token from its parent, under another name, before it takes the name back.
  const parent = list?.closest<HTMLElement>('[data-toaster-tokens]')
  for (const [state, token] of [
    ['success', 'success'],
    ['error', 'danger'],
    ['warning', 'warning'],
    ['info', 'info'],
  ] as const) {
    expect(list?.style.getPropertyValue(`--${state}-bg`)).toBe(`var(--${token})`)
    expect(list?.style.getPropertyValue(`--${state}-border`)).toBe(`var(--${token})`)
    expect(list?.style.getPropertyValue(`--${state}-text`)).toBe(`var(--toaster-${token}-text)`)
    expect(parent?.style.getPropertyValue(`--toaster-${token}-text`)).toBe(`var(--${token}-text)`)
  }
})

test('the action and the close button of a toast keep the focus ring', async () => {
  render(<Toaster closeButton />)

  act(() => {
    showUndoToast({ message: 'Berth released', undoLabel: 'Undo', onUndo: () => {} })
  })

  const item = (await screen.findByText('Berth released')).closest<HTMLElement>(
    '[data-sonner-toast]',
  )
  expect(item).not.toBeNull()
  const toastItem = within(item ?? document.body)
  expect(toastItem.getByRole('button', { name: 'Undo' })).toHaveClass('focus-visible:ring-ring!')
  expect(toastItem.getByRole('button', { name: 'Close toast' })).toHaveClass(
    'focus-visible:ring-ring!',
  )
})

test('a toast and its action take the radius of their role', async () => {
  render(<Toaster />)

  act(() => {
    showUndoToast({ message: 'Hold reopened', undoLabel: 'Undo', onUndo: () => {} })
  })

  const item = (await screen.findByText('Hold reopened')).closest<HTMLElement>(
    '[data-sonner-toast]',
  )
  const list = item?.closest<HTMLElement>('[data-sonner-toaster]')
  expect(list?.style.getPropertyValue('--border-radius')).toBe('var(--radius-overlay)')
  expect(within(item ?? document.body).getByRole('button', { name: 'Undo' })).toHaveClass(
    'rounded-control!',
  )
})

test('the text of a toast and of its action take the type roles', async () => {
  render(<Toaster />)

  act(() => {
    showUndoToast({ message: 'Hold resized', undoLabel: 'Undo', onUndo: () => {} })
  })

  const item = (await screen.findByText('Hold resized')).closest<HTMLElement>('[data-sonner-toast]')
  expect(item).toHaveClass('text-body!')
  expect(within(item ?? document.body).getByRole('button', { name: 'Undo' })).toHaveClass(
    'text-label!',
  )
})

test('a toast takes the shadow of what floats, which its focus ring composes with', async () => {
  render(<Toaster />)

  act(() => {
    showUndoToast({ message: 'Hold lifted', undoLabel: 'Undo', onUndo: () => {} })
  })

  const item = (await screen.findByText('Hold lifted')).closest<HTMLElement>('[data-sonner-toast]')
  expect(item).toHaveClass('shadow-overlay!')
  expect(item).toHaveClass('focus-visible:ring-focus!')
})

// One width for every focus ring, the token's: no raw `ring-2` or `ring-3`.
test('a toast, its buttons and its list draw their focus ring at the width of the tokens', async () => {
  render(<Toaster closeButton />)

  act(() => {
    showUndoToast({ message: 'Hold weighed', undoLabel: 'Undo', onUndo: () => {} })
  })

  const item = (await screen.findByText('Hold weighed')).closest<HTMLElement>('[data-sonner-toast]')
  const list = item?.closest<HTMLElement>('[data-sonner-toaster]')
  const toastItem = within(item ?? document.body)
  const focusable = [
    item,
    toastItem.getByRole('button', { name: 'Undo' }),
    toastItem.getByRole('button', { name: 'Close toast' }),
  ]
  for (const element of focusable) {
    expect(element).toHaveClass('focus-visible:ring-focus!')
    expect(element?.className).not.toMatch(/(^|[\s:])ring-\d/)
  }
  expect(list).toHaveClass('focus:ring-focus!')
  expect(list?.className).not.toMatch(/(^|[\s:])ring-\d/)
})

test('a toast, its buttons and its list keep a focus outline in forced colours', async () => {
  render(<Toaster closeButton />)

  act(() => {
    showUndoToast({ message: 'Berth assigned', undoLabel: 'Undo', onUndo: () => {} })
  })

  const item = (await screen.findByText('Berth assigned')).closest<HTMLElement>(
    '[data-sonner-toast]',
  )
  const toastItem = within(item ?? document.body)
  // `outline-hidden` draws a transparent outline, which forced colours paint.
  expect(item).toHaveClass('focus-visible:outline-hidden!')
  expect(toastItem.getByRole('button', { name: 'Undo' })).toHaveClass(
    'focus-visible:outline-hidden!',
  )
  expect(toastItem.getByRole('button', { name: 'Close toast' })).toHaveClass(
    'focus-visible:outline-hidden!',
  )
  expect(item?.closest('[data-sonner-toaster]')).toHaveClass('focus:outline-hidden!')
})

test('the title and the description of a toast take the type roles', async () => {
  render(<Toaster />)

  act(() => {
    toast('Hold closed', { description: 'No more weighings can be recorded on it.' })
  })

  // Sonner gives the title a line height of 1.5 and the description one of 1.4: the roles
  // carry 20px. The title keeps the weight sonner gives it, that of a label.
  expect(await screen.findByText('Hold closed')).toHaveClass('text-label!')
  expect(screen.getByText('No more weighings can be recorded on it.')).toHaveClass('text-body!')
})

test('the list of toasts takes the typeface of the design system', async () => {
  render(<Toaster />)

  act(() => {
    toast('Hold opened')
  })

  // Sonner sets its own stack of system fonts on its list, in place of `--font-sans`.
  expect((await screen.findByText('Hold opened')).closest('[data-sonner-toaster]')).toHaveClass(
    'font-sans!',
  )
})

test('the spinner of a loading toast stands still under reduced motion', async () => {
  render(<Toaster />)

  act(() => {
    toast.loading('Exporting the weighings')
  })

  // The text says that it is working: under reduced motion the icon stops turning.
  const item = (await screen.findByText('Exporting the weighings')).closest('[data-sonner-toast]')
  expect(item?.querySelector('[data-icon] svg')).toHaveClass('motion-reduce:animate-none')
})

test('the list of toasts does not move under reduced motion', async () => {
  render(<Toaster />)

  act(() => {
    toast('Hold sealed')
  })

  // Sonner stops the motion of its toasts under reduced motion, not that of its list.
  expect((await screen.findByText('Hold sealed')).closest('[data-sonner-toaster]')).toHaveClass(
    'motion-reduce:transition-none!',
  )
})

test('the close button of a toast is a 24px circle, in the radius of its role', async () => {
  render(<Toaster closeButton />)

  act(() => {
    toast('Hold weighed')
  })

  // Sonner draws it 20px wide: 24px is the smallest target of WCAG 2.2 (2.5.8).
  const item = (await screen.findByText('Hold weighed')).closest<HTMLElement>('[data-sonner-toast]')
  const close = within(item ?? document.body).getByRole('button', { name: 'Close toast' })
  expect(close).toHaveClass('size-6!')
  expect(close).toHaveClass('rounded-pill!')
})

test('the description of a neutral toast is muted, that of a coloured one is not', async () => {
  render(<Toaster />)

  act(() => {
    toast('Vessel announced', { description: 'Hold 3 of the vessel' })
  })

  // A neutral toast has no type: its description takes the secondary text. A coloured
  // toast keeps the `-text` colour of its state on its whole text.
  const description = await screen.findByText('Hold 3 of the vessel')
  expect(description).toHaveClass('not-in-data-[type]:text-text-muted!')
  expect(description.closest('[data-sonner-toast]')).not.toHaveAttribute('data-type')
})

test('the description of a loading toast is muted, as that of a neutral one', async () => {
  // A toaster of its own: sonner keeps the toasts of earlier tests in its global store.
  render(<Toaster id="loading-description" />)

  act(() => {
    toast.loading('Exporting the discharges', {
      description: 'Weighings of hold 2',
      toasterId: 'loading-description',
    })
  })

  // A loading toast stays on the surface, as a neutral one: its description takes the
  // secondary text.
  const description = await screen.findByText('Weighings of hold 2')
  expect(description).toHaveClass('in-data-[type=loading]:text-text-muted!')
  expect(description.closest('[data-sonner-toast]')).toHaveAttribute('data-type', 'loading')
})

test('the action of a neutral toast darkens on hover, as a primary button', async () => {
  render(<Toaster />)

  act(() => {
    showUndoToast({ message: 'Hold emptied', undoLabel: 'Undo', onUndo: () => {} })
  })

  // Only on a neutral toast, which has no type: the pair is `contrast.test.ts`'s
  // primary-text on primary at 90% over the surface.
  expect(await screen.findByRole('button', { name: 'Undo' })).toHaveClass(
    'hover:not-in-data-[type]:bg-primary/90!',
  )
})

test('Tab out of the list of toasts moves on, not back to where the focus came from', async () => {
  const user = userEvent.setup()
  render(
    <>
      <button type="button">Before</button>
      <Toaster id="tab-out" />
      <button type="button">After</button>
    </>,
  )

  act(() => {
    // A toaster of its own: the toasts of the other tests stay in sonner's store.
    toast('Weighing deleted', {
      action: { label: 'Undo', onClick: () => {} },
      toasterId: 'tab-out',
    })
  })
  const undo = await screen.findByRole('button', { name: 'Undo' })
  screen.getByRole('button', { name: 'Before' }).focus()

  await user.tab()
  expect(undo.closest('[data-sonner-toast]')).toHaveFocus()
  await user.tab()
  expect(undo).toHaveFocus()
  await user.tab()

  // Sonner gives the focus back to the element before the list: Tab would loop on it.
  expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
})

test('Alt+T still moves the focus to the list of toasts', async () => {
  const user = userEvent.setup()
  render(<Toaster id="hotkey" />)

  act(() => {
    toast('Weighing restored', { toasterId: 'hotkey' })
  })
  const item = (await screen.findByText('Weighing restored')).closest('[data-sonner-toast]')

  await user.keyboard('{Alt>}t{/Alt}')

  expect(item?.closest('[data-sonner-toaster]')).toHaveFocus()
})

// Sonner stops the time of its toasts on hover, not while the focus is in its list: the
// time of an undo toast ran out under the focus of its action.
test('a toast stays while the focus is in the list, then leaves after the rest of its time', async () => {
  vi.useFakeTimers()
  try {
    render(
      <>
        <Toaster id="focus-pause" />
        <button type="button">After</button>
      </>,
    )

    act(() => {
      toast('Weighing deleted', {
        action: { label: 'Undo', onClick: () => {} },
        toasterId: 'focus-pause',
      })
    })
    // Sonner hands a toast to its list on the next tick.
    act(() => {
      vi.advanceTimersByTime(0)
    })
    // A second of the 4 of sonner's default time runs out before the focus comes.
    act(() => {
      vi.advanceTimersByTime(1_000)
    })

    act(() => {
      screen.getByRole('button', { name: 'Undo' }).focus()
    })
    act(() => {
      vi.advanceTimersByTime(20_000)
    })
    expect(screen.getByText('Weighing deleted')).toBeInTheDocument()

    act(() => {
      screen.getByRole('button', { name: 'After' }).focus()
    })
    // The 3 seconds left, not 4 again, then the short animation of its leaving.
    act(() => {
      vi.advanceTimersByTime(2_900)
    })
    expect(screen.getByText('Weighing deleted')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(screen.queryByText('Weighing deleted')).not.toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})

// The focus does not leave a toast that is removed under it: it falls to the page, with no
// event. The other toasts take their time back.
test('the other toasts leave once the toast with the focus is gone', async () => {
  vi.useFakeTimers()
  try {
    render(<Toaster id="focus-removed" />)

    act(() => {
      toast('Hold 1 closed', { toasterId: 'focus-removed' })
      toast('Hold 2 closed', { toasterId: 'focus-removed' })
      toast('Weighing deleted', {
        action: { label: 'Undo', onClick: () => {} },
        toasterId: 'focus-removed',
      })
    })
    act(() => {
      vi.advanceTimersByTime(0)
    })

    const undo = screen.getByRole('button', { name: 'Undo' })
    act(() => {
      undo.focus()
    })
    act(() => {
      undo.click()
    })
    // The undo toast leaves on its action, after a short animation. Its removal is seen
    // once the test lets the page run (`await`), as a browser does between two events.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_000)
    })
    expect(screen.queryByText('Weighing deleted')).not.toBeInTheDocument()

    // Their 4 seconds, then the short animation of their leaving.
    act(() => {
      vi.advanceTimersByTime(5_000)
    })
    expect(screen.queryByText('Hold 1 closed')).not.toBeInTheDocument()
    expect(screen.queryByText('Hold 2 closed')).not.toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})

// Sonner folds the list when the pointer leaves it: the time stays stopped while the
// focus is still in it.
test('a toast stays when the pointer leaves the list the focus is in', async () => {
  vi.useFakeTimers()
  try {
    render(<Toaster id="focus-pointer" />)

    act(() => {
      toast('Weighing deleted', {
        action: { label: 'Undo', onClick: () => {} },
        toasterId: 'focus-pointer',
      })
    })
    act(() => {
      vi.advanceTimersByTime(0)
    })

    const undo = screen.getByRole('button', { name: 'Undo' })
    act(() => {
      undo.focus()
    })
    fireEvent.mouseEnter(undo)
    fireEvent.mouseLeave(undo)
    act(() => {
      vi.advanceTimersByTime(20_000)
    })

    expect(screen.getByText('Weighing deleted')).toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})
