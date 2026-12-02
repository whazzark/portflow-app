---
paths:
  - "packages/design-system/**"
---

# Design-system rules

The design system is the workspace `@portflow/design-system`, in
`packages/design-system/` (ADR 0012, ADR 0019). The `designer` agent changes it, for
an issue about the design system; a feature uses it and never edits it.

An issue about the visual layer (tokens, themes, the look of an atom, a molecule or a
template) is a style issue: label `style`, branch `style/<NNN>-<slug>`,
delivered by `/deliver <issue>` (`.claude/skills/deliver/SKILL.md`). Storybook shows
it, and the Portflow design system in Claude Design is generated from it.

## Structure

```
src/
  styles/     tokens.css (values), theme.css (Tailwind theme), constants.ts, storybook.css,
              tokens.stories.tsx (every semantic token in each theme)
  atoms/      the shadcn/ui primitives, and every component built on one primitive or none
  molecules/  generic composites of several atoms, with no domain vocabulary
  templates/  page layouts with slots, no data
              (each of these three: one folder per component, below)
  lib/        cn; hooks/use-is-mobile (the phone width, below `md`), flat
  storybook/  theme-matrix.tsx: ThemeMatrix and ThemeMatrixSurface, the helper of the
              Variants stories; Storybook only, not in the exports of the package
scripts/claude-design/   what the sync with Claude Design builds and publishes
```

- One folder per component, always, in `atoms/`, `molecules/` and `templates/`, named
  after it: the file of the component, its stories, its tests, and any file of its own
  (`atoms/button/` holds `button.tsx`, `button-variants.ts`, `button.stories.tsx`,
  `button.test.tsx`). A hook, a context or variants go in the folder of the component they
  belong to (`atoms/sidebar/sidebar-context.ts`), as a helper built on a primitive does
  when it is no component (`atoms/sonner/toasts.ts`); a deprecated alias in the folder of
  the component it renames (`templates/app-layout/office-layout.tsx`). One level only: no
  folder inside a component's folder. `lib/` stays flat (`lib/utils.ts`,
  `lib/hooks/use-is-mobile.ts`). Checked in review; a file left out of its folder, or a
  public name its folder no longer gives, fails the build of the package or of the web
  app.
- The package imports its own files by their public name, `@portflow/design-system/...`,
  never with `../../`. A component made of many parts is one file per part
  (`molecules/form/`): its files import each other with `./`, and the others import the
  file that assembles them (`molecules/form/use-app-form`). The public name of a
  component is its level and its folder (`atoms/button`), never its path in the folder:
  moving a file inside the package changes no import of `apps/web`.
- Atoms import the tokens, `lib` and other atoms, molecules import atoms, templates
  import molecules and atoms; the package imports nothing of `apps/`. Checked by Oxlint
  (`packages/design-system/.oxlintrc.json`).
- An atom or a molecule (ADR 0021): a component built on one shadcn/ui primitive, or on
  plain elements, is an atom (`pending-button` on `button`, `toasts` on `sonner`,
  `error-state`); a component that assembles several primitives is a molecule (`form/`).
- A file the shadcn CLI writes holds the primitive only: what we build on it goes in a
  file of its own, in its own folder (`atoms/pending-button/` beside `atoms/button/`), so
  that generating the primitive again never erases it.
- No barrel: the `exports` of `package.json` map each public name to its file, by a
  pattern per level for the file named after its folder
  (`"./atoms/*": "./src/atoms/*/*.tsx"`). Another file of a folder gets its own entry,
  written before the pattern, only when another file or package imports it
  (`"./atoms/toasts": "./src/atoms/sonner/toasts.ts"`), a `.ts` file that assembles a
  folder too (`./molecules/form/use-app-form`). A folder of many parts hides the others
  by a `null` entry (`"./molecules/form/*": null`). Vite, Vitest, Storybook and the
  bundle of Claude Design resolve the names of the package by these `exports`
  (`scripts/claude-design/package-exports.ts`), TypeScript by the name of the package:
  `paths` of `tsconfig.json` maps only the folders kept out of the exports
  (`storybook/`, `test/`).
- A component file (`.tsx`) exports only components, a family of them at most, and their
  props types. A hook, a context, a constant or a function goes in a file of its own: the
  variants another file needs in `<name>-variants.ts` (`atoms/button-variants`); variants
  only their component reads stay in its file, not exported (`atoms/badge`). Checked by Oxlint (`react/only-export-components`), which also keeps the
  Fast Refresh of Storybook working.
