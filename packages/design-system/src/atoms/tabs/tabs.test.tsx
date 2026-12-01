import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ScaleIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { expect, test } from 'vitest'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@portflow/design-system/atoms/tabs'

type HoldTabsProps = Readonly<{
  orientation?: ComponentProps<typeof Tabs>['orientation']
  variant?: ComponentProps<typeof TabsList>['variant']
}>

/** Three views of a hold; the stops cannot be opened. */
function HoldTabs({ orientation, variant }: HoldTabsProps) {
  return (
    <Tabs defaultValue="holds" orientation={orientation}>
      <TabsList variant={variant}>
        <TabsTrigger value="holds">Holds</TabsTrigger>
        <TabsTrigger value="stops" disabled>
          Stops
        </TabsTrigger>
        <TabsTrigger value="weighings">
          <ScaleIcon aria-hidden />
          Weighings
        </TabsTrigger>
      </TabsList>
      <TabsContent value="holds">Three holds</TabsContent>
      <TabsContent value="stops">No stop</TabsContent>
      <TabsContent value="weighings">Twelve weighings</TabsContent>
    </Tabs>
  )
}

test('tabs are moved between with the arrow keys', async () => {
  render(
    <Tabs defaultValue="holds">
      <TabsList>
        <TabsTrigger value="holds">Holds</TabsTrigger>
        <TabsTrigger value="weighings">Weighings</TabsTrigger>
      </TabsList>
      <TabsContent value="holds">Three holds</TabsContent>
      <TabsContent value="weighings">Twelve weighings</TabsContent>
    </Tabs>,
  )

  await userEvent.tab()
  expect(screen.getByRole('tab', { name: 'Holds' })).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  expect(screen.getByRole('tab', { name: 'Weighings', selected: true })).toHaveFocus()
  expect(screen.getByRole('tabpanel', { name: 'Weighings' })).toHaveTextContent('Twelve weighings')
})

test('vertical tabs are moved between with the up and down arrows', async () => {
  render(<HoldTabs orientation="vertical" />)

  expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
  await userEvent.tab()
  await userEvent.keyboard('{ArrowDown}')
  expect(screen.getByRole('tab', { name: 'Weighings', selected: true })).toHaveFocus()
})

test('the arrow keys skip a disabled tab, and a click does not open it', async () => {
  render(<HoldTabs />)

  const stops = screen.getByRole('tab', { name: 'Stops' })
  expect(stops).toBeDisabled()
  await userEvent.tab()
  await userEvent.keyboard('{ArrowRight}')
  expect(screen.getByRole('tab', { name: 'Weighings', selected: true })).toHaveFocus()
  await userEvent.click(stops)
  expect(stops).toHaveAttribute('aria-selected', 'false')
})

test('a tab with an icon is named by its text only', () => {
  render(<HoldTabs />)

  const tab = screen.getByRole('tab', { name: 'Weighings' })
  expect(tab.querySelector('svg')).not.toBeNull()
})

test('a tab takes the type and the corners of a control', () => {
  render(<HoldTabs />)

  const tab = screen.getByRole('tab', { name: 'Holds' })
  expect(tab).toHaveClass('h-control', 'text-label', 'rounded-control')
  expect(tab).not.toHaveClass('text-sm', 'font-medium', 'rounded-md')
})

test('the list of tabs takes the corners of a card and the quiet fill of the theme', () => {
  render(<HoldTabs />)

  const list = screen.getByRole('tablist')
  expect(list).toHaveClass('rounded-card', 'bg-surface-muted', 'text-text-muted')
  expect(list).not.toHaveClass('rounded-lg', 'bg-muted', 'text-muted-foreground')
})

// One rule in both themes: the theme gives the colours, no `dark:` override and no
// `bg-input/NN` fill.
test('a tab draws its states with the roles of the theme, not with dark overrides', () => {
  render(<HoldTabs />)

  const tab = screen.getByRole('tab', { name: 'Holds' })
  expect(tab.className).not.toMatch(/(^|\s)dark:/)
  expect(tab.className).not.toMatch(/bg-input/)
})

// The active tab of the default list sits on the list as a control: a surface fill, a
// raised shadow and a border of a control, which reaches 3:1 against the list
// (border-strong on surface-muted, contrast.test.ts) in both themes.
test('the active tab of a default list is a raised surface with the border of a control', () => {
  render(<HoldTabs />)

  const tab = screen.getByRole('tab', { name: 'Holds', selected: true })
  expect(tab).toHaveClass(
    'data-[state=active]:text-text',
    'group-data-[variant=default]/tabs-list:data-[state=active]:bg-surface',
    'group-data-[variant=default]/tabs-list:data-[state=active]:border-border-strong',
    'group-data-[variant=default]/tabs-list:data-[state=active]:shadow-raised',
  )
  expect(tab).not.toHaveClass('data-[state=active]:bg-background')
  expect(tab.className).not.toMatch(/shadow-sm/)
})

