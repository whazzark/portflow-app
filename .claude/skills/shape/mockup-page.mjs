/**
 * Turns the export of a mock-up into one HTML page that opens anywhere: every screen of
 * the canvas, one row per state, desktop beside phone, with no script and nothing to
 * fetch. `/shape` adds that page to the spec issue as an issue artifact.
 *
 *   node .claude/skills/shape/mockup-page.mjs <mockup/project> <dc-runtime.js> <out.html>
 *
 * `dc-runtime.js` renders the export: it is read from the mock-up in Claude Design
 * (`artifact-type/dc-runtime.js`) and never committed.
 */
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { extname, join, resolve, sep } from 'node:path'

const [project, runtime, out] = process.argv.slice(2)
if (out === undefined) {
  console.error('usage: mockup-page.mjs <mockup/project> <dc-runtime.js> <out.html>')
  process.exit(2)
}

const require = createRequire(new URL('../../../packages/e2e/package.json', import.meta.url))
const { chromium } = require('@playwright/test')

const TYPES = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
}

const GLOBAL = '@global '

/** Serves the export with its runtime, on a port of this machine only. */
async function serve(root) {
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const file = resolve(join(root, path))
    if (!file.startsWith(root + sep) || !existsSync(file)) {
      response.writeHead(404).end()

      return
    }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    response.end(readFileSync(file))
  })
  await new Promise((done) => {
    server.listen(0, '127.0.0.1', done)
  })

  return server
}

/**
 * Runs in the page of one screen: its markup, and the rules of its stylesheets that
 * apply to it, with the conditions on the size of the window already decided.
 */
