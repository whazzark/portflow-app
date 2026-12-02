import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

import type * as ReactModule from 'react'
import type * as ReactDomModule from 'react-dom'
import type * as ReactDomClientModule from 'react-dom/client'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { withReact19Bridges } from './bridges.ts'

// covers issue #210: the canvas of Claude Design renders with its own React 18, so the
// components, written for React 19, run on it through these bridges.

type PageReactDom = typeof ReactDomModule & Pick<typeof ReactDomClientModule, 'createRoot'>

type PageGlobals = { React?: typeof ReactModule; ReactDOM?: PageReactDom }

const require = createRequire(import.meta.url)

// The UMD builds, as the canvas loads them: each assigns a global of the page. Their
// packages export no `umd/` path, so the file is found beside their `package.json`.
function loadUmd(pkg: string, file: string) {
  const folder = dirname(require.resolve(`${pkg}/package.json`))
  // oxlint-disable-next-line no-eval -- the script of a UMD build, read from node_modules
  ;(0, eval)(readFileSync(join(folder, file), 'utf8'))
}

const page = globalThis as unknown as PageGlobals

let React: typeof ReactModule
let ReactDOM: PageReactDom

beforeAll(() => {
  loadUmd('react-18', 'umd/react.production.min.js')
  loadUmd('react-dom-18', 'umd/react-dom.production.min.js')
  if (page.React === undefined || page.ReactDOM === undefined) {
    throw new Error('the UMD builds of React 18 assigned no global')
  }
  React = withReact19Bridges(page.React)
  ReactDOM = page.ReactDOM
})

afterAll(() => {
  delete page.React
  delete page.ReactDOM
})

function render(element: ReactModule.ReactNode): HTMLElement {
  const container = document.createElement('div')
  const root = ReactDOM.createRoot(container)
  ReactDOM.flushSync(() => root.render(element))

  return container
}

describe('withReact19Bridges, on the React 18 of a page', () => {
  test('runs on React 18', () => {
    expect(React.version).toMatch(/^18\./)
  })

  test('reads a context with use, under the context rendered as its own provider', () => {
    const Theme = React.createContext('light')

    function Label() {
      return React.createElement('span', null, React.use(Theme))
    }

    const container = render(
      React.createElement(Theme, { value: 'dark' }, React.createElement(Label)),
    )

    expect(container.textContent).toBe('dark')
  })

  test('keeps the Provider, the Consumer and useContext of a context', () => {
    const Theme = React.createContext('light')

    function Label() {
      return React.createElement('span', null, React.useContext(Theme))
    }

    // The child of a consumer is a function, which the types of `createElement` refuse.
    const showValue = ((value: string) => `/${value}`) as unknown as ReactModule.ReactNode
    const container = render(
      React.createElement(
        Theme.Provider,
        { value: 'dark' },
        React.createElement(Label),
        React.createElement(Theme.Consumer, null, showValue),
      ),
    )

    expect(container.textContent).toBe('dark/dark')
  })

  test('gives a function component the ref passed to it as a prop', () => {
    function Field(props: ReactModule.ComponentProps<'input'>) {
      return React.createElement('input', props)
    }

    const ref = React.createRef<HTMLInputElement>()
    render(React.createElement(Field, { ref, name: 'email' }))

    expect(ref.current).toBeInstanceOf(HTMLInputElement)
    expect(ref.current?.name).toBe('email')
  })

  test('gives the ref of a clone to a function component, as a slot does', () => {
    function Trigger(props: ReactModule.ComponentProps<'button'>) {
      return React.createElement('button', props)
    }

    const ref = React.createRef<HTMLButtonElement>()
    const child = React.createElement(Trigger, { type: 'button' }, 'Open')
    render(React.cloneElement(child, { ref } as ReactModule.Attributes))

    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
    expect(ref.current?.textContent).toBe('Open')
  })

  test('keeps the state of a component that receives a ref', () => {
    function Counter(props: ReactModule.ComponentProps<'button'>) {
      const [count, setCount] = React.useState(0)

      return React.createElement('button', { ...props, onClick: () => setCount(count + 1) }, count)
    }

    const ref = React.createRef<HTMLButtonElement>()
    const container = render(React.createElement(Counter, { ref }))
    ReactDOM.flushSync(() => ref.current?.click())

    expect(container.textContent).toBe('1')
  })
})
