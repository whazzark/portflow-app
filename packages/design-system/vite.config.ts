import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

import { selfAlias } from './scripts/claude-design/package-exports.ts'

// The package imports its own files by their public name, `@portflow/design-system/...`,
// the name the web app uses: the alias resolves it by the `exports` of package.json.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: selfAlias() },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
