/**
 * The `exports` of `package.json`, read by the tools that build the package from its
 * sources (Vite, Vitest, Storybook, the bundle of Claude Design): the package imports
 * its own files by their public name, `@portflow/design-system/...`, and each name
 * resolves to the file the web app gets, one folder per component
 * (`atoms/button` is `src/atoms/button/button.tsx`).
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const NAME = '@portflow/design-system'
const PACKAGE = fileURLToPath(new URL('../../', import.meta.url))

type Alias = { find: RegExp; replacement: string }

type Exports = Readonly<Record<string, string | null>>

function readExports(): Exports {
  const manifest: { exports: Exports } = JSON.parse(
    readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
  )

  return manifest.exports
}

function escape(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\/]/g, String.raw`\$&`)
}

/**
 * One alias per entry of `exports`, the most specific first, as Node chooses: a name
 * with no `*`, then the patterns, the longest first. An entry set to `null` is hidden
 * from the other packages: the files of its folder import each other with `./`. The
 * folders that are not exported (`storybook/`, `test/`) resolve to their sources.
 */
export function selfAlias(): Alias[] {
  const entries = Object.entries(readExports()).filter(
    (entry): entry is [string, string] => entry[1] !== null,
  )
  const exact = entries.filter(([key]) => !key.includes('*'))
  const patterns = entries
    .filter(([key]) => key.includes('*'))
    .toSorted(([a], [b]) => b.length - a.length)
  const aliases = [...exact, ...patterns].map(([key, target]) => {
    const name = `${NAME}${key.slice(1)}`
    const find = new RegExp(`^${escape(name).replace(String.raw`\*`, '(.+)')}$`)

    return { find, replacement: `${PACKAGE}${target.slice(2).replaceAll('*', '$1')}` }
  })

  return [
    ...aliases,
    {
      find: new RegExp(`^${escape(NAME)}/((?:storybook|test)/.+)$`),
      replacement: `${PACKAGE}src/$1`,
    },
  ]
}

/** The source file a public name resolves to, or undefined when it is not exported. */
export function resolveExport(name: string): string | undefined {
  for (const { find, replacement } of selfAlias()) {
    if (find.test(name)) return name.replace(find, replacement)
  }

  return undefined
}
