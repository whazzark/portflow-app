import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import { type CSSProperties, type FocusEvent, type RefObject, useEffect, useRef } from 'react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'

import { cn } from '@portflow/design-system/lib/utils'

// The toasts take the colours of the tokens, so they follow the theme of the page. A
// success, an error, a warning and an information are filled with the colour of their
// state, their text in its `-text` token: the pairs `contrast.test.ts` checks.
const TOKEN_STYLE = {
  '--normal-bg': 'var(--surface)',
  '--normal-text': 'var(--text)',
  '--normal-border': 'var(--border-strong)',
  '--border-radius': 'var(--radius-overlay)',
  '--success-bg': 'var(--success)',
  '--success-border': 'var(--success)',
  '--success-text': 'var(--toaster-success-text)',
  '--error-bg': 'var(--danger)',
  '--error-border': 'var(--danger)',
  '--error-text': 'var(--toaster-danger-text)',
  '--warning-bg': 'var(--warning)',
  '--warning-border': 'var(--warning)',
  '--warning-text': 'var(--toaster-warning-text)',
  '--info-bg': 'var(--info)',
  '--info-border': 'var(--info)',
  '--info-text': 'var(--toaster-info-text)',
} as CSSProperties

// Sonner gives its own colours to `--success-text`, `--warning-text` and `--info-text`,
// the names of our tokens, on its list: the list cannot read our value under the same
// name. Its parent reads the tokens under other names, which the list takes back.
const STATE_TEXT_STYLE = {
  '--toaster-success-text': 'var(--success-text)',
  '--toaster-danger-text': 'var(--danger-text)',
  '--toaster-warning-text': 'var(--warning-text)',
  '--toaster-info-text': 'var(--info-text)',
} as CSSProperties

// Sonner's stylesheet is outside any CSS layer, so it wins over the layered utilities of
// Tailwind: these classes are marked `!`. A toast and its list take the focus ring (sonner
// draws a 20% black band), and the text of a toast and its action take the type roles
// (sonner sets 13px and 12px). A toast takes the shadow of what floats in place of
// sonner's: Tailwind's ring adds to that shadow, where sonner's focus band replaced it.
// The list gets the focus only from sonner's Alt+T shortcut, which browsers do not count
// as keyboard focus for `:focus-visible`: it draws the ring on any focus. Forced colours
// drop the ring, a shadow: `outline-hidden` keeps a transparent outline, which they paint.
const FOCUS_RING =
  'focus-visible:ring-focus! focus-visible:ring-ring! focus-visible:outline-hidden!'
const LIST_FOCUS_RING = 'focus:ring-focus! focus:ring-ring! focus:outline-hidden!'
// Sonner sets a stack of system fonts of its own on its list: it takes the typeface of the
// design system instead.
const LIST_TYPEFACE = 'font-sans!'
// Sonner stops the motion of its toasts under reduced motion, not the lift of its list.
const LIST_MOTION = 'motion-reduce:transition-none!'
// A button inside a toast sits on its fill, which can be the colour of a state: a halo of
// the page colour sets the ring apart from that fill.
const INNER_FOCUS_RING = `${FOCUS_RING} focus-visible:ring-offset-2! focus-visible:ring-offset-background!`
// On a coloured toast the action swaps the two colours of the state, so that it stands
// out from the fill as much as the text does.
// It has no hover: at rest the success and warning pairs barely pass 4.5:1 in light, and
// any visible darkening of its fill falls below (4.36:1 at 95%).
const COLOURED_ACTION = [
  'in-data-[type=success]:bg-success-foreground! in-data-[type=success]:text-success!',
  'in-data-[type=error]:bg-danger-foreground! in-data-[type=error]:text-danger!',
  'in-data-[type=warning]:bg-warning-foreground! in-data-[type=warning]:text-warning!',
  'in-data-[type=info]:bg-info-foreground! in-data-[type=info]:text-info!',
].join(' ')
// The action of a neutral toast, which has no type, darkens on hover as a primary button.
const NEUTRAL_ACTION_HOVER = 'hover:not-in-data-[type]:bg-primary/90!'
const CLASS_NAMES = {
  toast: `text-body! shadow-overlay! ${FOCUS_RING}`,
  // Sonner sets line heights of its own (1.5 and 1.4): the roles carry 20px. The title
  // keeps the weight sonner gives it, that of a label.
  title: 'text-label!',
  // A neutral toast, the undo toast among them, has no type: its description takes the
  // secondary text, as that of a loading toast, which stays on the surface too. A coloured
  // toast keeps the `-text` colour of its state.
  description:
    'text-body! not-in-data-[type]:text-text-muted! in-data-[type=loading]:text-text-muted!',
  actionButton: `h-control! rounded-control! bg-primary! px-control-x! text-label! text-primary-foreground! ${NEUTRAL_ACTION_HOVER} ${COLOURED_ACTION} ${INNER_FOCUS_RING}`,
  // Sonner turns the close button light grey on hover, whatever the colour of its text:
  // it keeps the colours of its toast instead.
  // Sonner draws it 20px wide: 24px is the smallest target of WCAG 2.2 (2.5.8). It keeps
  // sonner's place on the corner, a translation by a share of its size.
  closeButton: `size-6! rounded-pill! hover:bg-inherit! hover:border-inherit! ${INNER_FOCUS_RING}`,
}

