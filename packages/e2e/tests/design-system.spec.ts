import { expect, type Locator, type Page, test } from '@playwright/test'

import { STORYBOOK_URL } from '../constants.ts'
import { expectNoHorizontalScroll } from '../support/layout.ts'

// The design system (#14, ADR 0019), through its built Storybook: every story is usable
// at a phone width and at a desktop width, the toolbar switches the theme without
// reloading, the controls have one height whatever the pointer (ADR 0022), and what has
// the keyboard focus can be seen. Chore, so no requirement to reference.

/** Opens one story alone, as the iframe of Storybook shows it. */
async function openStory(page: Page, id: string): Promise<void> {
  await gotoStory(page, id)
  await expect(page.getByRole('main')).toBeVisible()
}

async function gotoStory(page: Page, id: string): Promise<void> {
  await page.goto(`${STORYBOOK_URL}/iframe.html?id=${id}&viewMode=story`)
}

/** The relative luminance of a computed colour, `rgb(r, g, b)`. */
function luminance(colour: string): number {
  const [red = 0, green = 0, blue = 0] = (colour.match(/[\d.]+/g) ?? []).map((value) => {
    const channel = Number(value) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** The WCAG contrast ratio of two computed colours. */
function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].toSorted((a, b) => b - a)
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05)
}

type Focus = { name: string; visible: boolean; reason: string; guard?: boolean }

/**
 * Measures the focus indicator of the element that has the focus, in the page: undefined
 * when nothing in the story has the focus or when it comes back to an element already
 * measured. The indicator is an outline or a ring (a box-shadow with a spread and no blur)
 * whose colour, once its transition is over, made opaque by the opacity of the element and
 * its ancestors, reaches 3:1 against what is behind it (the first ancestor with an opaque
 * background: a panel of `ThemeMatrix`, a surface, the page), and that no scrolling
 * ancestor cuts off. A ring may be inset (the scrollable body of a dialog, which reaches
 * the edges of the dialog): drawn inside the box, on the element's own background when it
 * has one, and cut off only when the box itself is.
 */
