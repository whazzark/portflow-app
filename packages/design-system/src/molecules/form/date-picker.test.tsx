import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { useAppForm } from '@portflow/design-system/molecules/form/use-app-form'

// What a date picker shows and how it is used is tested with the form, in
// `use-app-form.test.tsx`; here, what it does once its calendar closes.

type LeftFormProps = Readonly<{ onLeft: () => void }>

/** A date picker beside another control; `onLeft` is called when it is left. */
function LeftForm({ onLeft }: LeftFormProps) {
  const form = useAppForm({ defaultValues: { startDate: '2026-12-09' } })

  return (
    <form.AppForm>
      <form.Form aria-label="Shift">
        <form.AppField name="startDate" listeners={{ onBlur: onLeft }}>
          {(field) => (
            <field.Field>
              <field.Label>Date</field.Label>
              <field.DatePicker>
                <field.DatePickerTrigger placeholder="Choose a date" />
                <field.DatePickerCalendar />
              </field.DatePicker>
            </field.Field>
          )}
        </form.AppField>
        <button type="button">Elsewhere</button>
      </form.Form>
    </form.AppForm>
  )
}

/** Opens the calendar, and settles the timers of its opening: those left are of the closing. */
function renderOpen() {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const onLeft = vi.fn<() => void>()
  const { unmount } = render(<LeftForm onLeft={onLeft} />)
  fireEvent.click(screen.getByRole('button', { name: 'Date Dec 9, 2026' }))
  act(() => vi.runAllTimers())
  expect(screen.getByRole('button', { name: /December 9th, 2026/ })).toHaveFocus()

  return { onLeft, unmount }
}

function closeWithEscape() {
  fireEvent.keyDown(screen.getByRole('button', { name: /December 9th, 2026/ }), { key: 'Escape' })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
}

describe('once its calendar closes, a date picker checks whether it has been left', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  // Radix gives the focus back in a timer of its own, which nothing cancels; the check of the
  // field starts from there.
  test('removed before the focus is given back, it starts no check', () => {
    const { onLeft, unmount } = renderOpen()

    closeWithEscape()
    unmount()
    vi.advanceTimersToNextTimer()

    expect(vi.getTimerCount()).toBe(0)
    vi.runAllTimers()
    expect(onLeft).not.toHaveBeenCalled()
  })

  test('removed once the focus is given back, it cancels its check', () => {
    const { onLeft, unmount } = renderOpen()

    closeWithEscape()
    act(() => vi.advanceTimersToNextTimer())
    expect(screen.getByRole('button', { name: 'Date Dec 9, 2026' })).toHaveFocus()
    expect(vi.getTimerCount()).toBe(1)
    unmount()

    expect(vi.getTimerCount()).toBe(0)
    vi.runAllTimers()
    expect(onLeft).not.toHaveBeenCalled()
  })

  test('closed by a focus outside, it has been left', () => {
    const { onLeft } = renderOpen()

    const elsewhere = screen.getByRole('button', { name: 'Elsewhere' })
    act(() => elsewhere.focus())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    act(() => vi.runAllTimers())

    expect(elsewhere).toHaveFocus()
    expect(onLeft).toHaveBeenCalledOnce()
  })

  test('closed with the focus given back to it, it has not been left', () => {
    const { onLeft } = renderOpen()

    closeWithEscape()
    act(() => vi.runAllTimers())

    expect(screen.getByRole('button', { name: 'Date Dec 9, 2026' })).toHaveFocus()
    expect(onLeft).not.toHaveBeenCalled()
  })
})
