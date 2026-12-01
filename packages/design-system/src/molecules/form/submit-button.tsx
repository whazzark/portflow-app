import { useStore } from '@tanstack/react-form'
import type { ComponentProps } from 'react'

import { PendingButton } from '@portflow/design-system/atoms/pending-button'
import { cn } from '@portflow/design-system/lib/utils'

import { useFormContext } from './contexts'

type SubmitButtonProps = Omit<ComponentProps<typeof PendingButton>, 'pending' | 'type'>

/**
 * The button that submits the form: unavailable, with a spinner, while the form is sent.
 * It keeps the width of its label, at the start of the form that stacks its fields
 * (`self-start`); a screen that wants it across the form gives it `self-stretch`. It
 * stands 24px under the last field: its own 8px (`mt-2`) in the 16px between fields.
 */
export function SubmitButton({ className, ...props }: SubmitButtonProps) {
  const form = useFormContext()
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting)

  return (
    <PendingButton
      type="submit"
      pending={isSubmitting}
      className={cn('mt-2 self-start', className)}
      {...props}
    />
  )
}
