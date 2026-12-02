// Writes the glossary page from the vocabulary file of the repository, before each
// build (ADR 0026). The page is not committed: change the vocabulary file instead.
import { readFileSync, writeFileSync } from 'node:fs'

import { renderGlossary } from './render-glossary.ts'

// The one place that names the vocabulary file.
const VOCABULARY_FILE = 'CONTEXT.md'
const VOCABULARY_PATH = new URL(`../../../${VOCABULARY_FILE}`, import.meta.url)
const GLOSSARY_PATH = new URL('../src/content/docs/reference/glossary.md', import.meta.url)

const vocabulary = readFileSync(VOCABULARY_PATH, 'utf8')
writeFileSync(GLOSSARY_PATH, renderGlossary(vocabulary, VOCABULARY_FILE))