async function measureFocus(page: Page): Promise<Focus | undefined> {
  return page.evaluate(async () => {
    const element = document.activeElement as HTMLElement | null
    if (!element || element === document.body || element.dataset.focusMeasured) return undefined
    element.dataset.focusMeasured = 'true'
    // The empty spans Radix puts at both ends of the body while a dialog is open, so that
    // the focus can be caught there: a modal dialog keeps the focus inside, but a dialog
    // shown open and not modal in each theme panel (the Variants story of the dialog) lets
    // Tab reach them. They are not an element of the story.
    if (element.hasAttribute('data-radix-focus-guard')) {
      return { name: 'focus guard', visible: true, reason: '', guard: true }
    }
    // A browser scrolls the focused element into view in its scrolling ancestors; headless
    // Chromium does not always do it, so the test does it the same way.
    element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    // Wait for the transitions of the ring and the finite animations of the page (a dialog
    // fades in): an infinite one (a spinner) never ends.
    await Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
        .map((animation) => animation.finished.catch(() => undefined)),
    )

    // Any CSS colour (rgb, oklab, color-mix…) to RGBA through a canvas; an unreadable one
    // stays transparent, so it counts as not visible.
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgba = (colour: string): number[] => {
      if (!context) return [0, 0, 0, 0]
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = 'transparent'
      context.fillStyle = colour
      context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data]
    }
    // These run in the page, which cannot reach the helpers of this file.
    // oxlint-disable-next-line unicorn/consistent-function-scoping
    const relativeLuminance = ([red = 0, green = 0, blue = 0]: number[]) =>
      [red, green, blue]
        .map((value) => value / 255)
        .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
        .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index]!, 0)
    const ratio = (first: number[], second: number[]) => {
      const [light, dark] = [relativeLuminance(first), relativeLuminance(second)].toSorted(
        (a, b) => b - a,
      )
      return (light! + 0.05) / (dark! + 0.05)
    }

    let opacity = 1
    for (let node: HTMLElement | null = element; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity)
    }
    // What is behind the element: the first ancestor whose background is opaque, up to the
    // page. A theme set on a panel gives it its own background. An inset ring is drawn on
    // the element's own background, when it has one.
    const backgroundBehind = (from: HTMLElement | null) => {
      for (let node = from; node; node = node.parentElement) {
        const background = rgba(getComputedStyle(node).backgroundColor)
        if (background[3] === 255) return background
      }
      return rgba(getComputedStyle(document.documentElement).backgroundColor)
    }
    const behindOutside = backgroundBehind(element.parentElement)
    const behindInside = backgroundBehind(element)
    const style = getComputedStyle(element)

    // `width` is how far the indicator reaches outside the box: none for an inset ring.
    const drawn: { colour: string; width: number; behind: number[] }[] = []
    if (style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) >= 1) {
      drawn.push({
        colour: style.outlineColor,
        width: Number.parseFloat(style.outlineWidth) + Number.parseFloat(style.outlineOffset),
        behind: behindOutside,
      })
    }
    for (const shadow of style.boxShadow.split(/,(?![^(]*\))/)) {
      const lengths = (shadow.match(/-?[\d.]+px/g) ?? []).map(Number.parseFloat)
      if ((lengths[3] ?? 0) >= 1 && (lengths[2] ?? 0) === 0) {
        const inset = shadow.includes('inset')
        drawn.push({
          colour: shadow
            .replace(/\s*inset\s*/, ' ')
            .replace(/\s+-?[\d.]+px.*$/, '')
            .trim(),
          width: inset ? 0 : lengths[3]!,
          behind: inset ? behindInside : behindOutside,
        })
      }
    }

    // A scrolling ancestor cuts off what is drawn outside its box.
    const box = element.getBoundingClientRect()
    const cutOff = (width: number) => {
      // The document scrolls, it does not cut: html and body are left out (a dialog hides
      // the overflow of body while it is open).
      for (
        let node = element.parentElement;
        node && node !== document.body;
        node = node.parentElement
      ) {
        const { overflowX, overflowY } = getComputedStyle(node)
        if (overflowX === 'visible' && overflowY === 'visible') continue
        const area = node.getBoundingClientRect()
        const over = [
          area.left - (box.left - width),
          box.right + width - area.right,
          area.top - (box.top - width),
          box.bottom + width - area.bottom,
        ]
        if (over.some((amount) => amount > 0.5)) {
          return `${node.tagName.toLowerCase()} cuts ${over.map((amount) => Math.max(0, Math.round(amount))).join('/')}px (left/right/top/bottom)`
        }
      }
      return ''
    }

    const name = `${element.tagName.toLowerCase()} "${(element.textContent ?? element.getAttribute('aria-label') ?? '').trim().slice(0, 30)}"`
    const reasons = drawn.map(({ colour, width, behind }) => {
      const [red = 0, green = 0, blue = 0, alpha = 0] = rgba(colour)
      if ((alpha / 255) * opacity < 1) return `${colour} is not opaque`
      if (ratio([red, green, blue], behind) < 3) return `${colour} is below 3:1`
      const cut = cutOff(width)
      if (cut) return `${colour}: ${cut}`
      return ''
    })
    const visible = reasons.includes('')
    return { name, visible, reason: visible ? '' : reasons.join('; ') || 'nothing drawn' }
  })
}

/** Tabs through what has the focus and returns each element whose focus cannot be seen. */
async function tabThrough(
  page: Page,
  where: string,
): Promise<{ measured: number; unseen: string[] }> {
  const unseen: string[] = []
  let measured = 0
  for (let step = 0; step < 40; step += 1) {
    await page.keyboard.press('Tab')
    const focus = await measureFocus(page)
    if (!focus) break
    if (focus.guard) continue
    measured += 1
    if (!focus.visible) unseen.push(`${where}: ${focus.name}: ${focus.reason}`)
  }
  return { measured, unseen }
}

