import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ReactNode } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@portflow/design-system/atoms/dialog'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Dialog',
  component: Dialog,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

type OpenDialogProps = Readonly<{
  label: string
  showCloseButton?: boolean
  children: ReactNode
}>

/**
 * An open dialog drawn inside the panel of its theme: a page behind the veil of the
 * overlay, and the dialog in a portal into that page. Not modal, so that each panel
 * shows its own and the page stays usable; a non-modal dialog draws no overlay, so the
 * page draws the veil itself, in the same token. The page is a containing block
 * (`transform-gpu`): the dialog is centred in it, as in the window.
 */
function OpenDialog({ label, showCloseButton = true, children }: OpenDialogProps) {
  const [page, setPage] = useState<HTMLDivElement | null>(null)

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{label}</figcaption>
      <div
        ref={setPage}
        className="relative h-80 transform-gpu overflow-hidden rounded-card border bg-background p-3"
      >
        <ThemeMatrixSurface>
          <p className="text-section-title">Hold 3</p>
          <p className="text-body text-text-muted">Discharge in progress, 12 weighings.</p>
        </ThemeMatrixSurface>
        <div aria-hidden className="absolute inset-0 bg-overlay" />
        {page && (
          <Dialog open modal={false}>
            <DialogContent
              container={page}
              showCloseButton={showCloseButton}
              onOpenAutoFocus={(event) => event.preventDefault()}
            >
              {children}
            </DialogContent>
          </Dialog>
        )}
      </div>
    </figure>
  )
}

// Invented registrations.
const TRUCKS = [
  'AB-123-CD',
  'EF-456-GH',
  'IJ-789-KL',
  'MN-012-OP',
  'QR-345-ST',
  'UV-678-WX',
  'YZ-901-AB',
  'CD-234-EF',
]

/** Every state of the dialog, open, in a page behind its overlay. */
function AllStates() {
  return (
    <div className="flex flex-col gap-4">
      <OpenDialog label="A task to confirm">
        <DialogHeader>
          <DialogTitle>Close hold 3</DialogTitle>
          <DialogDescription>No more weighings can be recorded on it.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Close the hold</Button>
        </DialogFooter>
      </OpenDialog>
      <OpenDialog label="A destructive action, a title that wraps clear of the close button">
        <DialogHeader>
          <DialogTitle>Remove the pending user invited to the north site on Monday</DialogTitle>
          <DialogDescription>Their invitation link stops working.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button variant="destructive">Remove</Button>
        </DialogFooter>
      </OpenDialog>
      <OpenDialog label="Taller than the window: its body scrolls, the title and actions stay">
        <DialogHeader>
          <DialogTitle>Suspend 8 trucks</DialogTitle>
          <DialogDescription>
            They can no longer be weighed until they are returned to service.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <ul className="flex flex-col gap-1 text-body">
            {TRUCKS.map((registration) => (
              <li key={registration}>Truck {registration}</li>
            ))}
          </ul>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Suspend the trucks</Button>
        </DialogFooter>
      </OpenDialog>
      <OpenDialog
        label="Information: no close button in the corner, one in the footer"
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle>Discharge started</DialogTitle>
          <DialogDescription>The first weighing can be recorded.</DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton />
      </OpenDialog>
    </div>
  )
}

/**
 * Every state in each theme, open over a page and its surface, behind the overlay. In dark
 * the dialog draws the border of a control, since the overlay barely dims the page. The
 * header is left aligned at every width; at a phone width (below `sm`) the actions stack,
 * the main one on top.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllStates />
    </ThemeMatrix>
  ),
}

/**
 * The real modal dialog, opened from its trigger: over the whole page, behind its
 * overlay, in the theme of the toolbar. The focus stays inside until it is closed, then
 * comes back to the trigger.
 */
export const Modal: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Close the hold</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Close hold 3</DialogTitle>
          <DialogDescription>No more weighings can be recorded on it.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Close the hold</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}
