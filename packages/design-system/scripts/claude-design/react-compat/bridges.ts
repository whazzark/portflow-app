/**
 * The React 19 the components are written for, on the React 18 of a page (issue #210).
 * The canvas of Claude Design renders every artboard with its own React 18 and ReactDOM
 * 18: the components must run on that React, since two Reacts cannot share one tree.
 * These bridges give React 18 the three things of React 19 the package uses:
 *
 * - `use(context)`, read as `useContext(context)`. A promise is refused: the package
 *   gives `use` no promise.
 * - A context rendered as its own provider (`<Theme value>`): `createContext` returns
 *   the provider, which also carries `Provider`, `Consumer` and the context it provides,
 *   so that `<Theme.Provider>`, `<Theme.Consumer>` and `useContext(Theme)` still work.
 * - A `ref` passed to a function component as a prop: React 18 keeps it from the
 *   component unless it is wrapped in `forwardRef`. `createElement` and `cloneElement`
 *   wrap such a component, once, in a `forwardRef` that gives it the ref as a prop.
 *
 * Every other export of the page's React is kept as it is.
 */
import type * as ReactModule from 'react'

type React = typeof ReactModule

type Context = ReactModule.Context<unknown>

type FunctionComponent = (props: Record<string, unknown>) => ReactModule.ReactNode

type Config = (Record<string, unknown> & { ref?: unknown }) | null | undefined

// What React 18 gives as the provider of a context: an object that names its context.
type Provider = { $$typeof: symbol }

const PROVIDER = Symbol.for('react.provider')

function isProvider(value: unknown): value is Provider {
  return typeof value === 'object' && value !== null && Reflect.get(value, '$$typeof') === PROVIDER
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' && value !== null && typeof Reflect.get(value, 'then') === 'function'
  )
}

// A function component, as React 18 tells one from a class: no `isReactComponent`.
function isFunctionComponent(type: unknown): type is FunctionComponent {
  return (
    typeof type === 'function' &&
    Reflect.get(type.prototype ?? {}, 'isReactComponent') === undefined
  )
}

// The context a provider names, under the key React 18 gives it.
function contextOf(value: unknown): Context {
  return isProvider(value) ? (Reflect.get(value, '_context') as Context) : (value as Context)
}

function hasRef(config: Config): boolean {
  return config !== null && config !== undefined && config.ref !== undefined && config.ref !== null
}

export function withReact19Bridges(page: React): React {
  const forwarded = new WeakMap<FunctionComponent, unknown>()

  function forwarding(component: FunctionComponent): unknown {
    const known = forwarded.get(component)
    if (known !== undefined) {
      return known
    }
    const wrapper = page.forwardRef((props: Record<string, unknown>, ref) =>
      component({ ...props, ref }),
    )
    Object.assign(wrapper, { displayName: component.name })
    forwarded.set(component, wrapper)

    return wrapper
  }

  function createContext(defaultValue: unknown): unknown {
    const context = page.createContext(defaultValue)
    const provider = context.Provider
    Object.assign(provider, { Provider: provider, Consumer: context.Consumer })

    return provider
  }

  function useContext(context: unknown): unknown {
    return page.useContext(contextOf(context))
  }

  function use(usable: unknown): unknown {
    if (isThenable(usable)) {
      throw new Error('use(promise) does not run on the React 18 of the page')
    }

    return useContext(usable)
  }

  function createElement(
    type: unknown,
    config: Config,
    ...children: ReactModule.ReactNode[]
  ): unknown {
    const element = isFunctionComponent(type) && hasRef(config) ? forwarding(type) : type

    return Reflect.apply(page.createElement, page, [element, config, ...children])
  }

  function cloneElement(
    element: ReactModule.ReactElement,
    config: Config,
    ...children: ReactModule.ReactNode[]
  ): unknown {
    if (!isFunctionComponent(element.type) || !hasRef(config)) {
      return Reflect.apply(page.cloneElement, page, [element, config, ...children])
    }
    const props = element.props as Record<string, unknown>
    const ref: unknown = Reflect.get(element, 'ref')
    const rewrapped = page.createElement(
      forwarding(element.type) as FunctionComponent,
      {
        ...props,
        key: element.key,
        ref,
      } as Record<string, unknown>,
    )

    return Reflect.apply(page.cloneElement, page, [rewrapped, config, ...children])
  }

  return {
    ...page,
    createContext,
    useContext,
    use,
    createElement,
    cloneElement,
  } as unknown as React
}
