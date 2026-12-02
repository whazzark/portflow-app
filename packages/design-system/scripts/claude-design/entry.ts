// What the bundle of Claude Design exposes as `window.Portflow`: every atom, molecule
// and template of the package, the styles, and `toast` to show a toast in a preview.
// A page with no React of its own (the previews of the design system) gets the React
// the bundle carries, as the globals `React` and `ReactDOM` it uses. A page that has
// one (the canvas of a Design artifact) keeps it: the components run on it
// (`react-compat/`, issue #210).
import { createRoot } from 'react-dom/client'

import { React, ReactDOM, onPageReact } from './react-compat/page-react.ts'

import './styles.css'

if (!onPageReact) {
  Object.assign(globalThis, {
    React,
    ReactDOM: { createRoot, createPortal: ReactDOM.createPortal, flushSync: ReactDOM.flushSync },
  })
}

export * from '@portflow/design-system/atoms/alert-dialog'
export * from '@portflow/design-system/atoms/badge'
export * from '@portflow/design-system/atoms/breadcrumb'
export * from '@portflow/design-system/atoms/button'
export * from '@portflow/design-system/atoms/button-variants'
export * from '@portflow/design-system/atoms/calendar'
export * from '@portflow/design-system/atoms/checkbox'
export * from '@portflow/design-system/atoms/command'
export * from '@portflow/design-system/atoms/dialog'
export * from '@portflow/design-system/atoms/dropdown-menu'
export * from '@portflow/design-system/atoms/empty-state'
export * from '@portflow/design-system/atoms/error-state'
export * from '@portflow/design-system/atoms/field'
export * from '@portflow/design-system/atoms/field-divider'
export * from '@portflow/design-system/atoms/field-error'
export * from '@portflow/design-system/atoms/input'
export * from '@portflow/design-system/atoms/input-group'
export * from '@portflow/design-system/atoms/label'
export * from '@portflow/design-system/atoms/loading-state'
export * from '@portflow/design-system/atoms/pending-button'
export * from '@portflow/design-system/atoms/popover'
export * from '@portflow/design-system/atoms/radio-group'
export * from '@portflow/design-system/atoms/select'
export * from '@portflow/design-system/atoms/separator'
export * from '@portflow/design-system/atoms/sheet'
export * from '@portflow/design-system/atoms/sidebar'
export * from '@portflow/design-system/atoms/sidebar-context'
export * from '@portflow/design-system/atoms/skeleton'
export * from '@portflow/design-system/atoms/sonner'
export * from '@portflow/design-system/atoms/table'
export * from '@portflow/design-system/atoms/table-expand'
export * from '@portflow/design-system/atoms/table-sort'
export * from '@portflow/design-system/atoms/tabs'
export * from '@portflow/design-system/atoms/textarea'
export * from '@portflow/design-system/atoms/toasts'
export * from '@portflow/design-system/atoms/tooltip'
export * from '@portflow/design-system/molecules/data-table/use-data-table'
export * from '@portflow/design-system/molecules/form/use-app-form'
export * from '@portflow/design-system/templates/access-layout'
export * from '@portflow/design-system/templates/app-layout'
export { toast } from 'sonner'
