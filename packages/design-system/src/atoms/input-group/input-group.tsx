import { cva, type VariantProps } from 'class-variance-authority'
import type * as React from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import { Input } from '@portflow/design-system/atoms/input'
import { cn } from '@portflow/design-system/lib/utils'

// The input group of shadcn/ui (`shadcn add input-group`), adapted once to the tokens. It
// keeps the input, its text addons and its button with an icon: its textarea, and the other
// sizes and variants of its button, are left out until a screen needs them.

// The group draws the control: the look of the input atom (`atoms/input/input.tsx`), which the
// input inside gives up. Change the two together. It takes no `role="group"` (shadcn/ui
// gives it one): a group with no name says nothing to a screen reader, and the input
// already names what its addons say.
function InputGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="input-group"
      className={cn(
        'group/input-group relative flex h-control w-full min-w-0 items-center rounded-control border border-input bg-surface shadow-control transition-colors outline-none dark:bg-input/30',
        // An addon at a side of the input takes the padding of the control there: the
        // input keeps a small gap to it.
        'has-[>[data-align=inline-start]]:[&>input]:ps-2',
        'has-[>[data-align=inline-end]]:[&>input]:pe-2',
        // Hovered, an editable group darkens its border to the colour of the text, as an
        // input; a read-only one keeps its resting border. The condition sits in `:where()`,
        // so the hover keeps the specificity of one pseudo-class: the borders of focus and of
        // an error read the input with `:has()`, weigh more, and keep their colour.
        'hover:not-[:where(:has([data-slot=input-group-control][readonly]))]:border-text',
        // Read-only, the muted fill of a read-only input: its value is shown, not edited.
        'has-[[data-slot=input-group-control][readonly]]:bg-surface-muted',
        // The focus of the input draws the ring of an input around the whole group, along its
        // corners, over a border in `ring`. A button of the group draws its own.
        'has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-focus has-[[data-slot=input-group-control]:focus-visible]:ring-ring',
        // An error draws the border in danger, after focus so that it keeps it; no ring at
        // rest, the ordinary ring on focus.
        'has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive',
        // A disabled input dims the group once, its addons with it.
        'has-[[data-slot=input-group-control]:disabled]:pointer-events-none has-[[data-slot=input-group-control]:disabled]:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  'flex h-auto cursor-text items-center justify-center gap-2 select-none [&>svg:not([class*=size-])]:size-4',
  {
    variants: {
      align: {
        // A button of 24px stands in the middle of the square of 36px at its side.
        'inline-start': 'order-first ps-control-x has-[>button]:ps-1.5',
        'inline-end': 'order-last pe-control-x has-[>button]:pe-1.5',
      },
    },
    defaultVariants: {
      align: 'inline-start',
    },
  },
)

type InputGroupAddonProps = React.ComponentProps<'div'> &
  VariantProps<typeof inputGroupAddonVariants>

/**
 * What sits beside the value, before it (`inline-start`) or after it (`inline-end`). A
 * click on it moves the focus to the input. It is no group of its own (shadcn/ui gives it
 * `role="group"`, which a screen reader would announce with no name): the input names its
 * text as described by, when it says something about the value.
 */
function InputGroupAddon({ className, align = 'inline-start', ...props }: InputGroupAddonProps) {
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the click only moves the focus to the input, which the keyboard reaches by itself
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest('button')) {
          return
        }
        event.currentTarget.parentElement?.querySelector('input')?.focus()
      }}
      {...props}
    />
  )
}

/** A text in an addon: set like the value of the control, in the muted colour. */
function InputGroupText({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'flex items-center gap-2 text-control whitespace-nowrap text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*=size-])]:size-4',
        className,
      )}
      {...props}
    />
  )
}

type InputGroupButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  'variant' | 'size' | 'asChild'
> & {
  /** What pressing it does: its icon says it to the eye only. */
  'aria-label': string
}

/**
 * A button in an addon, its icon as its child: a ghost button of 24px, muted as the text of
 * an addon, which takes the colour of the text when hovered. Put after the input, it is
 * reached with Tab after it. It draws its own focus ring, inside the group. The screen
 * disables it with its input: the group then dims the two once.
 */
function InputGroupButton({ className, type = 'button', ...props }: InputGroupButtonProps) {
  return (
    <Button
      type={type}
      variant="ghost"
      size="icon"
      data-slot="input-group-button"
      className={cn(
        // Pressed over the height of the control: 6px more on each side, up to the border of
        // the group and clear of the value (the `pe-2` of the input).
        'relative after:absolute after:-inset-1.5',
        'size-6 rounded-item text-text-muted hover:bg-transparent hover:text-text group-has-[[data-slot=input-group-control]:disabled]/input-group:opacity-100',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The input of the group: the input atom, which leaves its border, its fill, its shadow and
 * its focus ring to the group. It keeps its transparent outline on focus, which forced
 * colours paint.
 */
function InputGroupInput({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        'h-full flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:[--focus-ring-width:0px] disabled:opacity-100 dark:bg-transparent [&[readonly]]:bg-transparent',
        className,
      )}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText }
