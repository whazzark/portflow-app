import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { type CodeSplittingOptions, tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

// The root of the repository, where `.env` lives (copied from `.env.example`).
const REPOSITORY_ROOT = fileURLToPath(new URL('../..', import.meta.url))

// The API that `/api` is forwarded to when `API_URL` is not set: the address of
// `.env.example`, with its scheme.
const DEFAULT_API_URL = 'http://127.0.0.1:8080'

// A route that only frames a group of screens, at the top of the tree: `/_app`.
const LAYOUT_ROUTE_ID = /^\/_[^/]+$/

// Each route loads its components from a file of its own, except a layout route: its frame
// is in the entry file, so that the pending state of a screen always shows inside it.
const codeSplittingOptions: CodeSplittingOptions = {
  splitBehavior: ({ routeId }) => (LAYOUT_ROUTE_ID.test(routeId) ? [] : undefined),
}

export default defineConfig(({ mode }) => {
  const apiUrl = loadEnv(mode, REPOSITORY_ROOT, '').API_URL || DEFAULT_API_URL
  // The browser calls `/api` on the origin of the page (ADR 0004); the dev and
  // preview servers forward it to the API. `vite preview` inherits this proxy.
  const proxy = { '/api': { target: apiUrl, changeOrigin: true } }

  return {
    plugins: [
      tanstackRouter({ target: 'react', autoCodeSplitting: true, codeSplittingOptions }),
      react(),
      tailwindcss(),
    ],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { proxy },
    preview: { proxy },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
    },
  }
})
