import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data'

type SidebarEntry = StarlightRouteData['sidebar'][number]

// The name of a folder: `login-and-passwords`. The labels of `astro.config.ts` start with a
// capital letter, so they never match.
const FOLDER_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/

// Starlight titles the group of a folder with the raw name of that folder, and has no option
// to change it: `login-and-passwords` becomes `Login and passwords`.
export const onRequest = defineRouteMiddleware((context) => {
  titleGroups(context.locals.starlightRoute.sidebar)
})

function titleGroups(entries: SidebarEntry[]) {
  for (const entry of entries) {
    if (entry.type !== 'group') {
      continue
    }

    if (FOLDER_NAME.test(entry.label)) {
      entry.label = toTitle(entry.label)
    }

    titleGroups(entry.entries)
  }
}

function toTitle(folderName: string) {
  const words = folderName.replaceAll('-', ' ')

  return words.charAt(0).toUpperCase() + words.slice(1)
}
