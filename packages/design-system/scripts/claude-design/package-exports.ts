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

type Entry = { find: RegExp; replacement: string | null }

/**
 * The entries of `exports`, the most specific first, as Node chooses: a name with no
 * `*`, then the patterns, the longest first. An entry set to `null` hides what it
 * matches from the other packages: the files of a folder import each other with `./`.
 */
function entries(): Entry[] {
  const all = Object.entries(readExports())
  const exact = all.filter(([key]) => !key.includes('*'))
  const patterns = all
    .filter(([key]) => key.includes('*'))
    .toSorted(([a], [b]) => b.length - a.length)

  return [...exact, ...patterns].map(([key, target]) => {
    const name = `${NAME}${key.slice(1)}`
    const find = new RegExp(`^${escape(name).replace(String.raw`\*`, '(.+)')}$`)
    const replacement =
      target === null ? null : `${PACKAGE}${target.slice(2).replaceAll('*', '$1')}`

    return { find, replacement }
  })
}

/**
 * One alias per entry of `exports` that names a file. The folders that are not exported
 * (`storybook/`, `test/`) resolve to their sources.
 */
export function selfAlias(): Alias[] {
  const aliases = entries().filter((entry): entry is Alias => entry.replacement !== null)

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
  const entry = entries().find(({ find }) => find.test(name))

  return entry?.replacement == null ? undefined : name.replace(entry.find, entry.replacement)
}