for (const theme of ['light', 'dark'] as const) {
  test(`the open dialog and the toasts show the keyboard focus, ${theme} theme`, async ({
    page,
  }) => {
    const unseen: string[] = []

    await page.goto(
      `${STORYBOOK_URL}/iframe.html?id=atoms-dialog--modal&viewMode=story&globals=theme:${theme}`,
    )
    await page.getByRole('button', { name: 'Close the hold' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toBeVisible()
    const dialog = await tabThrough(page, 'dialog')
    expect(dialog.measured).toBeGreaterThanOrEqual(3)
    unseen.push(...dialog.unseen)

    await page.goto(
      `${STORYBOOK_URL}/iframe.html?id=atoms-toast--on-the-page&viewMode=story&globals=theme:${theme}`,
    )
    await page.getByRole('button', { name: 'Success' }).click()
    await expect(page.locator('[data-sonner-toast]')).toBeVisible()
    // Sonner's shortcut moves the focus to the list of toasts, then Tab to the toast.
    await page.keyboard.press('Alt+KeyT')
    const list = await measureFocus(page)
    expect(list?.name).toMatch(/^ol/)
    if (list && !list.visible) unseen.push(`toast list: ${list.reason}`)
    await page.keyboard.press('Tab')
    const toast = await measureFocus(page)
    expect(toast).toBeDefined()
    if (toast && !toast.visible) unseen.push(`toast: ${toast.reason}`)

    expect(unseen).toEqual([])
  })
}

test('every story fits the width of the window', async ({ page }) => {
  const index = await (await page.request.get(`${STORYBOOK_URL}/index.json`)).json()
  const stories = Object.values(index.entries as Record<string, { id: string; type: string }>)
    .filter((entry) => entry.type === 'story')
    .map((entry) => entry.id)
  expect(stories.length).toBeGreaterThan(0)

  for (const id of stories) {
    await gotoStory(page, id)
    // The story has rendered: its root holds an element (a skeleton holds no text).
    await expect(page.locator('#storybook-root > *').first()).toBeAttached()
    await expectNoHorizontalScroll(page)
  }
})

test('the option that has the focus in a select can be seen', async ({ page }) => {
  await gotoStory(page, 'atoms-select--variants')
  await page.getByRole('combobox', { name: 'Placeholder' }).first().focus()
  await page.keyboard.press('Enter')
  // The list opens below the trigger once it is placed: the first option takes the focus then.
  const focused = page.locator('[role=option][data-highlighted]')
  await expect(focused).toHaveText('North quay')
  await page.keyboard.press('ArrowDown')

  await expect(focused).toHaveText('South quay')
  const [option, list] = await focused.evaluate((element) => [
    getComputedStyle(element).backgroundColor,
    getComputedStyle(element.closest('[data-slot=select-content]') ?? element).backgroundColor,
  ])
  expect(contrast(option ?? '', list ?? '')).toBeGreaterThanOrEqual(3)
})

test('a tab panel that has the focus shows it', async ({ page }) => {
  await gotoStory(page, 'atoms-tabs--variants')
  await page.getByRole('tab', { name: 'Holds' }).first().focus()
  await page.keyboard.press('Tab')

  const panel = page.getByRole('tabpanel', { name: 'Holds' }).first()
  await expect(panel).toBeFocused()
  const style = await panel.evaluate((element) => {
    const computed = getComputedStyle(element)
    return { shadow: computed.boxShadow, outline: computed.outlineStyle }
  })
  expect(style.shadow !== 'none' || style.outline !== 'none').toBe(true)
})

// The tip of the arrow stays 4px off its trigger, as the list of a select does.
test('a tooltip keeps a gap between its arrow and its trigger', async ({ page }) => {
  await gotoStory(page, 'atoms-tooltip--variants')
  const content = page.locator('[data-slot=tooltip-content][data-side=top]').first()
  await expect(content).toBeVisible()

  const gap = await content.evaluate(async (element) => {
    // Once it has zoomed in: the gap is measured at its final size.
    await Promise.all(element.getAnimations().map((animation) => animation.finished))
    const trigger = element.closest('figure')?.querySelector('[data-slot=tooltip-trigger]')
    const arrow = element.querySelector('svg')
    if (!trigger || !arrow) return undefined
    return trigger.getBoundingClientRect().top - arrow.getBoundingClientRect().bottom
  })
  expect(gap).toBeCloseTo(4, 0)
})

// A tooltip wider than the room beside its trigger keeps 8px from the edge of the window.
test('a tooltip keeps clear of the edge of the window', async ({ page }) => {
  await gotoStory(page, 'atoms-tooltip--on-hover-and-focus')
  await page.getByRole('button', { name: 'Export' }).focus()
  const content = page.locator('[data-slot=tooltip-content]')
  await expect(content).toBeVisible()
  await content.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  )

  const box = await content.boundingBox()
  const width = page.viewportSize()?.width ?? 0
  expect(box?.x).toBeGreaterThanOrEqual(8)
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width - 8)
})

