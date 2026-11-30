import type { Meta, StoryObj } from '@storybook/react-vite'
import { CircleCheckIcon, InfoIcon, OctagonXIcon, TriangleAlertIcon } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'

import { Badge } from '@portflow/design-system/atoms/badge'
import { Button, buttonVariants } from '@portflow/design-system/atoms/button'
import { Checkbox } from '@portflow/design-system/atoms/checkbox'
import {
  EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle,
} from '@portflow/design-system/atoms/empty-state'
import {
  ErrorState,
  ErrorStateActions,
  ErrorStateMessage,
} from '@portflow/design-system/atoms/error-state'
import { Input } from '@portflow/design-system/atoms/input'
import { Label } from '@portflow/design-system/atoms/label'
import { Select, SelectTrigger, SelectValue } from '@portflow/design-system/atoms/select'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@portflow/design-system/atoms/table'
import { Tabs, TabsList, TabsTrigger } from '@portflow/design-system/atoms/tabs'
import { THEMES, type Theme } from '@portflow/design-system/styles/constants'
import {
  COLOUR_TOKENS,
  PALETTE_DIRECTIONS,
  STATE_TOKENS,
  STEEL_STATE_VARIANTS,
  type ColourToken,
  type PaletteDirection,
} from '@portflow/design-system/styles/palette-directions'
import {
  OfficeLayout,
  OfficeLayoutContent,
  OfficeLayoutNav,
  OfficeLayoutNavItem,
  OfficeLayoutNavList,
  OfficeLayoutNavTitle,
} from '@portflow/design-system/templates/office-layout'
import { PageLayout, PageLayoutTitle } from '@portflow/design-system/templates/page-layout'

/*
 * The palette directions of issue #82, side by side with today's palette. Each theme is
 * drawn in a section of its own: `data-theme` on the section, and the direction's values
 * set on it as CSS variables, which win over `tokens.css` for everything inside. Nothing
 * opens in a portal here (a dialog, the content of a select, a toast): a portal would
 * leave the section and take the theme of the document.
 */

const meta = {
  title: 'Styles/Palette directions',
  parameters: { layout: 'fullscreen' },
  globals: { density: 'office', viewport: { value: 'desktop' } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const TEXT = 4.5
const NON_TEXT = 3

type Pair = readonly [ColourToken, ColourToken, number]

/** The pairs `contrast.test.ts` checks, in its order. */
const PAIRS: ReadonlyArray<Pair> = [
  ['text', 'background', TEXT],
  ['text', 'surface', TEXT],
  ['text', 'surface-muted', TEXT],
  ['text-muted', 'background', TEXT],
  ['text-muted', 'surface', TEXT],
  ['text-muted', 'surface-muted', TEXT],
  ['primary', 'background', TEXT],
  ['primary', 'surface', TEXT],
  ['primary-text', 'primary', TEXT],
  ['secondary-text', 'secondary', TEXT],
  ['danger-text', 'danger', TEXT],
  ['success-text', 'success', TEXT],
  ['warning-text', 'warning', TEXT],
  ['info-text', 'info', TEXT],
  ['border-strong', 'background', NON_TEXT],
  ['border-strong', 'surface', NON_TEXT],
  ['ring', 'background', NON_TEXT],
  ['ring', 'surface', NON_TEXT],
  ['ring', 'surface-muted', NON_TEXT],
  ['primary', 'surface-muted', TEXT],
  ['border-strong', 'surface-muted', NON_TEXT],
  ['danger', 'background', TEXT],
  ['danger', 'surface', TEXT],
  ['info', 'background', TEXT],
  ['info', 'surface', TEXT],
  ['success', 'background', NON_TEXT],
  ['success', 'surface', NON_TEXT],
  ['warning', 'background', NON_TEXT],
  ['warning', 'surface', NON_TEXT],
]

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255

    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  const [red = 0, green = 0, blue = 0] = channels

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(foreground: string, background: string): number {
  const [light = 0, dark = 0] = [luminance(foreground), luminance(background)].toSorted(
    (a, b) => b - a,
  )

  return (light + 0.05) / (dark + 0.05)
}

type Values = Readonly<Record<ColourToken, string>>

function variables(values: Values): CSSProperties {
  return Object.fromEntries(COLOUR_TOKENS.map((token) => [`--${token}`, values[token]]))
}

const SECTIONS = ['Vessels', 'Discharges', 'Weighings', 'Trucks']

const ROWS = [
  { vessel: 'Sample vessel A', hold: 'Hold 1', status: 'Discharging' },
  { vessel: 'Sample vessel B', hold: 'Hold 3', status: 'Announced' },
]

type ToastFillProps = Readonly<{
  className: string
  actionClassName: string
  icon: ReactNode
  message: string
}>

/** The fill, text and inverted action of a coloured toast, drawn in place (no portal). */
function ToastFill({ className, actionClassName, icon, message }: ToastFillProps) {
  return (
    <div
      className={`flex items-center gap-2 rounded-overlay p-4 text-body shadow-overlay ${className}`}
    >
      {icon}
      <span className="flex-1">{message}</span>
      <button
        type="button"
        className={`h-control rounded-control px-control-x text-label ${actionClassName}`}
      >
        Undo
      </button>
    </div>
  )
}

/*
 * The Badge has no success, warning or info variant: these badges set the state fill on
 * a secondary badge, to show the state colours as a badge would draw them.
 */
function StateBadges() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="destructive">Blocked</Badge>
      <Badge variant="secondary" className="bg-success text-success-foreground">
        Weighed
      </Badge>
      <Badge variant="secondary" className="bg-warning text-warning-foreground">
        Delayed
      </Badge>
      <Badge variant="secondary" className="bg-info text-info-foreground">
        Announced
      </Badge>
    </div>
  )
}