- One hook per file, named after it: `molecules/form/use-control-state.ts` exports
  `useControlState`. The functions it alone uses stay in its file. The one exception is a
  context and the one hook that reads it, which go together in `<name>-context.ts`
  (`atoms/sidebar-context`, `molecules/form/field-ids-context`); the contexts TanStack
  creates together stay in the `contexts.ts` of their folder. Checked in review.
- No import cycle, type-only imports included. Checked by Oxlint (`import/no-cycle` with
  `ignoreTypes: false`).
- Each component is a family of small parts composed like shadcn/ui
  (`.claude/rules/frontend.md`, Components). Visual variants (`variant`, `size`) belong
  to atoms only.
- Each component has its stories; one with behaviour (keyboard, open and close, focus)
  has its tests by role and accessible name.
- Each component has a `Variants` story built on `ThemeMatrix`, so that the human reviews
  it on one page without switching the toolbar. It shows every variant and state of the
  component, on the page and on a surface (`ThemeMatrixSurface`). `Variants` is the first
  story of the file, the one Storybook opens; no `Default` story is needed. Import the
  helper by its name inside the package,
  `import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'`:
  it renders its children once per theme of `THEMES`, each panel with its own
  `data-theme`, page and text, so that it renders the same whatever the toolbar chose.
  What a component opens in a portal (dialog, select, tooltip) leaves the panel and takes
  the theme of the toolbar: show such a state with the toolbar. Toasts are shown in each
  panel, one toaster per sample (`id` on the `Toaster`, `toasterId` on the toast).

## Tokens

