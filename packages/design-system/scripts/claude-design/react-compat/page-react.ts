/**
 * The React the bundle of Claude Design runs on, chosen once when the bundle loads
 * (issue #210):
 *
 * - The page has a React 18 (the canvas of a Design artifact): that React, with the
 *   bridges to the React 19 the components are written for, and its ReactDOM.
 * - The page has a React 19 of its own: that React and its ReactDOM, as they are.
 * - The page has none (the previews of the Design System artifact): the React 19 the
 *   bundle carries, which `entry.ts` then gives to the page.
 *
 * Only the modules of this folder import React itself: the bundle sends every other
 * import of `react`, `react-dom` and `react/jsx-runtime` here (`vite.config.ts`).
 */
import * as BundledReact from 'react'
import * as BundledReactDom from 'react-dom'

import { withReact19Bridges } from './bridges.ts'

type PageGlobals = { React?: typeof BundledReact; ReactDOM?: typeof BundledReactDom }

const page = globalThis as PageGlobals

function chooseReact(): typeof BundledReact {
  if (page.React === undefined) {
    return BundledReact
  }

  return page.React.version.startsWith('19.') ? page.React : withReact19Bridges(page.React)
}

/** Whether the page brought its own React: the bundle then leaves its globals alone. */
export const onPageReact = page.React !== undefined

export const React = chooseReact()

export const ReactDOM = onPageReact && page.ReactDOM !== undefined ? page.ReactDOM : BundledReactDom