function readScreen(prefix) {
  const GLOBAL_RULE = '@global '
  // Decided by whoever opens the page, not by the size of the screen drawn.
  const LEFT_TO_THE_READER = /hover|pointer|prefers-reduced-motion|forced-colors/
  const STATE =
    /::?(?:-[\w-]+|before|after|placeholder|selection|marker|backdrop|file-selector-button|hover|focus-visible|focus-within|focus|active|visited)(?:\([^)]*\))?/g

  const applies = (selector) => {
    const bare = selector.replace(STATE, '').replace(/:(?:is|where|not)\(\s*\)/g, '')
    try {
      return bare.trim() === '' || document.querySelector(bare) !== null
    } catch {
      return true
    }
  }
  const scoped = (selector) =>
    selector.replace(/:root|(?<![\w.#\-[="'])(?:html|body)(?![\w-])/g, ':scope')
  const toPixels = (css) =>
    css.replace(/(?<![\w#.-])(-?\d*\.?\d+)[sld]?(vh|vw)\b/g, (_, value, unit) => {
      const side = unit === 'vh' ? innerHeight : innerWidth

      return `${(Number(value) * side) / 100}px`
    })
  const wrap = (condition, rules) =>
    rules.map((css) => (css.startsWith(GLOBAL_RULE) ? css : `${condition} { ${css} }`))

  const read = (rules) =>
    [...rules].flatMap((rule) => {
      if (rule instanceof CSSStyleRule) {
        if (!applies(rule.selectorText)) {
          return []
        }
        const body = rule.cssText.slice(rule.cssText.indexOf('{'))

        return [`${scoped(rule.selectorText)} ${toPixels(body)}`]
      }
      if (rule instanceof CSSMediaRule) {
        if (LEFT_TO_THE_READER.test(rule.conditionText)) {
          return wrap(`@media ${rule.conditionText}`, read(rule.cssRules))
        }

        return matchMedia(rule.conditionText).matches ? read(rule.cssRules) : []
      }
      if (rule instanceof CSSSupportsRule) {
        return CSS.supports(rule.conditionText) ? read(rule.cssRules) : []
      }
      if (rule instanceof CSSLayerBlockRule) {
        return wrap(`@layer ${rule.name}`, read(rule.cssRules))
      }

      // @property, @keyframes, the order of the layers: they hold for the whole page.
      return [GLOBAL_RULE + rule.cssText]
    })
  const css = [...document.styleSheets].flatMap((sheet) => read(sheet.cssRules))

  const html = document.documentElement
  const { body } = document
  const height = Math.max(innerHeight, html.scrollHeight)
  for (const input of document.querySelectorAll('input')) {
    if (input.type === 'checkbox' || input.type === 'radio') {
      input.toggleAttribute('checked', input.checked)
    } else {
      input.setAttribute('value', input.value)
    }
  }
  for (const area of document.querySelectorAll('textarea')) {
    area.textContent = area.value
  }
  for (const option of document.querySelectorAll('option')) {
    option.toggleAttribute('selected', option.selected)
  }
  for (const element of document.querySelectorAll('script, style, link, template, helmet')) {
    element.remove()
  }
  // The same ids come back on every screen of the page.
  const ids = ['id', 'for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns']
  for (const element of body.querySelectorAll('*')) {
    for (const name of ids) {
      const value = element.getAttribute(name)
      if (value) {
        const own = value.split(/\s+/).map((id) => prefix + id)
        element.setAttribute(name, own.join(' '))
      }
    }
    // A drawing: nothing is sent, nothing is opened.
    if (element.getAttribute('type') === 'submit') {
      element.setAttribute('type', 'button')
    }
    if (element.tagName === 'A' && element.hasAttribute('href')) {
      element.setAttribute('href', '#')
    }
  }

  return {
    css,
    height,
    markup: body.innerHTML,
    className: `${html.className} ${body.className}`.trim(),
    theme: html.dataset.theme ?? body.dataset.theme ?? '',
  }
}

/** Runs in a page: the same picture, no larger than it needs to be in a drawing. */
async function shrink(uri) {
  const image = new Image()
  image.src = uri
  await image.decode()
  const scale = Math.min(1, 900 / image.naturalWidth)
  const surface = document.createElement('canvas')
  surface.width = Math.round(image.naturalWidth * scale)
  surface.height = Math.round(image.naturalHeight * scale)
  surface.getContext('2d').drawImage(image, 0, 0, surface.width, surface.height)
  const smaller = surface.toDataURL('image/webp', 0.6)

  return smaller.length < uri.length ? smaller : uri
}

/** Drops the custom properties nothing reads: the tokens and pictures of other screens. */
function dropUnused(css, markup) {
  const declaration = /(--[\w-]+)\s*:\s*(?:[^;{}"']|"[^"]*"|'[^']*')*;\s*/g
  const reads = /var\(\s*(--[\w-]+)/g
  let current = css
  let previous = ''
  while (current !== previous) {
    previous = current
    const used = new Set([...(current + markup).matchAll(reads)].map((match) => match[1]))
    current = previous.replace(declaration, (all, name) => (used.has(name) ? all : ''))
  }

  return current
}

/** Adds the rules of one screen to those of the screens of the same size, in order. */
function merge(rules, added) {
  let at = 0
  for (const rule of added) {
    const known = rules.indexOf(rule, at)
    if (known === -1) {
      rules.splice(at, 0, rule)
      at += 1
    } else {
      at = known + 1
    }
  }
}

function stylesheet(screens) {
  const everywhere = new Set()
  const bySize = new Map()
  for (const screen of screens) {
    const rules = bySize.get(screen.size) ?? []
    bySize.set(screen.size, rules)
    merge(
      rules,
      screen.css.filter((rule) => !rule.startsWith(GLOBAL)),
    )
    for (const rule of screen.css.filter((css) => css.startsWith(GLOBAL))) {
      everywhere.add(rule.slice(GLOBAL.length))
    }
  }
  const scopes = [...bySize].map(
    ([size, rules]) => `@scope (.screen[data-size="${size}"]) {\n${rules.join('\n')}\n}`,
  )

  return [...everywhere, ...scopes].join('\n')
}

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

function figure(screen) {
  const theme = screen.theme === '' ? '' : ` data-theme="${escape(screen.theme)}"`
  const style = `width:${screen.w}px;height:${screen.height}px`

  return `<figure><figcaption>${escape(screen.title)}</figcaption>
<div class="screen ${escape(screen.className)}" data-size="${screen.size}"${theme} style="${style}">${screen.markup}</div></figure>`
}

async function draw(browser, origin, board, index) {
  const page = await browser.newPage({
    viewport: { width: board.w, height: board.h },
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(String(error)))
  await page.goto(`${origin}/${encodeURIComponent(board.file)}`, { waitUntil: 'networkidle' })
  // The drawings show their toasts and their open menus shortly after they mount.
  await page.waitForTimeout(1500)
  const text = await page.evaluate(() => document.body.innerText.trim())
  if (errors.length > 0 || text === '') {
    throw new Error(`${board.file} does not render: ${errors.join('; ') || 'empty page'}`)
  }
  const screen = await page.evaluate(readScreen, `s${index}-`)
  await page.close()

  return { ...board, ...screen, size: `${board.w}x${board.h}` }
}

const { boards } = JSON.parse(readFileSync(join(project, 'canvas.json'), 'utf8'))
// A component that the other screens import is drawn through them, not on its own.
const sources = Object.keys(boards).map((file) => readFileSync(join(project, file), 'utf8'))
const imported = new Set(
  sources.flatMap((source) =>
    [...source.matchAll(/<dc-import[^>]*\sname="([^"]+)"/g)].map((match) => `${match[1]}.dc.html`),
  ),
)
const ordered = Object.entries(boards)
  .map(([file, board]) => ({ file, ...board }))
  .filter((board) => !imported.has(board.file))
  .toSorted((a, b) => a.y - b.y || a.x - b.x)

const site = mkdtempSync(join(tmpdir(), 'mockup-page-'))
cpSync(project, site, { recursive: true })
cpSync(runtime, join(site, 'support.js'))
const server = await serve(resolve(site))
const browser = await chromium.launch()

try {
  const origin = `http://127.0.0.1:${server.address().port}`
  const screens = []
  for (const [index, board] of ordered.entries()) {
    screens.push(await draw(browser, origin, board, index))
  }

  let css = dropUnused(stylesheet(screens), screens.map((screen) => screen.markup).join(''))
  // Each picture once, whatever the number of rules that show it.
  const page = await browser.newPage()
  const pictures = new Set(css.match(/url\("?data:image\/(?:webp|png|jpeg);base64,[\w+/=]+"?\)/g))
  const declared = []
  for (const [index, picture] of [...pictures].entries()) {
    const uri = picture.replace(/^url\("?|"?\)$/g, '')
    declared.push(`--mockup-picture-${index}: url("${await page.evaluate(shrink, uri)}");`)
    css = css.replaceAll(picture, `var(--mockup-picture-${index})`)
  }

  const rows = [...Map.groupBy(screens, (screen) => screen.y).values()]
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Mock-up</title>
<style>
.mockup { margin: 0; padding: 24px; background: #eceef1; color: #1d2430; font: 14px/1.4 system-ui, sans-serif; }
.mockup > section { display: flex; gap: 24px; align-items: flex-start; width: max-content; margin-bottom: 40px; }
.mockup > section > figure { margin: 0; }
.mockup > section > figure > figcaption { margin-bottom: 8px; font-weight: 600; }
.mockup .screen { zoom: 0.6; contain: layout paint; overflow: hidden; }
.mockup { ${declared.join(' ')} }
${css}
</style>
</head>
<body class="mockup">
${rows.map((row) => `<section>\n${row.map(figure).join('\n')}\n</section>`).join('\n')}
</body>
</html>
`
  writeFileSync(out, html)
  console.log(`${out}: ${screens.length} screens, ${Math.ceil(Buffer.byteLength(html) / 1024)} kB`)
} finally {
  await browser.close()
  server.close()
  rmSync(site, { recursive: true, force: true })
}
