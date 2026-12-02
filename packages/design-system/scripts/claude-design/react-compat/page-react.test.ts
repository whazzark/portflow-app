import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

import type { ReactNode } from 'react'
import type * as ReactDomClient from 'react-dom/client'
import { afterEach, describe, expect, test, vi } from 'vitest'

// covers issue #210: the bundle runs on the React of the page when it has one, on the
// React it carries otherwise, and its JSX asks no key of static children.

const require = createRequire(import.meta.url)

// The development builds: they are the ones that warn about a missing key.
function loadUmd(pkg: string, file: string) {
  const folder = dirname(require.resolve(`${pkg}/package.json`))
  // oxlint-disable-next-line no-eval -- the script of a UMD build, read from node_modules
  ;(0, eval)(readFileSync(join(folder, file), 'utf8'))
}

function loadReact18() {
  loadUmd('react-18', 'umd/react.development.js')
  loadUmd('react-dom-18', 'umd/react-dom.development.js')
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'React')
  Reflect.deleteProperty(globalThis, 'ReactDOM')
  vi.resetModules()
  vi.restoreAllMocks()
})

describe('the React of the bundle', () => {
  test('is the React 18 of the page, with its ReactDOM', async () => {
    loadReact18()

    const { React, ReactDOM, onPageReact } = await import('./page-react.ts')

    expect(onPageReact).toBe(true)
    expect(React.version).toBe('18.3.1')
    expect(ReactDOM).toBe(Reflect.get(globalThis, 'ReactDOM'))
  })

  test('is the React 19 it carries on a page with none', async () => {
    const { React, onPageReact } = await import('./page-react.ts')

    expect(onPageReact).toBe(false)
    expect(React.version).toMatch(/^19\./)
  })

  test('builds static children that React 18 asks no key', async () => {
    loadReact18()
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { ReactDOM } = await import('./page-react.ts')
    const { jsx, jsxs } = await import('./jsx-runtime.ts')
    const pageReactDom = ReactDOM as unknown as Pick<typeof ReactDomClient, 'createRoot'>
    const container = document.createElement('div')
    const list = Reflect.apply(jsxs, undefined, [
      'ul',
      { children: [jsx('li', { children: 'one' }), jsx('li', { children: 'two' })] },
    ])

    ReactDOM.flushSync(() => {
      pageReactDom.createRoot(container).render(list as ReactNode)
    })

    expect(container.textContent).toBe('onetwo')
    expect(error.mock.calls.flat().join(' ')).not.toContain('unique "key" prop')
  })
})