/** The four coloured toasts, drawn in place. */
function StateToasts() {
  return (
    <>
      <ToastFill
        className="bg-success text-success-foreground"
        actionClassName="bg-success-foreground text-success"
        icon={<CircleCheckIcon className="size-4" />}
        message="Vessel announced"
      />
      <ToastFill
        className="bg-info text-info-foreground"
        actionClassName="bg-info-foreground text-info"
        icon={<InfoIcon className="size-4" />}
        message="The weighbridge restarts at 14:00."
      />
      <ToastFill
        className="bg-warning text-warning-foreground"
        actionClassName="bg-warning-foreground text-warning"
        icon={<TriangleAlertIcon className="size-4" />}
        message="Hold 2 is almost full."
      />
      <ToastFill
        className="bg-danger text-danger-foreground"
        actionClassName="bg-danger-foreground text-danger"
        icon={<OctagonXIcon className="size-4" />}
        message="The service cannot be reached."
      />
    </>
  )
}

function Atoms() {
  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <Button>Announce a vessel</Button>
          <Button variant="secondary">Export</Button>
          <Button variant="outline">Cancel</Button>
          <Button variant="ghost">More</Button>
          <Button variant="destructive">Delete</Button>
          <Button variant="link">Details</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Primary</Badge>
          <Badge variant="secondary">Announced</Badge>
          <Badge variant="outline">Draft</Badge>
          <span className="text-body text-info">Information as text</span>
        </div>
        <StateBadges />
        <div className="flex flex-col gap-2">
          <Label htmlFor="palette-vessel">Vessel</Label>
          <Input id="palette-vessel" placeholder="Name of the vessel" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="palette-tonnage">Tonnage</Label>
          <Input id="palette-tonnage" aria-invalid defaultValue="-12" />
          <p className="text-body text-danger">The tonnage must be positive.</p>
        </div>
        <div className="flex items-center gap-4">
          <Select defaultValue="north">
            <SelectTrigger aria-label="Berth" className="w-48">
              <SelectValue placeholder="Choose a berth" />
            </SelectTrigger>
          </Select>
          <div className="flex items-center gap-2">
            <Checkbox id="palette-check" defaultChecked />
            <Label htmlFor="palette-check">Weighed</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="palette-uncheck" />
            <Label htmlFor="palette-uncheck">Cleared</Label>
          </div>
        </div>
        <Tabs defaultValue="holds">
          <TabsList>
            <TabsTrigger value="holds">Holds</TabsTrigger>
            <TabsTrigger value="trucks">Trucks</TabsTrigger>
            <TabsTrigger value="weighings">Weighings</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="flex flex-col gap-2">
        <ToastFill
          className="border border-border-strong bg-surface text-text"
          actionClassName="bg-primary text-primary-foreground"
          icon={null}
          message="Weighing deleted"
        />
        <StateToasts />
      </div>
    </div>
  )
}

