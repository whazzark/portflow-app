/**
 * `react/jsx-runtime`, as the bundle of Claude Design resolves it: JSX builds its
 * elements with the React chosen by `page-react.ts`. A page gives its React without its
 * JSX runtime, so the elements go through its `createElement`, which also carries the
 * bridges of a React 18; with no React on the page, the runtime of the bundled React.
 */
import * as BundledJsx from 'react/jsx-runtime'

import { React, onPageReact } from './page-react.ts'

type Props = Readonly<Record<string, unknown>>

function elementOfThePage(
  type: unknown,
  props: Props,
  key: unknown,
  children: ReadonlyArray<unknown>,
): unknown {
  const { children: _children, ...rest } = props
  const config = key === undefined ? rest : { ...rest, key }

  return Reflect.apply(React.createElement, React, [type, config, ...children])
}

// One child, or none: given as an argument, never in the props, as classic JSX does.
function jsxOfThePage(type: unknown, props: Props, key?: unknown): unknown {
  const children = 'children' in props ? [props.children] : []

  return elementOfThePage(type, props, key, children)
}

// Static children: given one by one, so that a React 18 asks them no key.
function jsxsOfThePage(type: unknown, props: Props, key?: unknown): unknown {
  const children = Array.isArray(props.children) ? props.children : [props.children]

  return elementOfThePage(type, props, key, children)
}

export const Fragment = React.Fragment

export const jsx = onPageReact ? jsxOfThePage : BundledJsx.jsx

export const jsxs = onPageReact ? jsxsOfThePage : BundledJsx.jsxs
