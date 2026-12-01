import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { Calendar } from '@portflow/design-system/atoms/calendar'

// Invented dates: December 2026, the 1st as today, the 9th selected.
const MONTH = new Date(2026, 11, 1)
const TODAY = new Date(2026, 11, 1)
const SELECTED = new Date(2026, 11, 9)

function December({ onSelect }: Readonly<{ onSelect?: (date: Date | undefined) => void }>) {
  return (
    <Calendar
      mode="single"
      defaultMonth={MONTH}
      today={TODAY}
      selected={SELECTED}
      onSelect={onSelect}
    />
  )
}

/** Tab past the buttons of the previous and the next month, to the selected day. */
async function tabToTheDays() {
  await userEvent.tab()
  await userEvent.tab()
  await userEvent.tab()
}

test('a calendar is a grid named by its month, with a button per day named by its date', () => {
  render(<December />)

  expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: 'Wednesday, December 9th, 2026, selected' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Previous Month/ })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Next Month/ })).toBeInTheDocument()
})

test('the arrow keys move between the days, and Enter selects the day', async () => {
  const onSelect = vi.fn<(date: Date | undefined) => void>()
  render(<December onSelect={onSelect} />)

  await tabToTheDays()
  expect(screen.getByRole('button', { name: /December 9th/ })).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  expect(screen.getByRole('button', { name: /December 10th/ })).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  expect(screen.getByRole('button', { name: /December 17th/ })).toHaveFocus()
  await userEvent.keyboard('{Enter}')

  expect(onSelect.mock.calls.at(-1)?.[0]).toEqual(new Date(2026, 11, 17))
})

test('Page Down moves to the next month', async () => {
  render(<December />)

  await tabToTheDays()
  await userEvent.keyboard('{PageDown}')

  expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /January 9th, 2027/ })).toHaveFocus()
})

// The number of a day is a value: the type of a control, at full strength. The ghost
// button wraps it in a span, which must not dim it.
test('the number of a day takes the type of a value, in full', () => {
  render(<December />)

  const day = screen.getByRole('button', { name: /December 10th/ })
  expect(day).toHaveClass('text-control', 'tabular-nums')
  expect(day).not.toHaveClass('text-label')
  expect(day.className).not.toMatch(/opacity-70|text-xs/)
})

test('a selected day takes the primary fill', () => {
  render(<December />)

  const day = screen.getByRole('button', { name: /December 9th/ })
  expect(day).toHaveAttribute('data-selected-single', 'true')
  expect(day).toHaveClass(
    'data-[selected-single=true]:bg-primary',
    'data-[selected-single=true]:text-primary-foreground',
  )
})

// The day the keyboard is on draws the ring of every control, at the width of the token,
// with a halo that keeps it apart from a selected fill (the colour of the ring).
test('the day the keyboard is on draws the ring of every control, with a halo', () => {
  render(<December />)

  const day = screen.getByRole('button', { name: /December 9th/ })
  expect(day).toHaveClass(
    'group-data-[focused=true]/day:ring-focus',
    'group-data-[focused=true]/day:ring-ring',
    'group-data-[focused=true]/day:ring-offset-2',
    'group-data-[focused=true]/day:ring-offset-background',
    'group-data-[focused=true]/day:outline-hidden',
  )
  expect(day.className).not.toMatch(/ring-\[3px\]|ring-ring\/50/)
})

test('each day is the height of a control', () => {
  render(<December />)

  const calendar = document.querySelector('[data-slot=calendar]')
  expect(calendar?.className).toContain('[--cell-size:var(--control-height)]')
})

test('the names of the weekdays take the caption type, muted', () => {
  render(<December />)

  const weekday = document.querySelector('.rdp-weekday')
  expect(weekday).toHaveClass('text-caption', 'text-text-muted')
})

// Forced colours drop the fill of the selected day: it takes the colours of a selection of
// the system, so that it stays seen.
test('a selected day keeps its fill in forced colours', () => {
  render(<December />)

  const day = screen.getByRole('button', { name: /December 9th/ })
  expect(day).toHaveClass(
    'forced-colors:data-[selected-single=true]:bg-[Highlight]',
    'forced-colors:data-[selected-single=true]:text-[HighlightText]',
  )
})

// The list that takes the keyboard focus draws the ring itself: a list hidden at zero opacity
// over a decorative label shows nothing on the element that has the focus.
test('the month and year lists are seen and draw the focus ring themselves', async () => {
  render(
    <Calendar
      mode="single"
      captionLayout="dropdown"
      defaultMonth={MONTH}
      today={TODAY}
      startMonth={new Date(2025, 0)}
      endMonth={new Date(2027, 11)}
    />,
  )

  await userEvent.tab()
  const lists = screen.getAllByRole('combobox')
  expect(lists).toHaveLength(2)
  for (const list of lists) {
    for (let node: HTMLElement | null = list; node; node = node.parentElement) {
      expect(node).not.toHaveClass('opacity-0')
    }
    expect(list).toHaveClass(
      'focus-visible:border-ring',
      'focus-visible:ring-focus',
      'focus-visible:ring-ring',
    )
  }
})
