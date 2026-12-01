import { useSyncExternalStore } from 'react'

/** Below this width the window is a phone: the `md` breakpoint of Tailwind. */
export const MOBILE_BREAKPOINT = 768

const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(onChange: () => void): () => void {
  const list = window.matchMedia(MOBILE_QUERY)
  list.addEventListener('change', onChange)

  return () => list.removeEventListener('change', onChange)
}

function isMobileWindow(): boolean {
  return window.matchMedia(MOBILE_QUERY).matches
}

function isMobileOnServer(): boolean {
  return false
}

/**
 * Whether the window is narrower than `MOBILE_BREAKPOINT`, as the `md` breakpoint of the
 * classes sees it; it follows the window when it is resized.
 */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, isMobileWindow, isMobileOnServer)
}
