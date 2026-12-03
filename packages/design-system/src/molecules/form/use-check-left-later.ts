import { useLayoutEffect, useRef } from 'react'

import { useFieldContext } from './contexts'
import { useFieldIds } from './field-ids-context'

/**
 * Checks, a moment after it is asked to, whether the field has been left: the focus is not on
 * its control. For a control that opens a popover, asked as the popover closes
 * (`onCloseAutoFocus`): closed by a click or a focus outside, the focus does not come back to
 * the control; otherwise Radix moves it back after this call.
 *
 * Removing the component that calls this hook cancels the check, so call it in one that stays
 * while the popover is closed, never inside its content. Asked once that component is removed,
 * it starts nothing: Radix tells that a popover has closed from a timer of its own, which
 * outlives the field.
 */
export function useCheckLeftLater(): () => void {
  const field = useFieldContext<unknown>()
  const { input } = useFieldIds()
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
      timer.current = setTimeout(() => {
        if (document.activeElement?.id !== input) {
          field.handleBlur()
        }
      })
    }
  }
}
