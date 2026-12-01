import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { Button } from '@portflow/design-system/atoms/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@portflow/design-system/atoms/tooltip'

/** The hint of an export button, open. */
function OpenExportTooltip() {
  return (
    <TooltipProvider>
      <Tooltip open>
        <TooltipTrigger asChild>
          <Button>Export</Button>
        </TooltipTrigger>
        <TooltipContent>Export the weighings as a spreadsheet</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/** The element the tooltip draws: the role `tooltip` is a hidden copy of its text. */
async function findContent(): Promise<HTMLElement> {
  await screen.findByRole('tooltip')
  const content = document.querySelector<HTMLElement>('[data-slot=tooltip-content]')
  expect(content).not.toBeNull()

  return content as HTMLElement
}

test('a tooltip shows when its trigger gets the focus, and hides with Escape', async () => {
  render(
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button>Export</Button>
        </TooltipTrigger>
        <TooltipContent>Export the weighings as a spreadsheet</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  )

  await userEvent.tab()
  expect(await screen.findByRole('tooltip')).toHaveTextContent(
    'Export the weighings as a spreadsheet',
  )
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
})

test('the trigger is described by the text of its tooltip', async () => {
  render(<OpenExportTooltip />)

  await screen.findByRole('tooltip')
  expect(screen.getByRole('button', { name: 'Export' })).toHaveAccessibleDescription(
    'Export the weighings as a spreadsheet',
  )
})

test('a tooltip takes the type, the corners and the shadow of what floats', async () => {
  render(<OpenExportTooltip />)

  const content = await findContent()
  expect(content).toHaveClass('text-caption', 'rounded-overlay', 'shadow-overlay')
  expect(content).not.toHaveClass('text-xs', 'rounded-md')
})

// In the dark theme the near-white fill stands out from the page by itself: a black
// shadow under it would only blur its edge. `dark:` follows the nearest theme, in a panel
// as under the body.
test('a tooltip casts the shadow of what floats in the light theme, none in the dark theme', async () => {
  render(<OpenExportTooltip />)

  const content = await findContent()
  expect(content).toHaveClass('shadow-overlay', 'dark:shadow-none')
})

// Inverted: the text colour as the fill, the page colour as the text. The pair is the one
// of text on the page (contrast.test.ts), in both themes.
test('a tooltip is drawn in the inverted colours of the theme, by their semantic names', async () => {
  render(<OpenExportTooltip />)

  const content = await findContent()
  expect(content).toHaveClass('bg-text', 'text-background')
  expect(content).not.toHaveClass('bg-foreground')
  expect(content.className).not.toMatch(/(^|\s)dark:(bg|text|border)-/)
})

// Forced colours drop the fill: a transparent border, which they paint, keeps the edge of
// the tooltip seen.
test('a tooltip keeps its edge in forced colours', async () => {
  render(<OpenExportTooltip />)

  const content = await findContent()
  expect(content).toHaveClass('border', 'border-transparent')
})

// The arrow is the triangle Radix draws at the edge of the content, in the fill of the
// tooltip: no square turned and moved by an arbitrary translate. Forced colours paint it
// as the border.
test('the arrow of a tooltip is a plain triangle in its fill, painted when forced', async () => {
  render(<OpenExportTooltip />)

  const content = await findContent()
  const arrow = content.querySelector('svg')
  expect(arrow).toHaveClass('fill-text', 'forced-colors:fill-[CanvasText]')
  expect(arrow?.getAttribute('class')).not.toMatch(/translate-|rotate-|bg-/)
})

// A long hint wraps within 320px (narrower than a phone), or within the room the window
// leaves when zoomed in, and a long word breaks rather than overflow.
test('a long tooltip wraps within a maximum width', async () => {
  render(<OpenExportTooltip />)

  const content = await findContent()
  expect(content).toHaveClass(
    'max-w-[min(var(--container-xs),var(--radix-tooltip-content-available-width))]',
    'wrap-break-word',
  )
})

// Reduced motion: the tooltip still fades, but neither zooms nor slides from its trigger.
test('a tooltip fades without zooming or sliding when the user asks for reduced motion', async () => {
  render(<OpenExportTooltip />)

  const content = await findContent()
  expect(content).toHaveClass(
    'motion-reduce:zoom-in-100',
    'motion-reduce:data-[state=closed]:zoom-out-100',
    'motion-reduce:data-[side=bottom]:slide-in-from-top-0',
    'motion-reduce:data-[side=left]:slide-in-from-right-0',
    'motion-reduce:data-[side=right]:slide-in-from-left-0',
    'motion-reduce:data-[side=top]:slide-in-from-bottom-0',
  )
})

// A pointer crossing a toolbar does not flash every hint: on hover the tooltip waits a
// moment; on keyboard focus it shows at once (the first test).
test('a tooltip waits a moment before it shows on hover', async () => {
  render(
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button>Export</Button>
        </TooltipTrigger>
        <TooltipContent>Export the weighings as a spreadsheet</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  )

  await userEvent.hover(screen.getByRole('button', { name: 'Export' }))
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  expect(await screen.findByRole('tooltip', {}, { timeout: 2000 })).toHaveTextContent(
    'Export the weighings as a spreadsheet',
  )
})

// The portal renders into the body, which takes the theme of the document; a container
// renders it inside an element of another theme (a panel of the Variants story).
test('a tooltip renders into the container it is given', async () => {
  const container = document.createElement('div')
  container.dataset.theme = 'dark'
  document.body.append(container)
  render(
    <TooltipProvider>
      <Tooltip open>
        <TooltipTrigger asChild>
          <Button>Export</Button>
        </TooltipTrigger>
        <TooltipContent container={container}>Export the weighings as a spreadsheet</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  )

  const content = await findContent()
  expect(container).toContainElement(content)
  container.remove()
})

// A balanced text leaves its box at the maximum width, with an empty band on the right;
// `text-pretty` fills the lines and only avoids a last word alone.
test('a long tooltip fills its lines, with no empty band on the right', async () => {
  render(<OpenExportTooltip />)

  const content = await findContent()
  expect(content).toHaveClass('text-pretty')
  expect(content).not.toHaveClass('text-balance')
})
