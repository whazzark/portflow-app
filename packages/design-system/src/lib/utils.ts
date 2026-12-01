import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

import {
  RADIUS_ROLES,
  RING_WIDTH_ROLES,
  SHADOW_ROLES,
  SPACING_ROLES,
  TYPE_ROLES,
} from '@portflow/design-system/styles/constants'

// The semantic sizes, radii and shadows of `theme.css`: without them, `text-label` would
// be taken for a colour and dropped beside `text-text-muted`. The sizes of the controls
// too: without them, `h-8` given by a consumer would not replace the `h-control` of an atom.
// The width of the focus ring: without it, `ring-focus` would be taken for a colour and
// dropped beside `ring-ring`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [...TYPE_ROLES],
      radius: [...RADIUS_ROLES],
      shadow: [...SHADOW_ROLES],
      spacing: [...SPACING_ROLES],
    },
    classGroups: {
      'ring-w': [{ ring: [...RING_WIDTH_ROLES] }],
    },
  },
})

/** Joins class names and lets the last Tailwind utility win (the helper of shadcn/ui). */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
