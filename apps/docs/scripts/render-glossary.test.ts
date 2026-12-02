import { describe, expect, it } from 'vitest'

import { renderGlossary } from './render-glossary.ts'

const VOCABULARY = `# Unloading Management

An introduction that is not part of the glossary.

## Language

How the entries are written: not part of the glossary either.

### Organization, users and roles

Bounded context: \`users\`.

**Site**:
A physical operational footprint.
_Avoid_: port, location

**Observer**:
A user who can consult discharge information
without changing operational data.
_Avoid_: reader

### Rotations and weighings

Bounded context: \`discharges\`.

**Rotation**:
One round trip of a truck.

## Another section

**Ignored**:
Outside the language section.
`

describe('renderGlossary', () => {
  it('starts with the front matter of a Starlight page and a notice that it is generated', () => {
    const page = renderGlossary(VOCABULARY, 'CONTEXT.md')

    expect(page.startsWith('---\ntitle: Glossary\n')).toBe(true)
    expect(page).toContain('Generated from CONTEXT.md')
  })

  it('keeps each group of the language section as a section of the page', () => {
    const page = renderGlossary(VOCABULARY, 'CONTEXT.md')

    expect(page).toContain('## Organization, users and roles')
    expect(page).toContain('## Rotations and weighings')
  })

  it('gives each term its heading and its whole definition', () => {
    const page = renderGlossary(VOCABULARY, 'CONTEXT.md')

    expect(page).toContain('### Site\n\nA physical operational footprint.\n')
    expect(page).toContain(
      '### Observer\n\nA user who can consult discharge information\nwithout changing operational data.\n',
    )
    expect(page).toContain('### Rotation\n\nOne round trip of a truck.\n')
  })

  it('leaves out what is written for the authors of the repository', () => {
    const page = renderGlossary(VOCABULARY, 'CONTEXT.md')

    expect(page).not.toContain('_Avoid_')
    expect(page).not.toContain('Bounded context')
    expect(page).not.toContain('not part of the glossary')
    expect(page).not.toContain('Ignored')
  })

  it('refuses a vocabulary without a language section', () => {
    expect(() => renderGlossary('# Nothing here\n', 'CONTEXT.md')).toThrow(
      'CONTEXT.md has no "## Language" section',
    )
  })
})