// When the focus leaves its list, sonner gives it back to the element focused before it
// entered: Tab out of a toast came back to that element, then into the list again, a loop
// while the toast stays. Sonner notes that element when the focus enters its list; kept
// from seeing that focus, it gives nothing back, and Tab moves on in the order of the page.
// Alt+T and Escape are keys sonner listens to on the document: they still work.
function keepFocusMovingOn(event: FocusEvent<HTMLDivElement>) {
  event.stopPropagation()
}

const LIST = '[data-sonner-toaster]'

type PausedList = RefObject<Element | null>

// Sonner stops the time of its toasts while their list is expanded, which it does on hover
// and on Alt+T, not when Tab brings the focus in: the time of an undo toast ran out under
// the focus of its action. The list is expanded while the focus is in it, through the
// event sonner expands it on (a mouse move), and folded again when the focus leaves,
// through the one it folds it on (the end of a drag), unless the pointer is over it.
// Expanded, the list also spreads its toasts, as on hover: the toast with the focus shows.
function pause(element: Element | null, pausedList: PausedList) {
  const list = element?.closest(LIST) ?? null
  list?.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
  pausedList.current = list
}

function resume(pausedList: PausedList) {
  const list = pausedList.current
  pausedList.current = null
  if (!list || list.matches(':hover')) {
    return
  }

  list.dispatchEvent(new Event('dragend', { bubbles: true }))
}

function usePauseWhileFocused() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  // The list expanded for the focus, to fold once the focus has left it.
  const pausedList = useRef<Element | null>(null)

  // A toast removed under the focus takes the focus away with no event: once it is gone,
  // the other toasts take their time back.
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) {
      return
    }

    const observer = new MutationObserver(() => {
      if (pausedList.current && !wrapper.contains(document.activeElement)) {
        resume(pausedList)
      }
    })
    observer.observe(wrapper, { childList: true, subtree: true })

    return () => observer.disconnect()
  }, [])

  return {
    ref: wrapperRef,
    onFocusCapture: (event: FocusEvent<HTMLDivElement>) => {
      keepFocusMovingOn(event)
      pause(event.target, pausedList)
    },
    onBlurCapture: (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        resume(pausedList)
      }
    },
    // Sonner folds the list when the pointer leaves it: it stays expanded for the focus.
    onMouseLeave: () => {
      pause(pausedList.current, pausedList)
    },
  }
}

/** Where the toasts of the app appear: rendered once, near the root. */
export function Toaster({ className, style, toastOptions, ...props }: ToasterProps) {
  const pauseWhileFocused = usePauseWhileFocused()

  return (
    <div data-toaster-tokens className="contents" style={STATE_TEXT_STYLE} {...pauseWhileFocused}>
      <Sonner
        className={cn('toaster group', LIST_TYPEFACE, LIST_MOTION, LIST_FOCUS_RING, className)}
        icons={{
          success: <CircleCheckIcon className="size-4" />,
          info: <InfoIcon className="size-4" />,
          warning: <TriangleAlertIcon className="size-4" />,
          error: <OctagonXIcon className="size-4" />,
          // Under reduced motion the icon stands still: the text says that it is working.
          loading: <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" />,
        }}
        richColors
        style={{ ...TOKEN_STYLE, ...style }}
        toastOptions={{
          ...toastOptions,
          classNames: {
            ...toastOptions?.classNames,
            toast: cn(CLASS_NAMES.toast, toastOptions?.classNames?.toast),
            title: cn(CLASS_NAMES.title, toastOptions?.classNames?.title),
            description: cn(CLASS_NAMES.description, toastOptions?.classNames?.description),
            actionButton: cn(CLASS_NAMES.actionButton, toastOptions?.classNames?.actionButton),
            closeButton: cn(CLASS_NAMES.closeButton, toastOptions?.classNames?.closeButton),
          },
        }}
        {...props}
      />
    </div>
  )
}
