import type { Theme } from '@portflow/design-system/styles/constants'

/*
 * The palette directions proposed for issue #82, shown by `palette-directions.stories.tsx`.
 * Proposals only: none of them is applied to `tokens.css`. The human chooses one; only
 * that one goes to `tokens.css`, and this file and its story are then removed.
 * The shadows keep the `--shadow-color` of `tokens.css` in every direction.
 */

/** The colour tokens `tokens.css` sets in each theme. */
export const COLOUR_TOKENS = [
  'background',
  'surface',
  'surface-muted',
  'text',
  'text-muted',
  'border',
  'border-strong',
  'ring',
  'primary',
  'primary-text',
  'secondary',
  'secondary-text',
  'danger',
  'danger-text',
  'success',
  'success-text',
  'warning',
  'warning-text',
  'info',
  'info-text',
  'overlay',
] as const

export type ColourToken = (typeof COLOUR_TOKENS)[number]

export type PaletteDirection = Readonly<{
  id: string
  name: string
  rationale: string
  themes: Readonly<Record<Theme, Readonly<Record<ColourToken, string>>>>
}>

const STEEL: PaletteDirection = {
  id: 'steel',
  name: 'Steel',
  rationale:
    'Cool blue-grey neutrals and a deep marine blue: the closest to today, quieter and with a tint of its own.',
  themes: {
    light: {
      background: '#f4f9fc',
      surface: '#ffffff',
      'surface-muted': '#e8eff4',
      text: '#18242d',
      'text-muted': '#505d68',
      border: '#d3dbe2',
      'border-strong': '#6d7b84',
      ring: '#295489',
      primary: '#295489',
      'primary-text': '#ffffff',
      secondary: '#dfe8f1',
      'secondary-text': '#18242d',
      danger: '#b03530',
      'danger-text': '#ffffff',
      success: '#1f6f3d',
      'success-text': '#ffffff',
      warning: '#945617',
      'warning-text': '#ffffff',
      info: '#1f6a7a',
      'info-text': '#ffffff',
      overlay: '#18242d99',
    },
    dark: {
      background: '#10151a',
      surface: '#181e23',
      'surface-muted': '#1f262d',
      text: '#e2e8ee',
      'text-muted': '#9fabb5',
      border: '#2b333b',
      'border-strong': '#67757e',
      ring: '#7196bf',
      primary: '#7196bf',
      'primary-text': '#10151a',
      secondary: '#374149',
      'secondary-text': '#e2e8ee',
      danger: '#c77972',
      'danger-text': '#10151a',
      success: '#639a72',
      'success-text': '#10151a',
      warning: '#b18f61',
      'warning-text': '#10151a',
      info: '#6797a4',
      'info-text': '#10151a',
      overlay: '#10151ab3',
    },
    contrast: {
      background: '#ffffff',
      surface: '#ffffff',
      'surface-muted': '#e5ebef',
      text: '#000000',
      'text-muted': '#1a232b',
      border: '#000000',
      'border-strong': '#000000',
      ring: '#0a3a7a',
      primary: '#0a3a7a',
      'primary-text': '#ffffff',
      secondary: '#86929b',
      'secondary-text': '#000000',
      danger: '#9b0000',
      'danger-text': '#ffffff',
      success: '#00561b',
      'success-text': '#ffffff',
      warning: '#6b3600',
      'warning-text': '#ffffff',
      info: '#00505f',
      'info-text': '#ffffff',
      overlay: '#000000cc',
    },
  },
}

