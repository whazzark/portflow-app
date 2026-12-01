import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { Calendar } from '@portflow/design-system/atoms/calendar'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Calendar',
  component: Calendar,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Calendar>

export default meta
type Story = StoryObj<typeof meta>

// Invented dates, fixed so that the stories do not change with the day they are opened.
const MONTH = new Date(2026, 11, 1)
const TODAY = new Date(2026, 11, 1)
const SELECTED = new Date(2026, 11, 9)
const LAST_DAY = new Date(2026, 11, 20)

/**
 * Every state of a day: today (the 1st, on the muted fill), selected (the 9th), the days of
 * the months around, and days that cannot be chosen (after the 20th); then the month and
 * year chosen from lists.
 */
function AllStates() {
  return (
    <div className="flex flex-wrap gap-4">
      <figure className="flex flex-col gap-2">
        <figcaption className="text-caption text-text-muted">
          Today, a selected day, days of other months, days after the 20th disabled
        </figcaption>
        <Calendar
          mode="single"
          defaultMonth={MONTH}
          today={TODAY}
          selected={SELECTED}
          disabled={{ after: LAST_DAY }}
        />
      </figure>
      <figure className="flex flex-col gap-2">
        <figcaption className="text-caption text-text-muted">Month and year from lists</figcaption>
        <Calendar
          mode="single"
          defaultMonth={MONTH}
          today={TODAY}
          selected={SELECTED}
          captionLayout="dropdown"
          startMonth={new Date(2025, 0)}
          endMonth={new Date(2027, 11)}
        />
      </figure>
    </div>
  )
}

/** Every state in each theme, on the page and on a surface (a card, a table). */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllStates />
      <ThemeMatrixSurface>
        <AllStates />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}

/**
 * A calendar to use with the keyboard, in the theme of the toolbar: Tab reaches the
 * selected day, the arrow keys move between the days, Page Up and Page Down change the
 * month, Enter selects.
 */
export const WithTheKeyboard: Story = {
  render: function WithTheKeyboard() {
    const [selected, setSelected] = useState<Date | undefined>(SELECTED)

    return (
      <Calendar
        mode="single"
        defaultMonth={MONTH}
        today={TODAY}
        selected={selected}
        onSelect={setSelected}
      />
    )
  },
}
