import { vi } from 'vitest'

/*
 * jsdom has no `matchMedia`. This one answers every query as if the window were `width`
 * pixels wide, for the `max-width` and `min-width` queries in pixels, and tells the
 * listeners when `resizeTo` changes that width.
 */

type Listener = (event: MediaQueryListEvent) => void

export type FakeWindow = Readonly<{ resizeTo: (width: number) => void }>

function matchesWidth(query: string, width: number): boolean {
  const max = /max-width:\s*(\d+)px/.exec(query)
  const min = /min-width:\s*(\d+)px/.exec(query)

  return (!max || width <= Number(max[1])) && (!min || width >= Number(min[1]))
}

/** Stubs `window.matchMedia` with a window `width` pixels wide; `vi.unstubAllGlobals` undoes it. */
export function stubWindowWidth(width: number): FakeWindow {
  let current = width
  const lists = new Map<string, Set<Listener>>()

  vi.stubGlobal('matchMedia', (query: string) => {
    const listeners = lists.get(query) ?? new Set<Listener>()
    lists.set(query, listeners)

    return {
      media: query,
      get matches() {
        return matchesWidth(query, current)
      },
      onchange: null,
      addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
      removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
      addListener: (listener: Listener) => listeners.add(listener),
      removeListener: (listener: Listener) => listeners.delete(listener),
      dispatchEvent: () => true,
    }
  })

  return {
    resizeTo(next) {
      current = next
      for (const [query, listeners] of lists) {
        for (const listener of listeners) {
          listener({ matches: matchesWidth(query, next), media: query } as MediaQueryListEvent)
        }
      }
    },
  }
}