export const PALETTE_DIRECTIONS: ReadonlyArray<PaletteDirection> = [
  STEEL,
  {
    id: 'petrol',
    name: 'Petrol',
    rationale:
      'Sea-green-grey neutrals and a petrol teal primary with a tonal secondary; information moves to indigo so that it never reads as the primary.',
    themes: {
      light: {
        background: '#f4f9f9',
        surface: '#ffffff',
        'surface-muted': '#e7f0f0',
        text: '#172626',
        'text-muted': '#4e6161',
        border: '#d1dcdb',
        'border-strong': '#6b7c7c',
        ring: '#0f606f',
        primary: '#0f606f',
        'primary-text': '#ffffff',
        secondary: '#caebf1',
        'secondary-text': '#04434e',
        danger: '#b03534',
        'danger-text': '#ffffff',
        success: '#3e6c1e',
        'success-text': '#ffffff',
        warning: '#935614',
        'warning-text': '#ffffff',
        info: '#575aa6',
        'info-text': '#ffffff',
        overlay: '#17262699',
      },
      dark: {
        background: '#101717',
        surface: '#161f1f',
        'surface-muted': '#1e2828',
        text: '#dfe9e9',
        'text-muted': '#9cadac',
        border: '#293435',
        'border-strong': '#657575',
        ring: '#609ca7',
        primary: '#609ca7',
        'primary-text': '#101717',
        secondary: '#244046',
        'secondary-text': '#c9e6e9',
        danger: '#c77972',
        'danger-text': '#101717',
        success: '#799a68',
        'success-text': '#101717',
        warning: '#b18f61',
        'warning-text': '#101717',
        info: '#888cbf',
        'info-text': '#101717',
        overlay: '#101717b3',
      },
      contrast: {
        background: '#ffffff',
        surface: '#ffffff',
        'surface-muted': '#e4ebeb',
        text: '#000000',
        'text-muted': '#162425',
        border: '#000000',
        'border-strong': '#000000',
        ring: '#004658',
        primary: '#004658',
        'primary-text': '#ffffff',
        secondary: '#73969d',
        'secondary-text': '#000000',
        danger: '#9b0000',
        'danger-text': '#ffffff',
        success: '#00561b',
        'success-text': '#ffffff',
        warning: '#6b3600',
        'warning-text': '#ffffff',
        info: '#353180',
        'info-text': '#ffffff',
        overlay: '#000000cc',
      },
    },
  },
  {
    id: 'sand',
    name: 'Sand and cobalt',
    rationale:
      'Warm stone neutrals, the colour of bulk cargo, against a cobalt ink primary and earthy states.',
    themes: {
      light: {
        background: '#faf8f4',
        surface: '#ffffff',
        'surface-muted': '#f2eee5',
        text: '#28221c',
        'text-muted': '#625a50',
        border: '#dfdad0',
        'border-strong': '#7f786d',
        ring: '#364e9b',
        primary: '#364e9b',
        'primary-text': '#ffffff',
        secondary: '#eee7da',
        'secondary-text': '#28221c',
        danger: '#aa3d21',
        'danger-text': '#ffffff',
        success: '#4d6b1c',
        'success-text': '#ffffff',
        warning: '#905907',
        'warning-text': '#ffffff',
        info: '#0b6b74',
        'info-text': '#ffffff',
        overlay: '#28221c99',
      },
      dark: {
        background: '#171511',
        surface: '#201d19',
        'surface-muted': '#292520',
        text: '#ebe7de',
        'text-muted': '#b0a99d',
        border: '#37322c',
        'border-strong': '#797267',
        ring: '#7d91c8',
        primary: '#7d91c8',
        'primary-text': '#171511',
        secondary: '#443e37',
        'secondary-text': '#ebe7de',
        danger: '#c67a69',
        'danger-text': '#171511',
        success: '#809863',
        'success-text': '#171511',
        warning: '#b58e5e',
        'warning-text': '#171511',
        info: '#619aa0',
        'info-text': '#171511',
        overlay: '#171511b3',
      },
      contrast: {
        background: '#ffffff',
        surface: '#ffffff',
        'surface-muted': '#eee9e3',
        text: '#000000',
        'text-muted': '#27211b',
        border: '#000000',
        'border-strong': '#000000',
        ring: '#1e328c',
        primary: '#1e328c',
        'primary-text': '#ffffff',
        secondary: '#988f83',
        'secondary-text': '#000000',
        danger: '#9b0000',
        'danger-text': '#ffffff',
        success: '#00561b',
        'success-text': '#ffffff',
        warning: '#6b3600',
        'warning-text': '#ffffff',
        info: '#00505f',
        'info-text': '#ffffff',
        overlay: '#000000cc',
      },
    },
  },
]

/** The state tokens: what the variants of Steel change. */
export const STATE_TOKENS = [
  'danger',
  'danger-text',
  'success',
  'success-text',
  'warning',
  'warning-text',
  'info',
  'info-text',
] as const satisfies ReadonlyArray<ColourToken>

export type StateToken = (typeof STATE_TOKENS)[number]

type StateValues = Readonly<Record<StateToken, string>>

type StateVariant = Readonly<{
  id: string
  name: string
  rationale: string
  light: StateValues
}>

/** Steel with other light state colours: its dark and contrast themes are kept as they are. */
function steelWith({ id, name, rationale, light }: StateVariant): PaletteDirection {
  return {
    id,
    name,
    rationale,
    themes: { ...STEEL.themes, light: { ...STEEL.themes.light, ...light } },
  }
}

/*
 * Feedback on Steel: its state colours read well in the dark theme, not in the light one.
 * Each variant keeps every other token of Steel, and its dark and contrast states.
 */
export const STEEL_STATE_VARIANTS: ReadonlyArray<PaletteDirection> = [
  steelWith({
    id: 'steel-states-a',
    name: 'Steel, states A: signal',
    rationale:
      'Clear, recognisable hues: a true red, a fresh green and an amber filled bright with dark text, a cyan info well apart from the marine primary.',
    light: {
      danger: '#d03833',
      'danger-text': '#ffffff',
      success: '#3e9e56',
      'success-text': '#18242d',
      warning: '#c57c00',
      'warning-text': '#18242d',
      info: '#007b90',
      'info-text': '#ffffff',
    },
  }),
  steelWith({
    id: 'steel-states-b',
    name: 'Steel, states B: tonal',
    rationale:
      'The hues and low chroma of the dark states carried to the light theme: dusty brick, sage, ochre and slate cyan that sit with the steel neutrals.',
    light: {
      danger: '#a75b55',
      'danger-text': '#ffffff',
      success: '#507f5d',
      'success-text': '#ffffff',
      warning: '#906f42',
      'warning-text': '#ffffff',
      info: '#487884',
      'info-text': '#ffffff',
    },
  }),
  steelWith({
    id: 'steel-states-c',
    name: 'Steel, states C: lifted',
    rationale:
      "Between the two: today's white text kept, every fill lighter and clearer, the warning moved from brown to ochre.",
    light: {
      danger: '#be4b43',
      'danger-text': '#ffffff',
      success: '#32844a',
      'success-text': '#ffffff',
      warning: '#a3680b',
      'warning-text': '#ffffff',
      info: '#1b7b92',
      'info-text': '#ffffff',
    },
  }),
]