Semantic names only. The colours are the Steel palette (issue #82): cool blue-grey
neutrals, a deep marine blue for `primary` and `ring`, state fills with white text in
`light` and muted fills with dark text in `dark`. Two themes, chosen by `data-theme`:
`light` (the default) and `dark`. One density, for a computer with a mouse and a
keyboard, whatever the pointer: no `data-density` (ADR 0022). Each theme sets the
`color-scheme` of the browser (`light`, `dark`), so that its scrollbars and native
controls match. A user who needs more contrast uses the high contrast of the operating
system: forced colours, which the components honour (a focus indicator stays visible
there, as `outline-hidden` gives). No token reacts to `prefers-contrast`: the contrast
the user chose in the system is the one shown (ADR 0022). A theme set on an element wins
over the one of its ancestors, the `dark:` variant too: it applies up to the nearest
element that sets another theme (`@scope` in `theme.css`).

| Token (CSS variable) | Tailwind utility | Use |
|---|---|---|
| `--background` | `bg-background` | The page |
| `--surface`, `--surface-muted` | `bg-surface`, `bg-surface-muted` | What sits on the page; a quiet area |
| `--text`, `--text-muted` | `text-text`, `text-text-muted` | Text; secondary text |
| `--border`, `--border-strong` | `border-border`, `border-border-strong` | Hairlines; the border of a control |
| `--ring` | `ring-ring` | Focus ring |
| `--primary`, `--primary-text` | `bg-primary`, `text-primary-foreground` | Main action, links |
| `--secondary`, `--secondary-text` | `bg-secondary`, `text-secondary-foreground` | Secondary action |
| `--danger`, `--success`, `--warning` (+ `-text`) | `bg-danger`, `text-danger-foreground`... | States |
| `--info`, `--info-text` | `bg-info`, `text-info-foreground`, `text-info` | Neutral information: an informative toast or status. A teal cyan, apart from the marine primary, never read as an action |
| `--overlay` | `bg-overlay` | Behind a dialog |
| `--skeleton` | `bg-skeleton` | The fill of a skeleton |
| `--shadow-color` | (in every `shadow-*`) | The colour of the shadows: a 10% black in light, 50% in dark, so that a shadow shows on a dark page. `shadow-control` takes half of it |
| `--control-height` | `h-control`, `size-control` | 36px |
| `--control-padding-x` | `px-control-x` | Inner padding of a control |
| `--cell-padding-y` | `py-cell` | Padding of a table cell |
| `--focus-ring-width` | `ring-focus` | The width of every focus ring, whatever the control: an atom names it beside `ring-ring`, never a raw `ring-2` or `ring-3`. An invalid control draws the same ring, in `ring`; only its border is `danger` |
| (computed) | `-inset-hit` | Hit area of a control smaller than the control height (the checkbox) |

The names shadcn/ui uses (`foreground`, `muted`, `accent`, `destructive`, `input`,
`card`, `popover`) are bound to these in `theme.css`.

**Type, radius and shadow by role.** A component names the role of its text, its corners
and its shadow, never a step of a scale. Each type utility carries its size, line height
and weight: no `font-medium` or `font-semibold` beside it. The sizes of
`text-page-title`, `text-section-title`, `text-body`, `text-control` and `text-label`
are variables of `tokens.css` (`--type-<role>-size` and `--type-<role>-line-height`),
as are the typefaces of `font-sans` and `font-mono` (`--type-family-sans`,
`--type-family-mono`, the system's), which the documentation site reads too
(`apps/docs`, ADR 0026).

| Utility | Size | Weight | Use |
|---|---|---|---|
| `text-page-title` | 24/32px | 600 | The title of a page |
| `text-section-title` | 18/28px | 600 | The title of a section, a dialog, an empty state |
| `text-body` | 14/20px | 400 | Descriptions, table cells, the message of a state, a field error |
| `text-control` | 14/20px | 400 | The value of an input or a select |
| `text-label` | 14/20px | 500 | Labels, buttons, tabs, table headers |
| `text-caption` | 12/16px | 400 | Tooltips, the group label of a select |
| `text-badge` | 12/16px | 500 | Badges |

| Utility | Value | Use |
|---|---|---|
| `rounded-control` | 6px | Buttons, inputs, the trigger of a select, skeletons, the active tab |
| `rounded-item` | 4px | Checkboxes, the items of a select, the close button of a dialog |
| `rounded-overlay` | 6px | What floats: the content of a select, tooltips, toasts |
| `rounded-card` | 8px | Dialogs, empty and error states, cards, the list of tabs |
| `rounded-pill` | full | Badges |
| `shadow-control` | the old `shadow-xs` | Outlined buttons, inputs, checkboxes, the trigger of a select |
| `shadow-raised` | the old `shadow-sm` | The active tab |
| `shadow-overlay` | the old `shadow-md` | The content of a select, menus, toasts |
| `shadow-dialog` | the old `shadow-lg` | Dialogs |

The roles are listed in `src/styles/constants.ts` (`TYPE_ROLES`, `RADIUS_ROLES`,
`SHADOW_ROLES`, `SPACING_ROLES` for the sizes of the controls, and `RING_WIDTH_ROLES` for
the width of the focus ring), which `cn` reads so that `text-label` is not merged away
as a colour, a consumer's `h-8` replaces the `h-control` of an atom, and `ring-focus`
stays beside `ring-ring`; `src/styles/theme.test.ts` keeps that list in step with
`theme.css`. A new role goes in both.

The raw type scale (`text-xs` to `text-2xl`), radii (`rounded-sm` to `rounded-xl`) and
shadows (`shadow-xs` to `shadow-lg`) stay in `theme.css` only until every atom has moved
to the semantic utilities: new code uses the semantic ones. Spacing and breakpoints are
those of Tailwind, unchanged.

**Contrast.** In each theme, every text pair reaches 4.5:1, and every control border,
focus ring and error border 3:1. `src/styles/contrast.test.ts` measures each pair the
components draw (a new colour adds its pairs there), the placeholder and the value on
every `bg-input/NN` fill the atoms give a dark control (read from the atoms: 30% at rest,
35% hovered), and the label of a hovered primary or destructive button on its
`bg-primary/90` or `bg-destructive/90` fill; it refuses a ring drawn with an alpha, which
would blend below 3:1.

## Components

| Level | Files |
|---|---|
| Atoms | `button`, `pending-button`, `input`, `input-group` (`InputGroup`, `InputGroupAddon`, `InputGroupText`, `InputGroupButton`, `InputGroupInput`: an input with a text or a button with an icon beside its value; the textarea of shadcn/ui left out), `textarea` (the look of an `input` over several lines: it opens at two lines, grows with its text, and is resized only in height), `label`, `field` (`FieldSet`, `FieldLegend`, `FieldGroup`, `Field`, `FieldContent`, `FieldLabel`, `FieldTitle`, `FieldDescription`, `FieldSeparator`, `FieldError`: the layout of fields, as the shadcn CLI writes it), `field-error` (`FieldLiveError`: the error of a field as a polite live region, built on `FieldError`), `field-divider` (`FieldDivider`: line, text, line on no fill, in place of `FieldSeparator`), `radio-group` (`RadioGroup`, `RadioGroupItem`), `select`, `checkbox`, `popover` (the shadcn/ui popover: `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverAnchor`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription`), `calendar` (the shadcn/ui calendar, on `react-day-picker`, pinned), `command` (the shadcn/ui command, on `cmdk`, pinned, without its `CommandDialog`: `Command`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandSeparator`, `CommandShortcut`), `dialog`, `alert-dialog` (the confirmation of an action that cannot be undone), `sonner` (the `Toaster`), `toasts` (`showNeutralToast`, `showUndoToast`, `showSuccessToast`, `showInfoToast`, `showWarningToast`, `showErrorToast`), `skeleton`, `badge`, `table`, `table-sort` (`TableSortHead`, `TableSortButton`), `table-expand` (`TableExpandButton`, `TableDetailRow`, `TableDetailCell`), `tabs`, `tooltip`, `separator`, `sheet`, `dropdown-menu`, `breadcrumb`, `sidebar` (the shadcn/ui sidebar, on `lib/hooks/use-is-mobile`), `loading-state`, `empty-state`, `error-state` |
| Molecules | `form/` (`use-app-form`: `useAppForm`, its field family (text, number and time inputs, alone or in `field.InputGroup` with a `field.Unit`, a password the user can show, a text area, a date in a calendar, a checkbox, a select, a combobox for one value or several, a radio group, with every part a screen composes inside `form.AppForm`, so that it imports no atom for its form) and its layout parts on the `field` atom, ADR 0021, ADR 0024), `data-table/` (`use-data-table`: `useDataTable`, `createDataTableColumnHelper` and the parts of a table, ADR 0023) |
| Templates | `access-layout` (the frame of the screens before the app layout, login, invitation, password reset and renewal: `AccessLayout` the `main` on `surface`, from `md` a decorative picture on 47% of the width, always the dark one (`--access-background-image`, a background of its `::before`), and the column in the middle of the rest, below `md` the column alone; `AccessLayoutColumn` holds the content, up to 20rem wide, no card, `AccessLayoutHeader` its centred heading with `AccessLayoutProduct` the Portflow mark, in a square of 56px, one image named "Portflow" whose file follows the theme (`--app-logo-image`), not a heading, `AccessLayoutTitle` the one `h1` and `AccessLayoutDescription`, both optional; it grows with a content taller than the window, the picture staying at the height of the window; no form or label of its own), `app-layout` (the layout of the app once the user is signed in, on the `sidebar`, its logo `AppLayoutNavLogo`, one image named "Portflow" whose file follows the theme: the full logo (`--access-logo-image`) open and on a phone, the square mark (`--app-logo-image`) collapsed; `office-layout` is its deprecated alias, re-exporting each part under its old name) |

**Button.** A filled button, `default` and `destructive`, draws its focus ring with a
`background` halo (`ring-offset-2 ring-offset-background`): the ring is the colour of the
primary fill, and `destructive` on a destructive button, so without it the ring would
merge with the fill. The other variants draw it with no halo. Every variant takes
`outline-hidden` on keyboard focus (`outline-none` at rest): forced colours paint it where
they drop the ring, on the focused button only. A label longer than
its room is truncated (`max-w-full`, its text in a `truncate` span; with `asChild` the
child truncates its own text): an atom imports no other atom, so the screen wraps such a
button in a `Tooltip` that gives the whole label.

**Sidebar.** The shadcn/ui sidebar, on the tokens: its `sidebar-*` colours are bound in
`theme.css` to `surface-muted`, `text`, `primary`, `secondary` (a hovered or current link),
`border` and `ring`, with no colour of its own. A link and the trigger take the height of
a control, so the column of icons is a control plus `p-2` on each side. From `md` it is a
column that collapses (`collapsible="icon"`); below `md` (`useIsMobile`, a media query) a
sheet named by `mobileTitle`, which gives the focus back to the trigger when it closes.
The trigger says `aria-expanded`. Ctrl+B (Cmd+B) toggles it, and its state is written to
the `sidebar_state` cookie, as shadcn/ui ships it. `AppLayout` builds the navigation of
the app on it: a header with the logo alone (`AppLayoutNavLogo`: one image named "Portflow" whose file follows the theme, not a heading, no content; the full logo (`--access-logo-image`) when open and in the sheet of a phone, the square mark (`--app-logo-image`) at the height of a control when collapsed, swapped in CSS by `group-data-[collapsible=icon]`; no title beside it, which would repeat the name; `AppLayoutNavTitle` stays for a navigation with no logo), the links in sections (`AppLayoutNavGroup`, a list its `label`
names; collapsed, a line in place of the titles), the user signed in at its foot
(`AppLayoutNavUser`: initials, name and role, a button that opens their menu of
`AppLayoutNavUserItem`s; with no item, text at the same place, with no chevron, hover or
focus; collapsed, the initials only, the name and role still read), the breadcrumb beside the trigger
as the title of the page (`AppLayoutHeader`, `AppLayoutBreadcrumb`, its last step
`AppLayoutBreadcrumbPage` the `h1`), and `AppLayoutNavLink`, filled and marked
by a bar of `primary` (Highlight in forced colours) when `current` (`aria-current="page"`),
which shows its name in a tooltip collapsed and closes the sheet on a phone.

**Input group.** The group draws the control of the input atom (its height, border,
fill, shadow, hover, the read-only fill, and the `danger` border of an invalid input); its
`InputGroupInput` draws none of its own. The focus of the input draws the ring of the token
around the whole group, along its corners, over a border in `ring`; the input keeps its
transparent outline on focus, for forced colours. Change it with
`atoms/input/input.tsx`. A disabled input dims the group once. Neither the group nor an addon
takes `role="group"` (shadcn/ui gives both one): a group with no name says nothing. An
addon is drawn, not read: its input names its text in `aria-describedby`. The text of
an addon is `text-control` in `text-muted`; a click on it focuses the input. In a form,
`field.InputGroup` around a `field.NumberInput` (or `field.TextInput`) and a
`field.Unit` whose children the screen gives: the input names the unit as described by,
first, before the description and the error. The atom and the molecule carry no unit.
`InputGroupButton` is a ghost button of 24px, centred in the square of 36px at its side (its
addon takes 6px in place of the padding of the control) and pressed over all of it, with
an icon as its child, named by its `aria-label`: muted, `text` when hovered with no fill, with its own focus ring, inside the
group. It takes the `disabled` of its input, and the group dims the two once. In a form, a
field in a group is left when the focus leaves the group, not when it moves from the input
to a button of it.

**Password.** A password the user can show, in an input group bound to a field:
`field.PasswordGroup` around `field.PasswordInput` (the screen gives its `autoComplete`)
and `field.PasswordToggle` (`showLabel`, `hideLabel`: its name in each state, given by the
screen, with no `aria-pressed` beside it). Hidden at first; the button changes neither the
value nor the error, and sends nothing. A click on it leaves the focus in the input; Tab
reaches it after the input. Shown, the browser does not check its spelling, which may send
it to a server, nor correct it. A read-only password can be shown; only `field.Field`
disables one, its button with it.

**Alert dialog.** Radix `AlertDialog`, with the look of `dialog` (its tokens, its
reduced motion) and no close button in its corner. Always modal: role `alertdialog`, the
focus on `AlertDialogCancel` (an outlined button, the least destructive action) when it
opens, closed by Escape or an action and never by a click outside. `AlertDialogAction` is a
primary button, or `variant="destructive"` when it destroys; preventing the default of its
click keeps it open, for an action that waits for the server. It holds no scrolling body:
it scrolls as a whole when taller than the window. Since it is always modal, its `Variants`
story opens each sample from a trigger into the page of its panel, one at a time.

**Checkbox.** `checked="indeterminate"` is partly checked: a dash on the fill of a
checked box, for a box that selects every row of a table when only some are.

**Date and time.** A date and a time are two fields of a form, each with its label and
its error, named together by a `form.FieldSet`. The date: `field.DatePicker` around
`field.DatePickerTrigger` (a button with the look of an input, named by the label of the
field and the date it shows, or its `placeholder`) and `field.DatePickerCalendar` (the
`calendar` in a `popover`, a dialog named by the label, the focus on the day of the date
or on today; choosing a day closes it and gives the focus back). Its value is the day
chosen, `YYYY-MM-DD`, the empty string while none is. The time: `field.TimeInput`, an
input of type `time`, its value `HH:mm` as the browser gives it, its clock button hidden as
shadcn/ui does. Neither carries a time zone: how they become the value of the API is the
mapper's (ADR 0021). The trigger shows the date as `Dec 9, 2026`, in the language of the
calendar, whose weeks start on Sunday.

**Combobox.** One or several values chosen in a list too long for a select: the
`command` in a `popover`, bound to a field. `field.Combobox` (one value: the value of the
option chosen, the empty string while none is) or `field.MultiCombobox` (several: the
values chosen, in the order they were chosen), around `field.ComboboxTrigger` (a button
of role `combobox` with the look of the trigger of a select, named by the label of the
field) and its `field.ComboboxValue` (its `placeholder`, or its children: the text of
what is chosen, which the screen writes from its data), then `field.ComboboxContent`
(a dialog named by the label, as wide as the trigger; its `label` names the search)
with `field.ComboboxInput`, `field.ComboboxList` (a listbox named by the label,
`aria-multiselectable` for several), `field.ComboboxEmpty`, `field.ComboboxGroup`,
`field.ComboboxItem` (its `value`; checked, `aria-checked` and a check) and
`field.ComboboxSeparator`. The search matches the text of an option (and its
`keywords`), so two options show two different texts. Enter, Space or an arrow key opens
it with the focus in the search; one value closes on a choice and gives the focus back,
several stay open until Escape. It is checked once the focus leaves it with the list
closed. The search keeps the focus while the list is open: its ring is drawn inside it.

**Data table.** TanStack Table (`@tanstack/react-table`, pinned) bound once to the table
atoms by `createTableHook` in `molecules/data-table/` (ADR 0023): one file per part, read
through the contexts of `contexts.ts`, assembled by `use-data-table.ts`; the atoms never
import TanStack Table. The screen gives the columns (`createDataTableColumnHelper`), the
data, the content of a detail and every label and accessible name; a column renders its
own header and cells with the atoms. Parts: `table.Header`, `table.Body`, `table.Row`
(`data-state="selected"` on a selected row), `table.DetailRow`; in a header
`header.SortHead`, `header.SortButton`, `header.SelectAllCheckbox`; in a cell
`cell.SelectRowCheckbox`, `cell.ExpandButton`. One column sorts at a time: up, then down,
then a third click unsorts it. Rows are selected one box at a time, with no range on
Shift-click. The sort is local, or controlled by the screen (`state.sorting`,
`onSortingChange`, kept in the URL), and `manualSorting` when the API sorts. The rows can
all open on a detail (`getRowCanExpand`, which the screen may narrow), which stays open
when the API returns the rows again; expanded and selected rows are local unless the
screen controls them.

**Toasts.** The `Toaster` turns on Sonner's rich colours and binds them to the tokens:
a success, an error, a warning and an information are filled with `success`, `danger`,
`warning` or `info`, their text and icon in its `-text` token, and their action swaps the
two, with no hover (a darker fill would fall below 4.5:1 in light); a neutral toast and the undo toast stay on `surface`, their description in
`text-muted` (as that of a loading toast), their action in `primary`, `primary/90` on hover. Sonner names its own
`--success-text`, `--warning-text` and `--info-text` on its list:
the `Toaster` reads our tokens on a wrapper under `--toaster-<state>-text` and gives them
back to the list. A button inside a toast draws its ring with a `background` halo
(`ring-offset-background`), so that the ring stands apart from a coloured fill. A toast
takes `text-body`, `shadow-overlay` and `rounded-overlay`, its title `text-label`, its
description `text-body`, its action `text-label` and `rounded-control`, and its list
`font-sans`, in place of Sonner's fixed sizes, line heights, typeface and shadow; its focus
ring adds to the shadow. Every helper shows a close button (`closeButton` per toast), a
24px circle (`rounded-pill`) on its corner. The undo toast stays 8 seconds, the others
Sonner's 4 (ADR 0021).
A toast, its buttons and its list also take `outline-hidden` on focus: a transparent
outline that forced colours paint, where they drop the ring. Under reduced motion the
spinner of a loading toast stands still and the list does not move. Sonner gives the focus
back to where it came from when it leaves the list: the `Toaster` keeps it from noting
that place, so that Tab moves on out of the list; Alt+T still moves the focus to it.
Sonner stops the time of its toasts while their list is expanded (on hover): the `Toaster`
also expands it while the focus is in it, so that no toast leaves under the focus.

## Adding or changing an atom

1. Only an atom a screen needs now.
2. Generate it with the pinned CLI, from `packages/design-system/`:
   `pnpm dlx shadcn@4.23.0 add <name>` (`components.json` writes into `src/atoms/`).
3. Move each file the CLI wrote, `src/atoms/<name>.tsx`, into its folder,
   `src/atoms/<name>/<name>.tsx` (the alias `ui` of `components.json` names a level, not
   a folder): until then the pattern of the `exports` does not find it. A primitive the
   CLI writes again lands at `src/atoms/<name>.tsx` too, beside its folder: carry what
   changed into the file of the folder, then delete it.
4. Check what the CLI changed: pin each dependency it added to an exact version, remove
   any it added by mistake (it has added a package named `cn` and `next-themes`), and
   leave `src/styles/` as it was.
5. Adapt it once: heights on the control tokens (`h-control`), semantic colours, the
   semantic type, radius and shadow utilities (`text-label`, `rounded-control`,
   `shadow-control`) in place of the raw scale, no arbitrary value where a token
   exists, `type` and function declarations (Oxlint), no `"use client"`. What the file
   exports besides its components stops being exported when no other file needs it (its
   `cva` variants, most often), or moves to a file of its own (Structure). A hook it writes is named after the hook: the
   `use-mobile.ts` of the CLI is `lib/hooks/use-is-mobile.ts` here.
6. Its tests and its stories in its folder, and its entry for Claude Design (below).

## Claude Design

The Portflow design system: <https://claude.ai/artifact/YCFSzihTejH5S2cz8raK65>. It
is read-only there (`"editing": "code"`): a change is made in the package. It is
private to its owner until shared from its page.

**What it holds.** `scripts/claude-design/` builds it from the package: `tokens.json`
from the CSS of `src/styles/`, the brand book and one guideline and live preview per
component (`content.ts`), the cover, an IIFE bundle that carries React 19 and assigns
`window.Portflow` (`entry.ts`), its stylesheet and types, and the index. A component added or
renamed gets its entry in `content.ts` and `entry.ts`.

**Which React runs it.** A page with no React, as the previews of the system, gets the
React 19 of the bundle. The canvas of a mock-up renders with its own React 18: the bundle
leaves it in place and runs on it, through `scripts/claude-design/react-compat/`, which
gives React 18 what the package uses of React 19: `use(context)`, a context rendered as
its own provider, and `ref` as a prop. Another API of React 19 (`use(promise)`,
`useActionState`, `useOptimistic`) needs its bridge there, with its test, before a
component uses it: without it, the component fails on the canvas only.

**When it is synced.** It follows `main`: `/design` syncs it before drawing a mock-up,
when `meta.packageRef` of its `project/tokens.json` is not the last commit of `main`
that changed the package. Sync it from a checkout whose package is the one of `main`,
never from a branch that changes the package.

**How.**

1. `read` the published `project/design-system.json` of the system: the sync keeps
   every key of it.
2. Build, with the path where the read saved it:
   `pnpm --filter @portflow/design-system run build:claude-design --index <path>`.
   It checks before it builds: `origin/main` up to date with GitHub (fetch first), and
   the whole checkout the same as `origin/main` outside `design/`, with nothing
   uncommitted or untracked; then it installs from main's lockfile with no lifecycle
   script, since the bundle inlines the dependencies.
   Then it empties `packages/design-system/claude-design/` and writes `project/` there
   (not committed). Without `--index` it builds the same files as a check, with no
   index: that folder is not published.
3. Publish that folder to the system's url in one Artifact call: `root` the
   `claude-design` folder, `file_path` its `project/design-system.json`, `files` every
   other file under `project/`, with `contentType` `text/plain` for
   `project/components/index.d.ts` (a `.ts` file is not served otherwise).

## Commands

From the root of the repository:

```
pnpm build --filter @portflow/design-system          # type check, then the static Storybook
pnpm lint --filter @portflow/design-system
pnpm format:check --filter @portflow/design-system
pnpm test --filter @portflow/design-system           # Vitest: components, contrast, theme utilities
pnpm --filter @portflow/design-system storybook      # http://127.0.0.1:6006
pnpm --filter @portflow/design-system run build:claude-design [--index <path>]
```

Storybook is the showcase: its sidebar lists every component, its toolbar switches
the theme without reloading. The end-to-end test of that toolbar and of
the templates is `packages/e2e/tests/design-system.spec.ts`: Playwright serves the
built Storybook.
