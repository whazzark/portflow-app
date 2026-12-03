import { CheckIcon, ChevronDownIcon } from 'lucide-react'
import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from '@portflow/design-system/atoms/command'
import { Popover, PopoverContent, PopoverTrigger } from '@portflow/design-system/atoms/popover'
import { cn } from '@portflow/design-system/lib/utils'

import { clearServerError } from './clear-server-error'
import { useFieldContext } from './contexts'
import { useFieldIds } from './field-ids-context'
import { useControlState } from './use-control-state'

/**
 * What the parts of one combobox share: whether its list is open, whether it takes several
 * values, whether nothing is chosen, which values are, and how an option is chosen.
 */
type ComboboxState = {
  contentId: string
  open: boolean
  setOpen: (open: boolean) => void
  multiple: boolean
  empty: boolean
  isChosen: (value: string) => boolean
  choose: (value: string) => void
}

const ComboboxContext = createContext<ComboboxState | null>(null)

function useCombobox(part: string): ComboboxState {
  const state = use(ComboboxContext)
  if (state === null) {
    throw new Error(
      `A <field.${part}> is rendered outside its <field.Combobox> or <field.MultiCombobox>`,
    )
  }

  return state
}

/** `defaultOpen` opens the list on the first render (a story holds it open). */
type FieldComboboxProps = Omit<ComponentProps<typeof Popover>, 'open'>

type ComboboxRootProps = FieldComboboxProps & {
  state: Omit<ComboboxState, 'contentId' | 'open' | 'setOpen'>
}

/** The popover of a combobox, and the state its parts read. */
function ComboboxRoot({ state, defaultOpen = false, onOpenChange, ...props }: ComboboxRootProps) {
  const [open, setOpen] = useState(defaultOpen)
  const contentId = useId()

  return (
    <ComboboxContext value={{ ...state, contentId, open, setOpen }}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          onOpenChange?.(next)
        }}
        {...props}
      />
    </ComboboxContext>
  )
}

/**
 * One value chosen in a list to search, in a popover, bound to the field: its value is the
 * value of the option chosen, the empty string while none is. Choosing an option closes
 * the list; choosing it again keeps it. The caller composes its parts inside:
 * `field.ComboboxTrigger` around a `field.ComboboxValue`, then `field.ComboboxContent`
 * with its `field.ComboboxInput` and its `field.ComboboxList` of `field.ComboboxItem`.
 */
export function FieldCombobox(props: FieldComboboxProps) {
  const field = useFieldContext<string>()
  const value = field.state.value

  return (
    <ComboboxRoot
      state={{
        multiple: false,
        empty: value === '',
        isChosen: (option) => option === value,
        choose: (option) => {
          // Choosing the value already chosen keeps it.
          if (option !== value) {
            clearServerError(field)
            field.handleChange(option)
          }
        },
      }}
      {...props}
    />
  )
}

/**
 * Several values chosen in a list to search, in a popover, bound to the field: its value
 * is the values of the options chosen, in the order they were chosen, empty while none
 * is. Choosing an option adds it, or removes it once chosen, and keeps the list open. Its
 * parts are those of `field.Combobox`.
 */
export function FieldMultiCombobox(props: FieldComboboxProps) {
  const field = useFieldContext<ReadonlyArray<string>>()
  const values = field.state.value

  return (
    <ComboboxRoot
      state={{
        multiple: true,
        empty: values.length === 0,
        isChosen: (option) => values.includes(option),
        choose: (option) => {
          clearServerError(field)
          field.handleChange(
            values.includes(option)
              ? values.filter((chosen) => chosen !== option)
              : [...values, option],
          )
        },
      }}
      {...props}
    />
  )
}

type FieldComboboxTriggerProps = Omit<
  ComponentProps<typeof Button>,
  'id' | 'onBlur' | 'variant' | 'size' | 'asChild' | 'role'
>

/**
 * The button that opens the list, a combobox bound to the field: its id (named by the
 * label of the field), its error and what describes it. It looks like the trigger of a
 * select; Enter, Space or an arrow key opens the list. Opening it moves the focus into the
 * list: that is not leaving the field, so it shows its error only once the focus leaves it
 * with the list closed.
 */
export function FieldComboboxTrigger({
  className,
  disabled,
  onKeyDown,
  children,
  ...props
}: FieldComboboxTriggerProps) {
  const field = useFieldContext<unknown>()
  const control = useControlState(disabled)
  const { contentId, open, setOpen, empty } = useCombobox('ComboboxTrigger')

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    onKeyDown?.(event)
    if (!event.defaultPrevented && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      setOpen(true)
    }
  }

  return (
    <PopoverTrigger asChild>
      <Button
        variant="outline"
        // The combobox pattern on a button, as the trigger of a select: an input would be
        // typed into, and the search is in the list.
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
        role="combobox"
        aria-expanded={open}
        aria-controls={open ? contentId : undefined}
        data-placeholder={empty ? '' : undefined}
        onBlur={() => {
          if (!open) {
            field.handleBlur()
          }
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          // The look of the trigger of a select: its fill, its padding, the type of a value, the
          // text at the start and the icon at the end.
          'w-full justify-between bg-surface px-control-x text-control data-[placeholder]:text-muted-foreground',
          // Hovered, its border darkens; it keeps its fill. While the list is open, the border
          // keeps the colour of the focus, so that the list reads as the one of this field.
          'hover:bg-surface hover:text-text hover:not-aria-invalid:border-text dark:hover:bg-input/35 data-[placeholder]:hover:text-muted-foreground',
          'data-[state=open]:not-aria-invalid:border-ring',
          className,
        )}
        {...control}
        {...props}
      >
        {children}
        <ChevronDownIcon aria-hidden className="text-muted-foreground" />
      </Button>
    </PopoverTrigger>
  )
}

type FieldComboboxValueProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** What the trigger shows while nothing is chosen. */
  placeholder: string
  /** What the trigger shows once a value is chosen: the screen writes it from its data. */
  children?: ReactNode
}

/**
 * What the trigger shows: the text of what is chosen, which the screen writes from its
 * data, or the placeholder while nothing is. It is cut short when it is longer than the
 * trigger.
 */
export function FieldComboboxValue({
  placeholder,
  children,
  className,
  ...props
}: FieldComboboxValueProps) {
  const { empty } = useCombobox('ComboboxValue')

  return (
    <span data-slot="combobox-value" className={cn('min-w-0 truncate', className)} {...props}>
      {empty ? placeholder : children}
    </span>
  )
}

/**
 * Runs `check` a moment after it is asked to, unless the component has been removed by then.
 * Asked once the component is removed, it starts nothing: Radix tells that a list has closed
 * from a timer of its own, which outlives the field.
 */
function useCheckLater(check: () => void): () => void {
  const mounted = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // A layout effect: its cleanup runs as the component is removed, before any timer can.
  useLayoutEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
      clearTimeout(timer.current)
    }
  }, [])

  return () => {
    if (mounted.current) {
      timer.current = setTimeout(check)
    }
  }
}

type FieldComboboxContentProps = Omit<ComponentProps<typeof Command>, 'label'> &
  Pick<
    ComponentProps<typeof PopoverContent>,
    'container' | 'align' | 'side' | 'avoidCollisions' | 'onOpenAutoFocus'
  > & {
    /** The name of the search, read by assistive technologies: what its placeholder says. */
    label: string
  }

/**
 * The list to search, in the popover: a dialog named by the label of the field, as wide as
 * its trigger. It opens with the focus in its search. Closed by a click or a focus outside,
 * the field has been left.
 */
export function FieldComboboxContent({
  label,
  container,
  align = 'start',
  side,
  avoidCollisions,
  onOpenAutoFocus,
  className,
  ...props
}: FieldComboboxContentProps) {
  const field = useFieldContext<unknown>()
  const ids = useFieldIds()
  const { contentId } = useCombobox('ComboboxContent')
  // This component stays while its list is closed, unlike the content of the popover: closing
  // the list does not cancel the check, removing the field does.
  const checkLeftLater = useCheckLater(() => {
    if (document.activeElement?.id !== ids.input) {
      field.handleBlur()
    }
  })

  return (
    <PopoverContent
      id={contentId}
      aria-labelledby={ids.label}
      align={align}
      side={side}
      avoidCollisions={avoidCollisions}
      onOpenAutoFocus={onOpenAutoFocus}
      container={container}
      className="w-(--radix-popover-trigger-width) min-w-48 p-0"
      // Closed by a click or a focus outside, the focus does not come back to the trigger:
      // the field has been left. Radix moves it back after this call, when it does.
      onCloseAutoFocus={checkLeftLater}
    >
      <Command label={label} className={className} {...props} />
    </PopoverContent>
  )
}

type FieldComboboxInputProps = ComponentProps<typeof CommandInput>

/** The search of the list: typing narrows the options to those whose text matches. */
export function FieldComboboxInput(props: FieldComboboxInputProps) {
  useCombobox('ComboboxInput')

  return <CommandInput {...props} />
}

type FieldComboboxListProps = Omit<ComponentProps<typeof CommandList>, 'label'>

/**
 * The options, a listbox named by the label of the field, which says when it takes several
 * values. The arrow keys move between its options, Enter chooses one.
 */
export function FieldComboboxList(props: FieldComboboxListProps) {
  const { label } = useFieldIds()
  const { multiple } = useCombobox('ComboboxList')

  return (
    <CommandList aria-labelledby={label} aria-multiselectable={multiple || undefined} {...props} />
  )
}

type FieldComboboxItemProps = Omit<ComponentProps<typeof CommandItem>, 'value' | 'onSelect'> & {
  /** The value the field takes when this option is chosen. */
  value: string
}

/**
 * One option: its `value` is what the field takes, its text what the search matches (with
 * its `keywords`), so two options of a list show two different texts. A chosen option is
 * checked, a check at its end.
 */
export function FieldComboboxItem({ value, children, ...props }: FieldComboboxItemProps) {
  const { isChosen, choose, setOpen, multiple } = useCombobox('ComboboxItem')
  const chosen = isChosen(value)

  return (
    <CommandItem
      aria-checked={chosen}
      onSelect={() => {
        choose(value)
        if (!multiple) {
          setOpen(false)
        }
      }}
      {...props}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <CheckIcon aria-hidden className={cn('ml-auto', !chosen && 'invisible')} />
    </CommandItem>
  )
}