function Templates() {
  return (
    <div className="grid grid-cols-[2fr_1fr] gap-6">
      <div className="overflow-hidden rounded-card border">
        <OfficeLayout className="min-h-0">
          <OfficeLayoutNav aria-label="Sections">
            <OfficeLayoutNavTitle>Portflow</OfficeLayoutNavTitle>
            <OfficeLayoutNavList>
              {SECTIONS.map((section, index) => (
                <OfficeLayoutNavItem key={section}>
                  <a
                    href={`#${section.toLowerCase()}`}
                    aria-current={index === 0 ? 'page' : undefined}
                    className={buttonVariants({
                      variant: index === 0 ? 'secondary' : 'ghost',
                      className: 'w-full justify-start',
                    })}
                  >
                    {section}
                  </a>
                </OfficeLayoutNavItem>
              ))}
            </OfficeLayoutNavList>
          </OfficeLayoutNav>
          <OfficeLayoutContent>
            <h2 className="text-page-title">Vessels</h2>
            <Table>
              <TableCaption>Vessels of the week</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Vessel</TableHead>
                  <TableHead>Hold</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ROWS.map((row) => (
                  <TableRow key={row.vessel}>
                    <TableCell>{row.vessel}</TableCell>
                    <TableCell>{row.hold}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{row.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </OfficeLayoutContent>
        </OfficeLayout>
      </div>
      <div className="flex flex-col gap-4">
        <div className="rounded-card border bg-surface">
          <PageLayout>
            <PageLayoutTitle>Discharges</PageLayoutTitle>
            <EmptyState>
              <EmptyStateTitle>No vessel yet</EmptyStateTitle>
              <EmptyStateDescription>Vessels appear here once announced.</EmptyStateDescription>
              <EmptyStateActions>
                <Button>Announce a vessel</Button>
              </EmptyStateActions>
            </EmptyState>
          </PageLayout>
        </div>
        <ErrorState>
          <ErrorStateMessage>
            The service cannot be reached. Try again in a moment.
          </ErrorStateMessage>
          <ErrorStateActions>
            <Button variant="outline">Try again</Button>
          </ErrorStateActions>
        </ErrorState>
      </div>
    </div>
  )
}

function Swatches({ values }: Readonly<{ values: Values }>) {
  return (
    <ul className="grid grid-cols-7 gap-2" aria-label="Colour tokens">
      {COLOUR_TOKENS.map((token) => (
        <li key={token} className="flex items-center gap-2 text-caption">
          <span
            aria-hidden
            className="size-6 shrink-0 rounded-item border border-border-strong"
            style={{ background: values[token] }}
          />
          <span className="flex flex-col">
            <span>{token}</span>
            <span className="font-mono text-text-muted">{values[token]}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function Ratios({ values }: Readonly<{ values: Values }>) {
  return (
    <details>
      <summary className="cursor-pointer text-label">
        Contrast ratios of the pairs of contrast.test.ts
      </summary>
      <table className="mt-2 text-caption">
        <thead>
          <tr className="text-left">
            <th className="pr-4">Pair</th>
            <th className="pr-4">Ratio</th>
            <th>Minimum</th>
          </tr>
        </thead>
        <tbody>
          {PAIRS.map(([foreground, background, minimum]) => {
            const ratio = contrast(values[foreground], values[background])

            return (
              <tr key={`${foreground}-${background}`}>
                <td className="pr-4">
                  {foreground} on {background}
                </td>
                <td className="pr-4 font-mono">{ratio.toFixed(2)}:1</td>
                <td>
                  {minimum}:1{ratio < minimum ? ' (below)' : ''}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </details>
  )
}

type ThemeSectionProps = Readonly<{ theme: Theme; values?: Values }>

/** One theme of a direction, or of today's palette when no values are given. */
function ThemeSection({ theme, values }: ThemeSectionProps) {
  return (
    <section
      data-theme={theme}
      aria-label={`${theme} theme`}
      style={values ? variables(values) : undefined}
      className="flex flex-col gap-6 bg-background p-6 text-text"
    >
      <h2 className="text-section-title">{theme} theme</h2>
      {values ? (
        <>
          <Swatches values={values} />
          <Ratios values={values} />
        </>
      ) : null}
      <Atoms />
      <Templates />
    </section>
  )
}

type DirectionProps = Readonly<{ direction?: PaletteDirection }>

function Direction({ direction }: DirectionProps) {
  return (
    <div className="flex flex-col">
      <header className="flex flex-col gap-1 p-6">
        <h1 className="text-page-title">{direction?.name ?? 'Today'}</h1>
        <p className="text-body text-text-muted">
          {direction?.rationale ?? 'The palette of tokens.css, for comparison.'}
        </p>
      </header>
      {THEMES.map((theme) => (
        <ThemeSection key={theme} theme={theme} values={direction?.themes[theme]} />
      ))}
    </div>
  )
}

const STEEL_AND_VARIANTS = [
  ...PALETTE_DIRECTIONS.filter((direction) => direction.id === 'steel'),
  ...STEEL_STATE_VARIANTS,
]

function story(id: string): Story {
  const direction = [...PALETTE_DIRECTIONS, ...STEEL_STATE_VARIANTS].find(
    (candidate) => candidate.id === id,
  )

  return { render: () => <Direction direction={direction} /> }
}

/** Today's palette, from tokens.css: the reference to compare with. */
export const Today: Story = { render: () => <Direction /> }

/** A. Steel: cool blue-grey neutrals, a deep marine blue. */
export const Steel: Story = story('steel')

/** B. Petrol: sea-green-grey neutrals, a petrol teal, a tonal secondary, an indigo info. */
export const Petrol: Story = story('petrol')

/** C. Sand and cobalt: warm stone neutrals, a cobalt ink, earthy states. */
export const SandAndCobalt: Story = story('sand')

/** Steel with its light states A: clear, recognisable hues; amber and green with dark text. */
export const SteelStatesA: Story = story('steel-states-a')

/** Steel with its light states B: the tonal hues of the dark states, carried to light. */
export const SteelStatesB: Story = story('steel-states-b')

/** Steel with its light states C: today's white text, lighter and clearer fills. */
export const SteelStatesC: Story = story('steel-states-c')

const STATE_PAIRS = PAIRS.filter(([foreground]) =>
  STATE_TOKENS.some((token) => token === foreground),
)

/** The lowest ratio of the state pairs, and whether one falls below its minimum. */
function StateRatios({ values }: Readonly<{ values: Values }>) {
  const below = STATE_PAIRS.filter(
    ([foreground, background, minimum]) =>
      contrast(values[foreground], values[background]) < minimum,
  )
  const lowest = Math.min(
    ...STATE_PAIRS.map(([foreground, background]) =>
      contrast(values[foreground], values[background]),
    ),
  )

  return (
    <p className="text-caption text-text-muted">
      Lowest state pair {lowest.toFixed(2)}:1
      {below.length > 0
        ? `, below: ${below.map(([foreground, background]) => `${foreground} on ${background}`).join(', ')}`
        : ', every pair passes'}
    </p>
  )
}

type StateRowProps = Readonly<{ direction: PaletteDirection; theme: Theme }>

/** The state colours of one palette in one theme: swatches, badges, toasts. */
function StateRow({ direction, theme }: StateRowProps) {
  const values = direction.themes[theme]

  return (
    <div
      style={variables(values)}
      className="grid grid-cols-[12rem_1fr_1fr] items-start gap-4 bg-background p-4 text-text"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-label">{direction.name}</h3>
        <StateRatios values={values} />
      </div>
      <div className="flex flex-col gap-3">
        <ul className="grid grid-cols-4 gap-2" aria-label={`State colours of ${direction.name}`}>
          {STATE_TOKENS.map((token) => (
            <li key={token} className="flex items-center gap-2 text-caption">
              <span
                aria-hidden
                className="size-6 shrink-0 rounded-item border border-border-strong"
                style={{ background: values[token] }}
              />
              <span className="flex flex-col">
                <span>{token}</span>
                <span className="font-mono text-text-muted">{values[token]}</span>
              </span>
            </li>
          ))}
        </ul>
        <StateBadges />
        <p className="text-body text-danger">The tonnage must be positive.</p>
        <p className="text-body text-info">Information as text</p>
      </div>
      <div className="flex flex-col gap-2">
        <StateToasts />
      </div>
    </div>
  )
}

/** Today's Steel states and each variant, side by side in each theme. */
export const SteelStatesSideBySide: Story = {
  render: () => (
    <div className="flex flex-col">
      <header className="flex flex-col gap-1 p-6">
        <h1 className="text-page-title">Steel: state colours compared</h1>
        <p className="text-body text-text-muted">
          Today&apos;s Steel states, then the variants A, B and C. Only the light theme changes; the
          dark and contrast themes are Steel&apos;s, repeated for reference.
        </p>
      </header>
      {THEMES.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          aria-label={`${theme} theme`}
          className="flex flex-col gap-px bg-border p-0 text-text"
        >
          <h2 className="bg-background p-4 text-section-title">{theme} theme</h2>
          {STEEL_AND_VARIANTS.map((direction) => (
            <StateRow key={direction.id} direction={direction} theme={theme} />
          ))}
        </section>
      ))}
    </div>
  ),
}
