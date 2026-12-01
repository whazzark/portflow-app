import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@portflow/design-system/atoms/popover'

/** A popover that holds a short form: a title, a description and one button. */
function FilterPopover({ container }: Readonly<{ container?: HTMLElement }>) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Filters</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Filters" container={container}>
        <PopoverHeader>
          <PopoverTitle>Filters</PopoverTitle>
          <PopoverDescription>Narrow the list of rotations.</PopoverDescription>
        </PopoverHeader>
        <Button>Apply</Button>
      </PopoverContent>
    </Popover>
  )
}

test('a popover opens from its trigger with the keyboard, and says so on the trigger', async () => {
  render(<FilterPopover />)

  const trigger = screen.getByRole('button', { name: 'Filters' })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')

  expect(await screen.findByRole('dialog', { name: 'Filters' })).toBeInTheDocument()
  expect(trigger).toHaveAttribute('aria-expanded', 'true')
})

test('a popover takes the focus when it opens', async () => {
  render(<FilterPopover />)

  await userEvent.click(screen.getByRole('button', { name: 'Filters' }))

  const dialog = await screen.findByRole('dialog', { name: 'Filters' })
  expect(dialog).toContainElement(document.activeElement as HTMLElement)
})

test('Escape closes a popover and gives the focus back to its trigger', async () => {
  render(<FilterPopover />)

  const trigger = screen.getByRole('button', { name: 'Filters' })
  await userEvent.click(trigger)
  await screen.findByRole('dialog', { name: 'Filters' })
  await userEvent.keyboard('{Escape}')

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()
})

test('a popover takes the border, the corners and the shadow of what floats', async () => {
  render(<FilterPopover />)

  await userEvent.click(screen.getByRole('button', { name: 'Filters' }))

  const dialog = await screen.findByRole('dialog', { name: 'Filters' })
  expect(dialog).toHaveClass(
    'border-border-strong',
    'rounded-overlay',
    'shadow-overlay',
    'text-body',
    'outline-hidden',
  )
  expect(dialog).not.toHaveClass('rounded-md', 'shadow-md')
})

test('the title and the description of a popover take their type roles', async () => {
  render(<FilterPopover />)

  await userEvent.click(screen.getByRole('button', { name: 'Filters' }))
  await screen.findByRole('dialog', { name: 'Filters' })

  expect(screen.getByText('Narrow the list of rotations.')).toHaveClass(
    'text-body',
    'text-text-muted',
  )
  const title = document.querySelector('[data-slot=popover-title]')
  expect(title).toHaveClass('text-label')
  expect(title).not.toHaveClass('font-medium')
})

// Reduced motion: the popover still fades, but neither zooms nor slides from its trigger.
test('a popover fades without zooming or sliding when the user asks for reduced motion', async () => {
  render(<FilterPopover />)

  await userEvent.click(screen.getByRole('button', { name: 'Filters' }))

  const dialog = await screen.findByRole('dialog', { name: 'Filters' })
  expect(dialog).toHaveClass(
    'motion-reduce:data-[state=open]:zoom-in-100',
    'motion-reduce:data-[state=closed]:zoom-out-100',
    'motion-reduce:data-[side=bottom]:slide-in-from-top-0',
    'motion-reduce:data-[side=top]:slide-in-from-bottom-0',
  )
})

// The portal renders into the body, which takes the theme of the document; a container
// renders it inside an element of another theme (a panel of the Variants story).
test('a popover renders into the container it is given', async () => {
  const container = document.createElement('div')
  container.dataset.theme = 'dark'
  document.body.append(container)
  render(<FilterPopover container={container} />)

  await userEvent.click(screen.getByRole('button', { name: 'Filters' }))

  expect(container).toContainElement(await screen.findByRole('dialog', { name: 'Filters' }))
  container.remove()
})
