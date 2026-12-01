import { Loader2Icon } from 'lucide-react'
import type { ComponentProps, MouseEvent } from 'react'

import { Button } from '@portflow/design-system/atoms/button'
import { cn } from '@portflow/design-system/lib/utils'

// Kept apart from `atoms/button/button.tsx`, which the shadcn CLI writes.

type PendingButtonProps = ComponentProps<typeof Button> & {
  /** The action of the button runs: it cannot be pressed again until it ends. */
  pending: boolean
}

/**
 * A button whose action takes time: a submit button, or an action button bound to the
 * pending state of its mutation. While its action runs, it shows a spinner, says it is
 * busy and cannot be pressed, so that the action is never sent twice.
 *
 * A pending button is `aria-disabled`, not `disabled`: a focused button that becomes
 * `disabled` loses the focus to the page, and a keyboard or screen-reader user their
 * place. It looks disabled, and its click is cancelled, which also stops the Enter of a
 * field from sending its form again. Opacity would dim its focus ring too: while it
 * shows the keyboard focus, it is drawn at full strength, and its spinner says it is busy.
 */
export function PendingButton({
  pending,
  disabled,
  className,
  onClick,
  children,
  ...props
}: PendingButtonProps) {
  const blocked = pending && !disabled

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (blocked) {
      event.preventDefault()

      return
    }

    onClick?.(event)
  }

  return (
    <Button
      disabled={disabled}
      aria-disabled={blocked || undefined}
      aria-busy={pending || undefined}
      className={cn(
        'aria-disabled:pointer-events-none aria-disabled:not-focus-visible:opacity-50',
        className,
      )}
      onClick={handleClick}
      {...props}
    >
      {pending ? <Loader2Icon aria-hidden className="animate-spin" /> : null}
      {children}
    </Button>
  )
}
