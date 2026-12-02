// Turns the language section of the vocabulary file into the glossary page of the
// site (ADR 0026). Only the groups, the terms and their definitions are kept: the
// bounded contexts and the words to avoid are written for the authors of the
// repository, not for the users.

const LANGUAGE_HEADING = '## Language'
const GROUP_PREFIX = '### '
const TERM_LINE = /^\*\*(.+)\*\*:$/
const AVOID_PREFIX = '_Avoid_'

type Entry = {
  term: string
  definition: Array<string>
}

type Group = {
  title: string
  entries: Array<Entry>
}

function languageSection(lines: ReadonlyArray<string>, sourceName: string): ReadonlyArray<string> {
  const start = lines.indexOf(LANGUAGE_HEADING)
  if (start === -1) {
    throw new Error(`${sourceName} has no "${LANGUAGE_HEADING}" section`)
  }
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((line) => line.startsWith('## '))

  return end === -1 ? rest : rest.slice(0, end)
}

function parseGroups(section: ReadonlyArray<string>): Array<Group> {
  const groups: Array<Group> = []
  let entry: Entry | undefined
  for (const line of section) {
    const term = TERM_LINE.exec(line)
    if (line.startsWith(GROUP_PREFIX)) {
      groups.push({ title: line.slice(GROUP_PREFIX.length).trim(), entries: [] })
      entry = undefined
    } else if (term && groups.length > 0) {
      entry = { term: term[1], definition: [] }
      groups[groups.length - 1].entries.push(entry)
    } else if (line.trim() === '' || line.startsWith(AVOID_PREFIX)) {
      entry = undefined
    } else if (entry) {
      entry.definition.push(line)
    }
  }

  return groups
}

export function renderGlossary(vocabulary: string, sourceName: string): string {
  const groups = parseGroups(languageSection(vocabulary.split('\n'), sourceName))
  const parts = [
    '---',
    'title: Glossary',
    'description: The words Portflow uses, and what each one means.',
    '---',
    '',
    `<!-- Generated from ${sourceName} by scripts/glossary.ts at each build: do not edit. -->`,
    '',
    'The words Portflow uses on its screens and in this documentation, grouped by area.',
  ]
  for (const group of groups) {
    parts.push('', `## ${group.title}`)
    for (const entry of group.entries) {
      parts.push('', `### ${entry.term}`, '', ...entry.definition)
    }
  }

  return `${parts.join('\n')}\n`
}
