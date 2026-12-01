import { CalendarIcon } from 'lucide-react'
import { type ComponentProps, createContext, use, useId, useState } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import { Calendar } from '@portflow/design-system/atoms/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@portflow/design-system/atoms/popover'
import { cn } from '@portflow/design-system/lib/utils'

import { clearServerError } from './clear-server-error'
import { useFieldContext } from './contexts'
import { dateOfValue, formatDate, valueOfDate } from './date-value'
import { useFieldIds } from './field-ids-context'
import { useControlState } from './use-control-state'

/** Whether the calendar is open, and the id of the text that shows the date on the trigger. */
type DatePickerState = { open: boolean; setOpen: (open: boolean) => void; valueId: string }

const DatePickerContext = createContext<DatePickerState | null>(null)

function useDatePicker(part: string): DatePickerState {
  const state = use(DatePickerContext)
  if (state === null) {
    throw new Error(`A <field.${part}> is rendered outside its <field.DatePicker>`)
  }

  return state
}

type FieldDatePickerProps = Omit<ComponentProps<typeof Popover>, 'open' | 'defaultOpen'>

/**
 * A date chosen in a calendar, in a popover, bound to the field: its value is the day
 * chosen, `YYYY-MM-DD`, the empty string while none is (`date-value.ts`). The caller
 * composes its two parts inside: `field.DatePickerTrigger`, then `field.DatePickerCalendar`.
 */
export function FieldDatePicker({ onOpenChange, ...props }: FieldDatePickerProps) {
  const [open, setOpen] = useState(false)
  const valueId = useId()

  return (
    <DatePickerContext value={{ open, setOpen, valueId }}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          onOpenChange?.(next)
        }}
        {...props}
      />
    </DatePickerContext>
  )
}

type FieldDatePickerTriggerProps = Omit<
  ComponentProps<typeof Button>,
  'id' | 'onBlur' | 'children' | 'variant' | 'size' | 'asChild'
> & {
  /** What the trigger shows while no date is chosen. */
  placeholder: string
}

/**
 * The button that opens the calendar, bound to the field: its id, its error and what
 * describes it. It is named by the label of the field and the date it shows, or its
 * placeholder, in the muted colour. It looks like the other controls of a form. Opening the
 * calendar moves the focus into it: that is not leaving the field, so it shows its error
 * only once the focus leaves it with the calendar closed.
 */
export function FieldDatePickerTrigger({
  placeholder,
  className,
  disabled,
  ...props
}: FieldDatePickerTriggerProps) {
  const field = useFieldContext<string>()
  const control = useControlState(disabled)
  const { label } = useFieldIds()
  const { open, valueId } = useDatePicker('DatePickerTrigger')
  const date = dateOfValue(field.state.value)

  return (
    <PopoverTrigger asChild>
      <Button
        variant="outline"
        aria-labelledby={`${label} ${valueId}`}
        data-placeholder={date === undefined ? '' : undefined}
        onBlur={() => {
          if (!open) {
            field.handleBlur()
          }
        }}
        className={cn(
          // The look of an input: its fill, its padding, the type of a value, the text at the
          // start and the icon at the end.
          'w-full justify-between bg-surface px-control-x text-control data-[placeholder]:text-muted-foreground',
          // Hovered, its border darkens, as an input's; it keeps its fill. While the calendar is
          // open, the border keeps the colour of the focus, as the trigger of a select.
          'hover:bg-surface hover:text-text hover:not-aria-invalid:border-text dark:hover:bg-input/35 data-[placeholder]:hover:text-muted-foreground',
          'data-[state=open]:not-aria-invalid:border-ring',
          className,
        )}
        {...control}
        {...props}
      >
        <span id={valueId} className="min-w-0 truncate">
          {date === undefined ? placeholder : formatDate(date)}
        </span>
        <CalendarIcon aria-hidden className="text-muted-foreground" />
      </Button>
    </PopoverTrigger>
  )
}

type FieldDatePickerCalendarProps = Omit<
  ComponentProps<typeof Calendar>,
  'mode' | 'selected' | 'onSelect' | 'required'
> & {
  container?: ComponentProps<typeof PopoverContent>['container']
}

/**
 * The calendar, in the popover, bound to the field. It opens on the month of the date, and
 * moves the focus to that day, or to today. Choosing a day sets the field, closes it and
 * gives the focus back to the trigger. It is a dialog named by the label of the field.
 */
export function FieldDatePickerCalendar({ container, ...props }: FieldDatePickerCalendarProps) {
  const field = useFieldContext<string>()
  const { input, label } = useFieldIds()
  const { setOpen } = useDatePicker('DatePickerCalendar')
  const selected = dateOfValue(field.state.value)

  return (
    <PopoverContent
      aria-labelledby={label}
      align="start"
      container={container}
      className="w-auto p-0"
      onOpenAutoFocus={(event) => {
        // The focus goes to the day the calendar is on (the date, or today), so that the
        // arrow keys move between the days at once.
        event.preventDefault()
        const target = event.currentTarget
        if (target instanceof HTMLElement) {
          target.querySelector<HTMLElement>('[role=grid] button[tabindex="0"]')?.focus()
        }
      }}
      onCloseAutoFocus={() => {
        // Closed by a click or a focus outside, the focus does not come back to the trigger:
        // the field has been left. Radix moves it back after this call, when it does.
        setTimeout(() => {
          if (document.activeElement?.id !== input) {
            field.handleBlur()
          }
        })
      }}
    >
      <Calendar
        mode="single"
        selected={selected}
        defaultMonth={selected}
        onSelect={(date: Date | undefined) => {
          // Choosing the date already chosen keeps it.
          if (date !== undefined) {
            clearServerError(field)
            field.handleChange(valueOfDate(date))
          }
          setOpen(false)
        }}
        {...props}
      />
    </PopoverContent>
  )
}
