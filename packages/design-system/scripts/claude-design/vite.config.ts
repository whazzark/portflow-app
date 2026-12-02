import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { type Plugin, defineConfig } from 'vite'

import { selfAlias } from './package-exports.ts'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

const REACT_COMPAT = here('./react-compat/')

// The modules that stand for React in the bundle, by the name they are imported by.
const PAGE_REACT: Readonly<Record<string, string>> = {
  react: here('./react-compat/react.ts'),
  'react-dom': here('./react-compat/react-dom.ts'),
  'react/jsx-runtime': here('./react-compat/jsx-runtime.ts'),
}

// React and ReactDOM import each other: they keep the React they are built with.
const REACT_ITSELF = /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/

/**
 * Sends every import of `react`, `react-dom` and `react/jsx-runtime`, from the package
 * and from its dependencies, to `react-compat/`, which runs them on the React of the
 * page when it has one (issue #210). Only `react-compat/` and React itself reach the
 * React the bundle carries.
 */
function reactOfThePage(): Plugin {
  return {
    name: 'portflow:react-of-the-page',
    enforce: 'pre',
    resolveId(source, importer) {
      const target = PAGE_REACT[source]
      if (target === undefined || importer === undefined) {
        return null
      }
      if (importer.startsWith(REACT_COMPAT) || REACT_ITSELF.test(importer)) {
        return null
      }

      return target
    },
  }
}

/**
 * The bundle that the design system in Claude Design runs (ADR 0019): one classic
 * script that assigns `window.Portflow`, and the stylesheet of the components. It
 * carries React 19 for a page that has no React (the previews of the design system),
 * and runs on the React of a page that has one (the canvas of a Design artifact, whose
 * React 18 renders every artboard): two Reacts cannot share one tree.
 */
export default defineConfig({
  plugins: [reactOfThePage(), react(), tailwindcss()],
  resolve: { alias: selfAlias() },
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    // Only `bundle.js` and `bundle.css` are published: the pictures of the stylesheet (the
    // access layout) go inside it, as data URIs, whatever their size.
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    outDir: here('../../claude-design/build'),
    emptyOutDir: true,
    lib: {
      entry: here('./entry.ts'),
      formats: ['iife'],
      name: 'Portflow',
      fileName: () => 'bundle.js',
      cssFileName: 'bundle',
    },
  },
})