// Zoomed in (a phone at 200%), the window is narrower than the 320px of a tooltip: it wraps
// within the window rather than run off its edge.
test('a tooltip wraps within a window narrower than its width', async ({ page }) => {
  await page.setViewportSize({ width: 200, height: 600 })
  await gotoStory(page, 'atoms-tooltip--on-hover-and-focus')
  await page.getByRole('button', { name: 'Export' }).focus()
  const content = page.locator('[data-slot=tooltip-content]')
  await expect(content).toBeVisible()
  await content.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished)),
  )

  const box = await content.boundingBox()
  expect(box?.x).toBeGreaterThanOrEqual(8)
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(200 - 8)
})

test('a dialog body that scrolls shows the focus ring of every control, uncut', async ({
  page,
}) => {
  await gotoStory(page, 'atoms-dialog--variants')
  // The third dialog of the first panel: its body scrolls, so the browser makes it a tab
  // stop, after the close button of the second dialog.
  await page.getByRole('button', { name: 'Remove' }).first().focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')

  const body = page.locator('[data-slot=dialog-body]').first()
  await expect(body).toBeFocused()
  const style = await body.evaluate((element) => {
    const computed = getComputedStyle(element)
    return {
      shadow: computed.boxShadow,
      outline: computed.outlineStyle,
      width: computed.getPropertyValue('--focus-ring-width').trim(),
    }
  })
  // The ring of the design system, at the width of the token, inside the box; not the
  // browser's own outline.
  expect(style.outline).not.toBe('auto')
  expect(style.shadow).toContain('inset')
  expect(style.shadow).toMatch(new RegExp(`0px 0px 0px ${style.width}`))
  // Seen by the measure every story goes through: opaque, 3:1, not cut by the dialog.
  expect(await measureFocus(page)).toMatchObject({ visible: true })

  // Forced colours drop the ring and paint the outline: it is drawn inside the box too,
  // where the dialog cannot cut it.
  await page.emulateMedia({ forcedColors: 'active' })
  const outline = await body.evaluate((element) => {
    const computed = getComputedStyle(element)
    return {
      style: computed.outlineStyle,
      reach: Number.parseFloat(computed.outlineWidth) + Number.parseFloat(computed.outlineOffset),
    }
  })
  expect(outline.style).toBe('solid')
  expect(outline.reach).toBeLessThanOrEqual(0)
})

test('the action of a toast takes the height of a control', async ({ page }) => {
  await gotoStory(page, 'atoms-toasts--on-the-page')
  await page.getByRole('button', { name: 'Delete the weighing' }).click()
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCSS('height', '36px')
})

// One density (ADR 0022): a touch screen gets the same controls as a mouse.
test('a page has controls 36px high, whatever the pointer', async ({ page }) => {
  await page.goto('/')
  const height = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--control-height').trim(),
  )
  expect(height).toBe('2.25rem')
})

test('the toolbar switches the theme without reloading the story', async ({ page }, testInfo) => {
  // The toolbar is the one of Storybook, not a screen of Portflow: at a phone width
  // Storybook folds it away. The stories themselves are checked at both widths below.
  test.skip(testInfo.project.name === 'phone', 'the toolbar of Storybook is a desktop tool')

  // The panels of `ThemeMatrix` keep their own theme: the toolbar sets the one of the document.
  await page.goto(`${STORYBOOK_URL}/?path=/story/atoms-button--variants`)
  const story = page.frameLocator('#storybook-preview-iframe')
  const button = story.getByRole('button', { name: 'Primary' }).first()
  await expect(button).toBeVisible()

  // A mark on the window of the story survives only if the story is not loaded again.
  const frame = page.frame({ url: /iframe\.html/ })
  await frame?.evaluate(() => Object.assign(window, { notReloaded: true }))
  const html = story.locator('html')

  await page.getByRole('button', { name: /^Theme of the tokens/ }).click()
  await page
    .getByRole('listbox', { name: 'Theme of the tokens' })
    .getByRole('option', { name: 'dark' })
    .click()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await expect(button).toHaveCSS('height', '36px')
  await expect(page.getByRole('button', { name: /^Density of the controls/ })).toHaveCount(0)

  expect(await frame?.evaluate(() => 'notReloaded' in window)).toBe(true)
})

