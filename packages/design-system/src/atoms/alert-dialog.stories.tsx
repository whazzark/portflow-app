import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type ReactNode } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@portflow/design-system/atoms/alert-dialog'
import { Button } from '@portflow/design-system/atoms/button'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

/*
 * The labels are placeholders: which actions are confirmed, and their words, belong to the
 * specs and the approved mock-ups.
 */

const meta = {
  title: 'Atoms/Alert dialog',
  component: AlertDialog,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof AlertDialog>

export default meta
type Story = StoryObj<typeof meta>

type PageSampleProps = Readonly<{
  label: string
  trigger: string
  children: ReactNode
}>

/**
 * A page of the panel, with a surface and the trigger of one alert dialog, which opens in
 * a portal into that page, so that it takes the theme of the panel. An alert dialog is
 * always modal, so the samples cannot all stand open at once: each opens from its trigger,
 * and the page around waits until it closes. The page is a containing block
 * (`transform-gpu`): the dialog and its overlay sit in it, as in the window.
 */
function PageSample({ label, trigger, children }: PageSampleProps) {
  const [page, setPage] = useState<HTMLDivElement | null>(null)

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{label}</figcaption>
      <div
        ref={setPage}
        className="relative h-80 transform-gpu overflow-hidden rounded-card border bg-background p-3"
      >
        <AlertDialog>
          <ThemeMatrixSurface>
            <p className="text-section-title">Draft 12</p>
            <p className="text-body text-text-muted">Last changed today.</p>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="self-start">
                {trigger}
              </Button>
            </AlertDialogTrigger>
          </ThemeMatrixSurface>
          {page && <AlertDialogContent container={page}>{children}</AlertDialogContent>}
        </AlertDialog>
      </div>
    </figure>
  )
}

/** Every state of the alert dialog, each opened from its trigger in a page. */
function AllStates() {
  return (
    <div className="flex flex-col gap-4">
      <PageSample label="A destructive action: the confirm action in danger" trigger="Delete">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete the draft?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </PageSample>
      <PageSample
        label="An irreversible step that destroys nothing: the primary action"
        trigger="Publish"
      >
        <AlertDialogHeader>
          <AlertDialogTitle>Publish the draft?</AlertDialogTitle>
          <AlertDialogDescription>
            It can no longer be changed once published.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Publish</AlertDialogAction>
        </AlertDialogFooter>
      </PageSample>
      <PageSample
        label="A long title and description: they wrap, the actions stay whole"
        trigger="Archive"
      >
        <AlertDialogHeader>
          <AlertDialogTitle>
            Archive the draft and every version saved since it was created on Monday?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Its versions leave the list and can no longer be opened, compared or restored. The
            people who follow it are not told.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep the draft</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Archive the draft</AlertDialogAction>
        </AlertDialogFooter>
      </PageSample>
    </div>
  )
}

/**
 * Every state in each theme, on a page and its surface. Each alert dialog opens from its
 * trigger, into its page, behind the overlay; the focus is on Cancel. In dark it draws the
 * border of a control, since the overlay barely dims the page. The header is left aligned
 * at every width; at a phone width (below `sm`) the actions stack, the confirm one on top.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <AllStates />
    </ThemeMatrix>
  ),
}

/**
 * The real alert dialog, opened from its trigger: over the whole page, behind its overlay,
 * in the theme of the toolbar. The focus goes to Cancel and stays inside; a click outside
 * does nothing; Escape or an action closes it, and the focus comes back to the trigger.
 */
export const Modal: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Delete the draft</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete the draft?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
}