test('a hovered tab takes the colour of the text', () => {
  render(<HoldTabs />)

  expect(screen.getByRole('tab', { name: 'Holds' })).toHaveClass(
    'text-text-muted',
    'hover:text-text',
  )
})

// The ring is the focus indicator, as on every control; forced colours drop it, a shadow,
// and paint the transparent outline instead. Only on focus: at rest, no outline.
test('a tab shows its focus with a ring, and an outline in forced colours', () => {
  render(<HoldTabs />)

  const tab = screen.getByRole('tab', { name: 'Holds' })
  expect(tab).toHaveClass(
    'outline-none',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
    'focus-visible:outline-hidden',
  )
  expect(tab).not.toHaveClass(
    'outline-hidden',
    'focus-visible:outline-1',
    'focus-visible:outline-ring',
  )
})

// A hover fades its colours; the focus ring shows at once.
test('a tab fades only its colours, never its focus ring', () => {
  render(<HoldTabs />)

  const tab = screen.getByRole('tab', { name: 'Holds' })
  expect(tab).toHaveClass('transition-colors')
  expect(tab).not.toHaveClass('transition-all')
})

// The indicator of a line list sits at the same distance from its tab in both
// orientations, on the edge of the list, inside it: a list that scrolls does not cut it.
test('the indicator of a line list sits on the edge of the list in both orientations', () => {
  render(<HoldTabs variant="line" />)

  const tab = screen.getByRole('tab', { name: 'Holds' })
  expect(tab).toHaveClass(
    'group-data-[orientation=horizontal]/tabs:after:-bottom-1',
    'group-data-[orientation=vertical]/tabs:after:-right-1',
    'after:bg-text',
  )
  expect(tab).not.toHaveClass('group-data-[orientation=horizontal]/tabs:after:-bottom-1.25')
})

// At a phone width, a list longer than the screen scrolls inside itself, never the page,
// and its first tab stays reachable.
test('the list of tabs never grows past its container', () => {
  render(<HoldTabs />)

  const list = screen.getByRole('tablist')
  expect(list).toHaveClass('max-w-full', 'overflow-x-auto', 'justify-center-safe')
  expect(list).not.toHaveClass('justify-center')
})

test('a panel that has the focus shows it with a ring, and an outline in forced colours', () => {
  render(<HoldTabs />)

  const panel = screen.getByRole('tabpanel', { name: 'Holds' })
  expect(panel).toHaveClass(
    'rounded-control',
    'outline-none',
    'focus-visible:ring-focus',
    'focus-visible:ring-ring',
    'focus-visible:outline-hidden',
  )
  expect(panel).not.toHaveClass('rounded-md')
})

// In a column, `flex-1` gives a tab a zero basis that wins over its height: a vertical tab
// shrank to its text, 30px. It keeps the height of a control.
test('a vertical tab keeps the height of a control', () => {
  render(<HoldTabs orientation="vertical" />)

  expect(screen.getByRole('tab', { name: 'Holds' })).toHaveClass(
    'h-control',
    'group-data-[orientation=vertical]/tabs:flex-none',
  )
})

// Forced colours paint every fill, border and line of a tab in the same system colours:
// the active tab could not be told apart. There, it takes the line of a line list and its
// border in Highlight, in both lists. Not a Highlight fill: forced colours draw a Canvas
// backplate behind its text, which hid the label. The border is important: in a default
// list, the border of the active tab, a group variant, would win.
test.each(['default', 'line'] as const)(
  'the active tab stands out in forced colours, in a %s list',
  (variant) => {
    render(<HoldTabs variant={variant} />)

    const tab = screen.getByRole('tab', { name: 'Holds', selected: true })
    expect(tab).toHaveClass(
      'forced-colors:after:bg-[Highlight]',
      'forced-colors:data-[state=active]:after:opacity-100',
      'forced-colors:data-[state=active]:border-[Highlight]!',
    )
    expect(tab.className).not.toMatch(/forced-colors:[^\s]*bg-\[Highlight\]!|HighlightText/)
  },
)

// One width for every focus ring, the token's: no raw `ring-2` or `ring-3`.
test('a tab and its panel draw their focus ring at the width of the tokens', () => {
  render(
    <Tabs defaultValue="holds">
      <TabsList>
        <TabsTrigger value="holds">Holds</TabsTrigger>
      </TabsList>
      <TabsContent value="holds">Three holds</TabsContent>
    </Tabs>,
  )

  for (const element of [
    screen.getByRole('tab', { name: 'Holds' }),
    screen.getByRole('tabpanel', { name: 'Holds' }),
  ]) {
    expect(element).toHaveClass('focus-visible:ring-focus', 'focus-visible:ring-ring')
    expect(element.className).not.toMatch(/(^|[\s:])ring-\d/)
  }
})