// The navigation is a sheet the trigger opens on a phone, and a column on a computer that
// the trigger or Ctrl+B (Cmd+B) collapses to its icons.
test('the app layout keeps its navigation and its content reachable', async ({
  page,
}, testInfo) => {
  await openStory(page, 'templates-app-layout--on-the-page')
  const trigger = page.getByRole('button', { name: 'Toggle sidebar' })
  const navigation = page.getByRole('navigation', { name: 'Sections' })
  const user = page.getByRole('button', { name: /Camille Martin/ })
  const logOut = page.getByRole('menuitem', { name: 'Log out' })

  await expect(
    page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('heading', { level: 1, name: 'Vessels' }),
  ).toBeVisible()

  if (testInfo.project.name === 'phone') {
    await expect(navigation).toHaveCount(0)
    await trigger.click()
    await expect(page.getByRole('dialog', { name: 'Sections' })).toBeVisible()
    await expect(navigation.getByRole('link', { name: 'Settings' })).toBeInViewport()
    await user.click()
    await expect(logOut).toBeInViewport()
    await page.keyboard.press('Escape')
    await expect(logOut).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(trigger).toBeFocused()
  } else {
    await expect(navigation.getByRole('link', { name: 'Settings' })).toBeInViewport()
    await expect(navigation.getByRole('link', { name: 'Vessels' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await page.keyboard.press('ControlOrMeta+KeyB')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(navigation.getByRole('link', { name: 'Settings' })).toBeInViewport()
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await user.click()
    await expect(logOut).toBeInViewport()
    await page.keyboard.press('Escape')
    await expect(logOut).toHaveCount(0)
    await expect(user).toBeFocused()
  }

  await expect(page.getByRole('table', { name: 'Vessels of the week' })).toBeVisible()
  await expectNoHorizontalScroll(page)
})

type Place = { x: number; y: number; width: number; height: number }

/** Where an element of the logged-in user is drawn, once the navigation stands still. */
async function placeOf(page: Page, text: string): Promise<Place | null> {
  const element = page
    .getByRole('navigation', { name: 'Sections' })
    .getByText(text, { exact: true })
  await element.evaluate(async (node) => {
    const column = node.closest('[data-slot=sidebar], [role=dialog]') ?? node
    await Promise.all(
      column.getAnimations({ subtree: true }).map((animation) => animation.finished),
    )
  })

  return element.boundingBox()
}

test('the logged-in user is at the same place without a menu, as text that takes no focus', async ({
  page,
}, testInfo) => {
  const isPhone = testInfo.project.name === 'phone'
  const trigger = page.getByRole('button', { name: 'Toggle sidebar' })
  const navigation = page.getByRole('navigation', { name: 'Sections' })
  const userButton = page.getByRole('button', { name: /Camille Martin/ })

  async function placesOf(story: string): Promise<(Place | null)[]> {
    await openStory(page, story)
    if (isPhone) {
      await trigger.click()
    }
    const places = [
      await placeOf(page, 'CM'),
      await placeOf(page, 'Camille Martin'),
      await placeOf(page, 'Operations lead'),
    ]
    if (!isPhone) {
      await trigger.click()
      await expect(trigger).toHaveAttribute('aria-expanded', 'false')
      // Collapsed, only the circle shows.
      places.push(await placeOf(page, 'CM'))
    }
    expect(places).not.toContain(null)

    return places
  }

  const withMenu = await placesOf('templates-app-layout--on-the-page')
  await expect(userButton).toBeVisible()
  const withoutMenu = await placesOf('templates-app-layout--without-user-menu')
  await expect(userButton).toHaveCount(0)
  expect(withoutMenu).toEqual(withMenu)

  // In the sheet of a phone, and collapsed on a computer: the text is read, and Tab goes
  // from the last link past the user, to the first link of the sheet or to the trigger.
  await expect(navigation).toMatchAriaSnapshot(`
    - list:
      - listitem: Camille Martin Operations lead
  `)
  await expect(navigation.getByText('CM')).toBeInViewport({ ratio: 1 })
  await navigation.getByRole('link', { name: 'Settings' }).focus()
  await page.keyboard.press('Tab')
  await expect(isPhone ? navigation.getByRole('link', { name: 'Vessels' }) : trigger).toBeFocused()
})

/** Opens the access layout alone, in a window of this size. */
async function openAccessLayout(
  page: Page,
  viewport: { width: number; height: number },
  theme: 'light' | 'dark' = 'light',
): Promise<void> {
  await page.setViewportSize(viewport)
  await page.goto(
    `${STORYBOOK_URL}/iframe.html?id=templates-access-layout--on-the-page&viewMode=story&globals=theme:${theme}`,
  )
  await expect(page.getByRole('main')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
}

/** The picture of the access layout: `::before` of its `main`, decorative. */
async function accessPicture(
  page: Page,
): Promise<{ shown: boolean; width: number; height: number; image: string }> {
  return page.getByRole('main').evaluate((main) => {
    const style = getComputedStyle(main, '::before')

    return {
      shown: style.display !== 'none',
      width: Number.parseFloat(style.width),
      height: Number.parseFloat(style.height),
      image: style.backgroundImage,
    }
  })
}

async function styleOf(
  locator: Locator,
  property: 'backgroundImage' | 'backgroundColor' | 'color',
): Promise<string> {
  return locator.evaluate((element, name) => getComputedStyle(element)[name], property)
}

async function boxOf(locator: Locator): Promise<Place> {
  const box = await locator.boundingBox()
  expect(box).not.toBeNull()

  return box ?? { x: 0, y: 0, width: 0, height: 0 }
}

test('the access layout has one main, one title and one image named Portflow', async ({ page }) => {
  await openStory(page, 'templates-access-layout--on-the-page')

  await expect(page.getByRole('main')).toHaveCount(1)
  await expect(page.getByRole('heading')).toHaveCount(1)
  await expect(page.getByRole('heading', { level: 1, name: 'Title of the screen' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Portflow' })).toBeVisible()
  await expect(page.getByRole('img')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Action' })).toBeVisible()
  await expectNoHorizontalScroll(page)
})

for (const width of [768, 1280]) {
  test(`at ${width}px the access layout shows its picture beside the content`, async ({ page }) => {
    await openAccessLayout(page, { width, height: 800 })

    const picture = await accessPicture(page)
    expect(picture.shown).toBe(true)
    expect(picture.width).toBeCloseTo(width * 0.47, 0)
    expect(picture.height).toBeCloseTo(800, 0)

    // The content: a column of 20rem, in the middle of what the picture leaves.
    const field = await boxOf(page.getByRole('textbox', { name: 'Field' }))
    expect(field.width).toBeCloseTo(320, 0)
    expect(field.x + field.width / 2).toBeCloseTo(width * 0.735, 0)
    const mark = await boxOf(page.getByRole('img', { name: 'Portflow' }))
    const action = await boxOf(page.getByRole('button', { name: 'Action' }))
    expect((mark.y + action.y + action.height) / 2).toBeCloseTo(400, 0)
    await expectNoHorizontalScroll(page)
  })
}

for (const width of [390, 767]) {
  test(`at ${width}px the access layout shows its content alone, centred`, async ({ page }) => {
    await openAccessLayout(page, { width, height: 844 })

    expect((await accessPicture(page)).shown).toBe(false)
    const field = await boxOf(page.getByRole('textbox', { name: 'Field' }))
    expect(field.width).toBeCloseTo(320, 0)
    expect(field.x + field.width / 2).toBeCloseTo(width / 2, 0)
    const mark = await boxOf(page.getByRole('img', { name: 'Portflow' }))
    const action = await boxOf(page.getByRole('button', { name: 'Action' }))
    expect((mark.y + action.y + action.height) / 2).toBeCloseTo(422, 0)
    await expectNoHorizontalScroll(page)
  })
}

for (const { width, gap } of [
  { width: 390, gap: 32 },
  { width: 1280, gap: 40 },
]) {
  test(`at ${width}px the access layout leaves ${gap}px between its heading and its content`, async ({
    page,
  }) => {
    await openAccessLayout(page, { width, height: 844 })

    const description = await boxOf(page.getByText('A short description of the screen.'))
    const content = await boxOf(page.getByTestId('content'))
    expect(content.y - description.y - description.height).toBeCloseTo(gap, 0)
  })
}

// 320px wide is the narrowest window; the others are shorter than the content, a phone
// held sideways and a desktop zoomed in.
for (const viewport of [
  { width: 320, height: 568 },
  { width: 320, height: 200 },
  { width: 740, height: 200 },
  { width: 1280, height: 200 },
]) {
  test(`at ${viewport.width}x${viewport.height} the access layout cuts nothing`, async ({
    page,
  }) => {
    await openAccessLayout(page, viewport)

    const mark = page.getByRole('img', { name: 'Portflow' })
    const action = page.getByRole('button', { name: 'Action' })
    // From the top of the page: content centred past the top could not be scrolled to.
    expect((await boxOf(mark)).y).toBeGreaterThanOrEqual(32)
    await expect(mark).toBeInViewport({ ratio: 1 })
    for (const part of [
      mark,
      page.getByRole('heading', { level: 1 }),
      page.getByRole('textbox', { name: 'Field' }),
      action,
    ]) {
      const box = await boxOf(part)
      expect(box.x).toBeGreaterThanOrEqual(24)
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width - 24)
    }
    await expectNoHorizontalScroll(page)

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await expect(action).toBeInViewport({ ratio: 1 })
  })
}

test('the picture of the access layout stays at the height of the window while a taller content scrolls', async ({
  page,
}) => {
  await openAccessLayout(page, { width: 1280, height: 200 })

  const main = page.getByRole('main')
  expect((await boxOf(main)).height).toBeGreaterThan(200)
  expect((await accessPicture(page)).height).toBeCloseTo(200, 0)

  // A pseudo-element has no box to read: an element in its place, with its styles, has one.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  const top = await main.evaluate((element) => {
    const { position, top: offset, height, alignSelf } = getComputedStyle(element, '::before')
    const twin = document.createElement('div')
    Object.assign(twin.style, { position, top: offset, height, alignSelf, gridArea: '1 / 1' })
    element.append(twin)
    const place = twin.getBoundingClientRect().top
    twin.remove()

    return place
  })
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  expect(top).toBeCloseTo(0, 0)
})

test('the access layout keeps its dark picture in both themes, and its content follows the theme', async ({
  page,
}) => {
  const read = async (theme: 'light' | 'dark') => {
    await openAccessLayout(page, { width: 1280, height: 800 }, theme)

    return {
      picture: (await accessPicture(page)).image,
      mark: await styleOf(page.getByRole('img', { name: 'Portflow' }), 'backgroundImage'),
      surface: await styleOf(page.getByRole('main'), 'backgroundColor'),
      title: await styleOf(page.getByRole('heading', { level: 1 }), 'color'),
    }
  }

  const light = await read('light')
  const dark = await read('dark')

  // One picture and nothing over it: no gradient dims it.
  expect(light.picture).toMatch(/^url\("[^"]*access-background-dark[^"]*"\)$/)
  expect(dark.picture).toBe(light.picture)
  expect(light.mark).toMatch(/app-logo-light/)
  expect(dark.mark).toMatch(/app-logo-dark/)
  expect(luminance(light.surface)).toBeGreaterThan(0.9)
  expect(luminance(dark.surface)).toBeLessThan(0.1)
  expect(contrast(light.title, light.surface)).toBeGreaterThanOrEqual(4.5)
  expect(contrast(dark.title, dark.surface)).toBeGreaterThanOrEqual(4.5)
})

test.describe('on a screen of density 2', () => {
  test.use({ deviceScaleFactor: 2 })

  for (const theme of ['light', 'dark'] as const) {
    test(`the mark of the access layout is in a square of 56px and sharp, ${theme} theme`, async ({
      page,
    }) => {
      await openAccessLayout(page, { width: 1280, height: 800 }, theme)

      const mark = page.getByRole('img', { name: 'Portflow' })
      const box = await boxOf(mark)
      expect(box.height).toBeCloseTo(56, 0)
      expect(box.width).toBeCloseTo(56, 0)

      const file = await mark.evaluate(async (element) => {
        const image = new Image()
        image.src = /url\("([^"]+)"\)/.exec(getComputedStyle(element).backgroundImage)?.[1] ?? ''
        await image.decode()

        return {
          width: image.naturalWidth,
          height: image.naturalHeight,
          density: window.devicePixelRatio,
        }
      })
      expect(file.density).toBe(2)
      // The file is nearly square, so that it fills the box, and has a pixel for each of the screen.
      expect(Math.abs(file.width / file.height - 1)).toBeLessThan(0.1)
      expect(file.height).toBeGreaterThanOrEqual(box.height * file.density)
      expect(file.width).toBeGreaterThanOrEqual(box.width * file.density)
    })
  }
})
