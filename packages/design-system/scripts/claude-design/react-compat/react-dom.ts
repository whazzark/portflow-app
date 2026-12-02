/**
 * `react-dom`, as the bundle of Claude Design resolves it for the package and its
 * dependencies: the ReactDOM chosen by `page-react.ts`.
 */
import { ReactDOM } from './page-react.ts'

export default ReactDOM

export const {
  createPortal,
  flushSync,
  preconnect,
  prefetchDNS,
  preinit,
  preinitModule,
  preload,
  preloadModule,
  requestFormReset,
  unstable_batchedUpdates,
  useFormState,
  useFormStatus,
  version,
} = ReactDOM
