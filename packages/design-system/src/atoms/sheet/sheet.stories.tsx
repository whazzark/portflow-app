import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ComponentProps } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@portflow/design-system/atoms/sheet'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Sheet',
  component: Sheet,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Sheet>

export default meta
type Story = StoryObj<typeof meta>

type OpenSheetProps = Readonly<{
  label: string
  side: ComponentProps<typeof SheetContent>['side']
}>

/**
 * An open sheet drawn inside the panel of its theme, against one edge of a page behind the
 * veil of the overlay. Not modal, so that each panel shows its own and the page stays
 * usable; a non-modal sheet draws no overlay, so the page draws the veil itself, in the
 * same token. The page is a containing block (`transform-gpu`): the sheet takes its edge,
 * as it takes the edge of the window.
 */
function OpenSheet({ label, side }: OpenSheetProps) {
  const [page, setPage] = useState<HTMLDivElement | null>(null)

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{label}</figcaption>
      <div
        ref={setPage}
        className="relative h-72 transform-gpu overflow-hidden rounded-card border bg-background p-3"
      >
        <ThemeMatrixSurface>
          <p className="text-section-title">Vessels</p>
          <p className="text-body text-text-muted">Two vessels this week.</p>
        </ThemeMatrixSurface>
        <div aria-hidden className="absolute inset-0 bg-overlay" />
        {page && (
          <Sheet open modal={false}>
            <SheetContent
              side={side}
              container={page}
              onOpenAutoFocus={(event) => event.preventDefault()}
            >
              <SheetHeader>
                <SheetTitle>Filter the vessels</SheetTitle>
                <SheetDescription>Only the vessels that match are listed.</SheetDescription>
              </SheetHeader>
              <SheetFooter>
                <SheetClose asChild>
                  <Button variant="outline">Cancel</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        )}
      </div>
    </figure>
  )
}

/**
 * A sheet against the left, the right and the bottom edge, in each theme, over a page and
 * its surface behind the overlay. In dark it draws the border of a control, as a dialog
 * does. Tab to its close button to see its focus ring.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <div className="flex flex-col gap-4">
        <OpenSheet label="Left: the navigation on a phone" side="left" />
        <OpenSheet label="Right, the default" side="right" />
        <OpenSheet label="Bottom" side="bottom" />
      </div>
    </ThemeMatrix>
  ),
}

/**
 * The real modal sheet, opened from its trigger: against the edge of the window, behind its
 * overlay, in the theme of the toolbar. It slides in, or fades in place under reduced
 * motion; the focus stays inside until it is closed, then comes back to the trigger.
 */
export const Modal: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Filters</Button>
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>Filter the vessels</SheetTitle>
          <SheetDescription>Only the vessels that match are listed.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Cancel</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
}
