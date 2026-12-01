import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import * as React from 'react'
import {
  DayPicker,
  getDefaultClassNames,
  type Chevron,
  type DayButton,
  type Root,
  type WeekNumber,
} from 'react-day-picker'

import { Button } from '@portflow/design-system/atoms/button'
import { buttonVariants } from '@portflow/design-system/atoms/button-variants'
import { cn } from '@portflow/design-system/lib/utils'

type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>['variant']
}

/**
 * The shadcn/ui calendar, on react-day-picker: a grid of the days of a month, browsed with
 * the arrow keys (Page Up and Page Down change the month), each day a button the height of a
 * control. Inside a popover it takes no fill of its own.
 */
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  buttonVariant = 'ghost',
  formatters,
  components,
  ...props
}: CalendarProps) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        'group/calendar bg-background p-3 [--cell-size:var(--control-height)] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent',
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString('default', { month: 'short' }),
        ...formatters,
      }}
      classNames={{
        root: cn('w-fit', defaultClassNames.root),
        months: cn('relative flex flex-col gap-4 md:flex-row', defaultClassNames.months),
        month: cn('flex w-full flex-col gap-4', defaultClassNames.month),
        nav: cn(
          'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1',
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          'size-(--cell-size) p-0 select-none aria-disabled:opacity-50',
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          'size-(--cell-size) p-0 select-none aria-disabled:opacity-50',
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          'flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)',
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          'flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-label',
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn('relative rounded-control', defaultClassNames.dropdown_root),
        // The list is the visible control: it draws its own border and the ring of every
        // control, at the width of the token, opaque, over the label that sizes it.
        dropdown: cn(
          'absolute inset-0 cursor-pointer appearance-none rounded-control border border-input bg-transparent pl-2 text-label shadow-control focus-visible:border-ring focus-visible:ring-focus focus-visible:ring-ring focus-visible:outline-hidden [&>option]:bg-popover',
          defaultClassNames.dropdown,
        ),
        caption_label: cn(
          'text-label select-none',
          // The label only sizes the list and draws its chevron: the list shows the value.
          captionLayout !== 'label' &&
            'pointer-events-none border border-transparent text-transparent',
          captionLayout !== 'label' &&
            'flex h-control items-center gap-1 rounded-control pr-1 pl-2 [&>svg]:size-3.5 [&>svg]:text-muted-foreground',
          defaultClassNames.caption_label,
        ),
        month_grid: cn('w-full border-collapse', defaultClassNames.month_grid),
        weekdays: cn('flex', defaultClassNames.weekdays),
        weekday: cn(
          'flex-1 rounded-item text-caption text-text-muted select-none',
          defaultClassNames.weekday,
        ),
        week: cn('mt-2 flex w-full', defaultClassNames.week),
        week_number_header: cn('w-(--cell-size) select-none', defaultClassNames.week_number_header),
        week_number: cn('text-caption text-text-muted select-none', defaultClassNames.week_number),
        day: cn(
          'group/day relative aspect-square h-full w-full p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-control',
          props.showWeekNumber
            ? '[&:nth-child(2)[data-selected=true]_button]:rounded-l-control'
            : '[&:first-child[data-selected=true]_button]:rounded-l-control',
          defaultClassNames.day,
        ),
        range_start: cn('rounded-l-control bg-accent', defaultClassNames.range_start),
        range_middle: cn('rounded-none', defaultClassNames.range_middle),
        range_end: cn('rounded-r-control bg-accent', defaultClassNames.range_end),
        // Today, on the muted fill; a selected today takes the fill of the selection.
        today: cn(
          'rounded-control bg-accent text-accent-foreground data-[selected=true]:rounded-none',
          defaultClassNames.today,
        ),
        outside: cn(
          'text-muted-foreground aria-selected:text-muted-foreground',
          defaultClassNames.outside,
        ),
        disabled: cn('text-muted-foreground opacity-50', defaultClassNames.disabled),
        hidden: cn('invisible', defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: CalendarRoot,
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        WeekNumber: CalendarWeekNumber,
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarRoot({ className, rootRef, ...props }: React.ComponentProps<typeof Root>) {
  return <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />
}

function CalendarChevron({
  className,
  orientation,
  ...props
}: React.ComponentProps<typeof Chevron>) {
  if (orientation === 'left') {
    return <ChevronLeftIcon className={cn('size-4', className)} {...props} />
  }

  if (orientation === 'right') {
    return <ChevronRightIcon className={cn('size-4', className)} {...props} />
  }

  return <ChevronDownIcon className={cn('size-4', className)} {...props} />
}

function CalendarWeekNumber({ children, ...props }: React.ComponentProps<typeof WeekNumber>) {
  return (
    <td {...props}>
      <div className="flex size-(--cell-size) items-center justify-center text-center">
        {children}
      </div>
    </td>
  )
}

/**
 * One day of the calendar: the ghost button, its number in the type of a value. A selected
 * day takes the primary fill; the day the keyboard is on draws the ring of every control,
 * apart from a selected fill by a halo of the page colour, as a filled button does.
 */
function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) {
      ref.current?.focus()
    }
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        'flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 text-control leading-none tabular-nums data-[range-end=true]:rounded-control data-[range-end=true]:rounded-r-control data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground data-[range-start=true]:rounded-control data-[range-start=true]:rounded-l-control data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-accent-foreground',
        // Forced colours drop the fill: a selected day takes the colours of a selection of
        // the system.
        'forced-colors:data-[selected-single=true]:bg-[Highlight] forced-colors:data-[selected-single=true]:text-[HighlightText]',
        // The day the keyboard is on: the ring of every control, with a halo of the page
        // colour that keeps it apart from a selected fill, which has its colour.
        'group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-focus group-data-[focused=true]/day:ring-ring group-data-[focused=true]/day:ring-offset-2 group-data-[focused=true]/day:ring-offset-background group-data-[focused=true]/day:outline-hidden',
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
