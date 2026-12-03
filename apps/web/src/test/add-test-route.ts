import type { AnyRoute } from '@tanstack/react-router'
import { onTestFinished } from 'vitest'

/**
 * Adds a route that only this test knows under `parent`, beside the real ones, and takes it
 * away when the test is over: the route tree is shared by the tests of a file.
 */
export function addTestRoute(parent: AnyRoute, route: AnyRoute) {
  const { children } = parent
  parent.addChildren([...Object.values<AnyRoute>(children ?? {}), route])
  onTestFinished(() => {
    parent.children = children
  })
}
