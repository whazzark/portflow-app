import { toast } from 'sonner'

// The toasts the app shows, through the `Toaster` of `atoms/sonner`, rendered once near the
// root. Kept apart from that file, which the shadcn CLI writes.

// Every toast can be closed before its time: a 24px circle on its corner, which the
// `Toaster` draws in the colours of the toast.
const CLOSABLE = { closeButton: true } as const

/**
 * Tells something with no state and nothing to do: a step that started, a note on the
 * screen, such as "Export started". It keeps the colours of the surface. Prefer a toast
 * of a state when there is one. Needs the `Toaster`, rendered once near the root.
 */
export function showNeutralToast(message: string) {
  return toast(message, CLOSABLE)
}

type UndoToast = {
  /** What was just done, such as "Weighing deleted". */
  message: string
  /** The label of the action, such as "Undo". */
  undoLabel: string
  onUndo: () => void
}

// How long the undo toast offers its action: twice the 4 seconds of the other toasts, the
// time to read what was done, then to reach its action.
const UNDO_DURATION_MS = 8_000

/**
 * Tells that an action was done and offers to undo it for 8 seconds, twice as long as the
 * other toasts stay: a visible correction path rather than a confirmation dialog. Its time
 * stops while the pointer or the focus is on the toasts. Needs the `Toaster`, rendered
 * once near the root.
 */
export function showUndoToast({ message, undoLabel, onUndo }: UndoToast) {
  return toast(message, {
    ...CLOSABLE,
    action: { label: undoLabel, onClick: onUndo },
    duration: UNDO_DURATION_MS,
  })
}

/**
 * Tells that an action went well: a form was saved, an action button did its job. The
 * text comes from the approved mock-up. Needs the `Toaster`, rendered once near the root.
 */
export function showSuccessToast(message: string) {
  return toast.success(message, CLOSABLE)
}

/**
 * Tells that an action failed for a reason no field of a form can show: the label of
 * the error of the API. It stays as long as a success toast (ADR 0021). Needs the
 * `Toaster`, rendered once near the root.
 */
export function showErrorToast(message: string) {
  return toast.error(message, CLOSABLE)
}

/**
 * Gives a neutral piece of information: neither the result of an action nor a failure,
 * such as a service that restarts at a given time. The text comes from the approved
 * mock-up. Needs the `Toaster`, rendered once near the root.
 */
export function showInfoToast(message: string) {
  return toast.info(message, CLOSABLE)
}

/**
 * Tells that something needs attention without having failed: a limit almost reached,
 * an input that will be rounded. The text comes from the approved mock-up. Needs the
 * `Toaster`, rendered once near the root.
 */
export function showWarningToast(message: string) {
  return toast.warning(message, CLOSABLE)
}
