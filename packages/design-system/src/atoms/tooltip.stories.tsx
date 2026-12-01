import type { Meta, StoryObj } from '@storybook/react-vite'
import { BanIcon, DownloadIcon, PrinterIcon } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@portflow/design-system/atoms/tooltip'
import { cn } from '@portflow/design-system/lib/utils'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Tooltip',
  component: Tooltip,
  // The stories show every state themselves: no control would change them.
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

type Side = NonNullable<ComponentProps<typeof TooltipContent>['side']>

/**
 * The room a stage leaves on the side of its tooltip, so that it does not cover the next.
 * Above or below, the trigger is centred, so that a tooltip wider than it stays centred on
 * it at a phone width.
 */
const STAGE_ROOM: Record<Side, string> = {
  top: 'justify-center pt-12',
  bottom: 'justify-center pb-24',
  right: 'pr-40',
  left: 'pl-40 justify-end',
}

type OpenTooltipProps = Readonly<{
  label: string
  side: Side
  trigger: ReactNode
  children: ReactNode
}>

/**
 * A tooltip held open and drawn inside the panel of its theme: its portal renders into the
 * stage, under the `data-theme` of the panel, where the body would take the theme of the
 * toolbar. Radix still places it next to its trigger, as in the window. It keeps its side:
 * held open on a long page, it would flip at the edge of the window as the page scrolls.
 */
function OpenTooltip({ label, side, trigger, children }: OpenTooltipProps) {
  const [stage, setStage] = useState<HTMLDivElement | null>(null)

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-text-muted">{label}</figcaption>
      <div ref={setStage} className={cn('flex', STAGE_ROOM[side])}>
        <Tooltip open>
          <TooltipTrigger asChild>{trigger}</TooltipTrigger>
          {stage && (
            <TooltipContent container={stage} side={side} avoidCollisions={false}>
              {children}
            </TooltipContent>
          )}
        </Tooltip>
      </div>
    </figure>
  )
}

// An invented label, longer than its button.
const LONG_LABEL = 'Record the weighing of truck AB-123-CD'

/**
 * Every state of the tooltip, open: a short hint above its trigger, the whole label of a
 * truncated button, a long hint that wraps, and a hint beside an icon button.
 */
function AllStates() {
  return (
    <div className="flex flex-col gap-4">
      <OpenTooltip
        label="A short hint, above its trigger"
        side="top"
        trigger={<Button variant="outline">Export</Button>}
      >
        Export the weighings as a spreadsheet
      </OpenTooltip>
      <OpenTooltip
        label="The whole label of a truncated button"
        side="top"
        trigger={<Button className="max-w-40">{LONG_LABEL}</Button>}
      >
        {LONG_LABEL}
      </OpenTooltip>
      <OpenTooltip
        label="A long hint wraps within 320px, below its trigger"
        side="bottom"
        trigger={
          <Button variant="secondary">
            <DownloadIcon aria-hidden />
            Export
          </Button>
        }
      >
        Export the weighings of hold 3 as a spreadsheet: one row per truck, with its gross, tare and
        net tonnage
      </OpenTooltip>
      <OpenTooltip
        label="Beside an icon button"
        side="right"
        trigger={
          <Button variant="ghost" size="icon" aria-label="Suspend the truck">
            <BanIcon aria-hidden />
          </Button>
        }
      >
        Suspend the truck
      </OpenTooltip>
    </div>
  )
}

/**
 * Every state in each theme, on the page and on a surface (a card, a table). The tooltip
 * is inverted: the text colour as its fill, the page colour as its text.
 */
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
 * The real tooltips of a toolbar, in the theme of the toolbar: on hover, the first waits
 * 300ms, the next ones open at once; on keyboard focus, a tooltip shows at once and Escape
 * hides it.
 */
export const OnHoverAndFocus: Story = {
  render: () => (
    <div className="flex gap-2 pt-12">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Export">
            <DownloadIcon aria-hidden />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Export the weighings as a spreadsheet</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Print">
            <PrinterIcon aria-hidden />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Print the weighing tickets</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Suspend the truck">
            <BanIcon aria-hidden />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Suspend the truck</TooltipContent>
      </Tooltip>
    </div>
  ),
}
