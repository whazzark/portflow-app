// The texts and previews of the design system in Claude Design. Each preview mirrors the
// stories of its component; the labels are examples, in English like the interface.

export type ComponentCard = {
  name: string
  group: string
  height: number
  readme: string
  /** The body of the preview script: `P` is `window.Portflow`, `h` is `React.createElement`. */
  render: string
}

export const README = `# Portflow

The design system of Portflow, the bulk discharge management of a port site: one set of
tokens and components for screens used at a computer, indoors, with a mouse and a
keyboard (dense tables).

This system is generated from the code, \`packages/design-system\` of the repository
(ADR 0019). It is read-only here: a change is made in the code, then the system is synced
again. When the two differ, the code is right.

## Principles

- **Semantic tokens only.** A component names what a colour is for (\`surface\`,
  \`text-muted\`, \`primary\`, \`danger\`), and the role of a type, radius or shadow
  (\`text-section-title\`, \`rounded-card\`, \`shadow-overlay\`), never a raw colour or a
  step of a scale. The raw scales stay only until every component has moved.
- **Two themes, one set of names.** \`light\` is the default, \`dark\` for dim rooms.
  A theme changes values, never components. A user who needs more contrast uses the
  high contrast of the operating system: forced colours, which the components honour.
- **One density.** Every user works at a computer, with a mouse and a keyboard: controls
  36px high, dense tables.
- **Every width.** From a phone (below 640px) to a wide screen, with no horizontal scroll
  of the page. Mobile first: the narrow form is the base, wider screens add to it. A
  dense table becomes one card per row on narrow screens.
- **Every read has its states.** Loading (a status with a placeholder), empty (what is
  missing and the action that fills it), error (what went wrong and a retry). Prefer an
  undo toast to a confirmation dialog.
- **Real elements.** Buttons are buttons, links are links, every control has a label.
  Everything is reachable and operable with the keyboard. UI copy is in English.

## Visual foundations

- **Colour.** The Steel palette: cool blue-grey surfaces and ink with a tint of their
  own; one deep marine blue for primary actions, links and the focus ring; red, green
  and ochre only for danger, success and warning; a teal cyan for neutral information,
  never read as an action. The light theme keeps the state fills clear with white text;
  the dark theme stays calm, with muted fills and dark text, never neon. Every text pair
  reaches 4.5:1 and every control border and focus ring 3:1, in both themes.
- **Type.** The system typeface of the device, no web font to load on a weak network.
  Seven roles, each with its size, line height and weight: \`page-title\` and
  \`section-title\` (semibold); \`body\` and \`control\` (regular)
  and \`label\` (medium), 14px; \`caption\` (regular) and \`badge\` (medium), 12px.
- **Shape.** Small radii by role (\`item\` 4px, \`control\` and \`overlay\` 6px, \`card\`
  8px, \`pill\` for badges), hairline borders between rows, soft shadows only on what
  stands above the page (\`control\`, \`raised\`, \`overlay\`, \`dialog\`), in the
  shadow colour of the theme: darker in \`dark\`, so that they show on a dark page.
- **Spacing.** The 4px scale of Tailwind. Control heights and table row padding are
  tokens.
- **Focus.** Every control shows the keyboard focus with the same ring: in \`ring\`, at
  one width for every control, the token \`focus-ring-width\` (the utility
  \`ring-focus\`), never a width of its own.

## Layouts

- **Page layout**: one centred column, for technical pages and the states of a route.
- **App layout**: the layout of the app once the user is signed in, a navigation and
  the content; the navigation is a sheet the trigger opens below 768px, a column on the
  left from 768px that collapses to its icons.

## Iconography

Icons come from Lucide, at 16px inside controls, in the colour of the text around them.
An icon never carries meaning alone: it sits next to a label, or the control has an
accessible name.

## Not synced

- The typeface is a proposal awaiting the decision of the maintainer. The palette, Steel,
  was chosen in issue #82.
- There is no logo yet: the name is set in plain type.
`

const card = (
  name: string,
  group: string,
  height: number,
  readme: string,
  render: string,
): ComponentCard => ({ name, group, height, readme, render })

export const COMPONENTS: ComponentCard[] = [
  card(
    'Button',
    'Actions',
    72,
    `# Button

The action of a screen: it does something, where a link goes somewhere.

- \`variant\`: \`default\` (the main action, one per area), \`secondary\`, \`outline\`, \`ghost\`
  (toolbars, navigation), \`destructive\` (an action that deletes), \`link\`.
- \`size\`: \`default\` is the height of a control (36px), its label 14px; \`icon\` is a
  square of the same height, named by its \`aria-label\`.
- \`asChild\` renders the child element (a router link) with the look of a button.
- On a filled button (\`default\`, \`destructive\`), the focus ring is set apart from the
  fill by a halo of the page colour.
- A label longer than its room ends with an ellipsis: wrap such a button in a \`Tooltip\`
  that gives the whole label.
- A disabled button says why next to it, and how to unblock it.
`,
    `h('div', { className: 'flex flex-wrap gap-2' },
      h(P.Button, null, 'Record'),
      h(P.Button, { variant: 'secondary' }, 'Secondary'),
      h(P.Button, { variant: 'outline' }, 'Cancel'),
      h(P.Button, { variant: 'ghost' }, 'Ghost'),
      h(P.Button, { variant: 'destructive' }, 'Delete'),
      h(P.Button, { variant: 'link' }, 'Link'))`,
  ),
  card(
    'PendingButton',
    'Actions',
    56,
    `# PendingButton

A button whose action takes time: a submit button, or an action button bound to the
pending state of its request.

- \`pending\`: while the action runs, the button looks disabled, shows a spinner, says it
  is busy (\`aria-busy\`) and cannot be pressed, so that the action is never sent twice.
  It keeps its label and the focus: it is \`aria-disabled\`, not \`disabled\`. While it
  shows the keyboard focus it is not dimmed, so that its focus ring stays opaque.
- Takes the \`variant\` and the \`size\` of \`Button\`, which it is built on.
`,
    `h('div', { className: 'flex flex-wrap gap-2' },
      h(P.PendingButton, { pending: false }, 'Close the hold'),
      h(P.PendingButton, { pending: true }, 'Close the hold'))`,
  ),
  card(
    'Badge',
    'Status',
    56,
    `# Badge

A short status next to a datum: active, planned, refused.

- \`variant\`: \`default\`, \`secondary\` (a neutral status), \`success\` (a state that
  is fine: available, done), \`warning\` (a state that needs attention: suspended,
  late), \`info\` (a neutral state under way), \`destructive\` (a refusal or an error),
  \`outline\` (a closed or archived item).
- \`success\`, \`warning\` and \`info\` are filled with their state token, the text in its
  \`-text\` token, as the toasts of the same state.
- \`text-badge\` and \`rounded-pill\`: 12px, medium.
- Words, never colour alone: the label says the status.
- Never a link, never focusable: nothing changes on hover or focus.
`,
    `h('div', { className: 'flex flex-wrap gap-2' },
      h(P.Badge, null, 'Active'),
      h(P.Badge, { variant: 'secondary' }, 'Planned'),
      h(P.Badge, { variant: 'success' }, 'Available'),
      h(P.Badge, { variant: 'warning' }, 'Suspended'),
      h(P.Badge, { variant: 'info' }, 'In progress'),
      h(P.Badge, { variant: 'destructive' }, 'Refused'),
      h(P.Badge, { variant: 'outline' }, 'Closed'))`,
  ),
  card(
    'Input',
    'Forms',
    176,
    `# Input

A text field, always named by a \`Label\` (\`htmlFor\` and \`id\`).

- Its height is that of a control, its value in \`text-control\`. The placeholder is an
  example, never the label.
- In light it is filled with \`surface\`, a white well on the page; in dark, with a
  30% fill of \`border-strong\`.
- Hovering an editable input darkens its border; a read-only one keeps its resting
  border. On focus, its border and the focus ring (\`ring-focus\`) take the \`ring\`
  colour, at once.
- \`aria-invalid\` draws its border in \`danger\`; on focus it draws the ordinary
  \`ring\` over that border. The message is a text next to it, never the colour alone.
  \`disabled\` dims it and takes it out of the tab order; \`readOnly\` fills it with
  \`surface-muted\`, so that it does not look editable, and keeps it in the tab order,
  its value selectable.
- \`inputMode="decimal"\` for weights, so that a phone opens its number keyboard.
`,
    `h('div', { className: 'flex max-w-sm flex-col gap-4' },
      h('div', { className: 'flex flex-col gap-2' },
        h(P.Label, { htmlFor: 'vessel' }, 'Vessel'),
        h(P.Input, { id: 'vessel', placeholder: 'Name of the vessel' })),
      h('div', { className: 'flex flex-col gap-2' },
        h(P.Label, { htmlFor: 'weight' }, 'Gross weight (t)'),
        h(P.Input, { id: 'weight', 'aria-invalid': true, defaultValue: '-3' })))`,
  ),
  card(
    'InputGroup',
    'Forms',
    264,
    `# InputGroup

An input with an addon beside its value: a unit the value is counted in, a short text
before it, or a button with an icon. The screen gives the text of the addon; the group
carries none.

- Parts: \`InputGroup\`, \`InputGroupInput\`, \`InputGroupAddon\` (\`align\`:
  \`inline-start\`, before the value, the default; \`inline-end\`, after it) and its
  \`InputGroupText\` or \`InputGroupButton\`.
- The group draws the control of an input: its height, border, corners, shadow and fill,
  its hover, the focus ring of its input around the whole group, the \`danger\` border
  of an invalid input, the muted fill of a read-only one. A disabled input dims the group
  once, its addon with it.
- The text of an addon is set in \`text-control\` and \`text-muted\`. A click on it
  focuses the input; Tab skips it.
- An addon is drawn, not read: give the input \`aria-describedby\` the \`id\` of its
  text, so that a screen reader reads the unit too. In a form, \`field.InputGroup\` and
  \`field.Unit\` do it.
- \`InputGroupButton\`: a button of 24px with an icon of 16px as its child, named by its
  \`aria-label\`, after the input in the tab order. Its icon is \`text-muted\`, \`text\`
  when hovered, with no fill; it draws its own focus ring inside the group. Give it the
  \`disabled\` of its input: the group dims the two once. A password has its own parts: see
  the card Password.
`,
    `h('div', { className: 'flex max-w-sm flex-col gap-4' },
      h('div', { className: 'flex flex-col gap-2' },
        h(P.Label, { htmlFor: 'group-weight' }, 'Gross weight'),
        h(P.InputGroup, null,
          h(P.InputGroupInput, { id: 'group-weight', inputMode: 'decimal', className: 'tabular-nums', defaultValue: '28.4', 'aria-describedby': 'group-weight-unit' }),
          h(P.InputGroupAddon, { align: 'inline-end' }, h(P.InputGroupText, { id: 'group-weight-unit' }, 't')))),
      h('div', { className: 'flex flex-col gap-2' },
        h(P.Label, { htmlFor: 'group-tare' }, 'Tare'),
        h(P.InputGroup, null,
          h(P.InputGroupInput, { id: 'group-tare', inputMode: 'decimal', className: 'tabular-nums', defaultValue: '-3', 'aria-invalid': true, 'aria-describedby': 'group-tare-unit' }),
          h(P.InputGroupAddon, { align: 'inline-end' }, h(P.InputGroupText, { id: 'group-tare-unit' }, 'kg')))),
      h('div', { className: 'flex flex-col gap-2' },
        h(P.Label, { htmlFor: 'group-ticket' }, 'Ticket'),
        h(P.InputGroup, null,
          h(P.InputGroupInput, { id: 'group-ticket', defaultValue: 'T-0418' }),
          h(P.InputGroupAddon, { align: 'inline-end' },
            h(P.InputGroupButton, { 'aria-label': 'Clear the ticket' },
              h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', 'aria-hidden': true },
                h('path', { d: 'M18 6 6 18M6 6l12 12' })))))))`,
  ),
  card(
    'Textarea',
    'Forms',
    224,
    `# Textarea

A text over several lines, as a comment, always named by a \`Label\` (\`htmlFor\` and
\`id\`). The look of an \`Input\`, over several lines.

- It opens at two lines (64px) and grows with its text, where the browser sizes a field
  to its content; the user can drag it taller, never wider. Its text in \`text-control\`;
  Enter adds a line. The placeholder is an example, never the label.
- In light it is filled with \`surface\`; in dark, with a 30% fill of \`border-strong\`.
- Hovering an editable textarea darkens its border; on focus, its border and the focus
  ring (\`ring-focus\`) take the \`ring\` colour, at once.
- \`aria-invalid\` draws its border in \`danger\`; the message is a text next to it,
  never the colour alone. \`disabled\` dims it and takes it out of the tab order;
  \`readOnly\` fills it with \`surface-muted\` and keeps it in the tab order.
- In a form, use \`field.TextArea\` of \`useAppForm\`, not the atom.
`,
    `h('div', { className: 'flex max-w-sm flex-col gap-4' },
      h('div', { className: 'flex flex-col gap-2' },
        h(P.Label, { htmlFor: 'comment' }, 'Comment'),
        h(P.Textarea, { id: 'comment', placeholder: 'What happened, in a few words' })),
      h('div', { className: 'flex flex-col gap-2' },
        h(P.Label, { htmlFor: 'reason' }, 'Reason'),
        h(P.Textarea, { id: 'reason', 'aria-invalid': true, defaultValue: 'Rain' })))`,
  ),
  card(
    'Label',
    'Forms',
    104,
    `# Label

The name of a control, read by assistive technologies and clickable to focus it.

- Pair it with an \`Input\` or a \`Select\` through \`htmlFor\`; wrap a \`Checkbox\` in it.
- \`text-label\`, 14/20px medium: a long label wraps, and the checkbox or radio it holds
  stays on its first line.
- A label that wraps an enabled \`Checkbox\` shows the pointer: clicking its text toggles
  the box. Over a disabled one, it shows \`not-allowed\`.
- Its text takes \`text-muted\` when its control is disabled: by itself when it wraps
  the control or follows it; a label before its control takes \`data-disabled\`.
- Stacked labels that wrap a \`Checkbox\` stand at least 12px apart (\`gap-3\`): the 24px
  circle of WCAG 2.5.8 centred on each 20px row then stays 8px clear of the next one.
`,
    `h('div', { className: 'flex max-w-xs flex-col gap-3' },
      h(P.Label, null, 'Berth'),
      h(P.Label, null, h(P.Checkbox, null), 'Hatches inspected and signed off by the foreman before the first grab'),
      h(P.Label, null, h(P.Checkbox, { disabled: true }), 'Closed hold'))`,
  ),
  card(
    'Field',
    'Forms',
    420,
    `# Field

The layout of fields, from shadcn/ui. A screen does not wire it to a value by hand: the
\`Form\` binds it to the state of each field and gives the same parts
(\`field.Field\`, \`field.Label\`, \`field.Content\`, \`field.Description\`,
\`field.Error\`; \`form.FieldSet\`, \`form.Legend\`, \`form.Description\`, \`form.Group\`,
\`form.Separator\`).

- \`FieldSet\` is a real \`fieldset\`, named by its \`FieldLegend\`: a section title
  (\`variant="legend"\`, the default) or the type of a label (\`variant="label"\`). Disabled,
  it disables every control inside; mark each \`Field\` disabled too, so that its label
  dims (the form does it). Its legend stands 8px above
  what follows, its parts 16px apart; in a form, \`form.Description\` under the legend
  describes the set.
- \`FieldGroup\` stacks fields 16px apart. Between fields, use \`FieldDivider\`: a
  decorative hairline, and with a short text, line, text, line, 8px apart, on no fill, so
  that it is right on the page and on a surface; a text too long for its column wraps,
  centred, and the divider grows with it. \`FieldSeparator\` (shadcn/ui) sets its
  text on a patch of the page colour, which shows on a surface: do not use it.
- \`Field\` stacks its label, its control, its description and its error 8px apart.
  \`orientation="horizontal"\` puts the control beside its label; \`"responsive"\` does
  once its \`FieldGroup\` is \`md\` wide. \`data-disabled="true"\` dims its label to
  \`text-muted\`, a colour and not an opacity: the control dims itself.
- \`FieldContent\` holds a title (\`FieldTitle\`, or a \`FieldLabel\`) and a description
  beside a checkbox or a radio. A \`FieldLabel\` that wraps a whole \`Field\` draws a
  choice card: unchecked, the edge of a control (\`input\`), which darkens to \`text\` on
  hover while its control is enabled; checked, \`primary\`, at half its strength when
  disabled. The whole card, its control included, shows the pointer.
- \`FieldDescription\` says what a field asks for, in \`text-body\` and \`text-muted\`.
- \`FieldError\` is the error of shadcn/ui, in words, in \`text-body\` and \`danger\`: its
  children, or its \`errors\` (each message once, a list when several). It is an alert,
  absent while there is no error. Under a control, use \`FieldLiveError\` (with the \`id\`
  the control names in \`aria-describedby\`), built on it: always there, a polite live
  region, empty it takes no room but stays in the accessibility tree, so that a screen
  reader reads it out when it appears; never one alert per field. An invalid field does
  not turn red as a whole: only its control's border and its error do.
`,
    `h(P.FieldSet, { className: 'max-w-sm' },
      h(P.FieldLegend, null, 'Truck'),
      h(P.FieldGroup, null,
        h(P.Field, null,
          h(P.FieldLabel, { htmlFor: 'field-weight' }, 'Gross weight (t)'),
          h(P.Input, { id: 'field-weight', defaultValue: 'abc', 'aria-invalid': true, 'aria-describedby': 'field-weight-description field-weight-error' }),
          h(P.FieldDescription, { id: 'field-weight-description' }, 'The weight the weighbridge shows.'),
          h(P.FieldLiveError, { id: 'field-weight-error' }, 'Enter a number')),
        h(P.FieldDivider),
        h(P.Field, { orientation: 'horizontal' },
          h(P.Checkbox, { id: 'field-sealed', 'aria-describedby': 'field-sealed-description' }),
          h(P.FieldContent, null,
            h(P.FieldLabel, { htmlFor: 'field-sealed' }, 'Hatches sealed'),
            h(P.FieldDescription, { id: 'field-sealed-description' }, 'Before the first grab.'))),
        h(P.Field, { 'data-disabled': 'true' },
          h(P.FieldLabel, { htmlFor: 'field-hold' }, 'Hold'),
          h(P.Input, { id: 'field-hold', defaultValue: 'Hold 3', disabled: true }),
          h(P.FieldLiveError, { id: 'field-hold-error' }))))`,
  ),
  card(
    'Checkbox',
    'Forms',
    132,
    `# Checkbox

An option that is on or off, inside its \`Label\` so that the whole label is the target.

- Toggled with Space. For one choice among several, use a \`RadioGroup\` (few choices,
  all in view) or a \`Select\`.
- Hovering the box or the text of its label darkens the border of an unchecked box; the
  focus ring stands 2px off the box, so that it shows on a checked one.
- \`disabled\` dims it and takes it out of the tab order; \`aria-invalid\` draws its border
  in \`danger\`, and on focus the ordinary \`ring\`, as an input.
- \`checked="indeterminate"\`: partly checked, a dash on the fill of a checked box, for a
  box that selects every row of a table when only some are (\`DataTable\`).
`,
    `h('div', { className: 'flex flex-col gap-3' },
      h(P.Label, null, h(P.Checkbox, null), 'Night shift'),
      h(P.Label, null, h(P.Checkbox, { defaultChecked: true }), 'Rain stop'),
      h(P.Label, null, h(P.Checkbox, { checked: 'indeterminate' }), 'Every hold'),
      h(P.Label, null, h(P.Checkbox, { disabled: true }), 'Closed hold'),
      h(P.Label, null, h(P.Checkbox, { 'aria-invalid': true }), 'Hatches inspected'))`,
  ),
  card(
    'RadioGroup',
    'Forms',
    132,
    `# RadioGroup

One choice among a few, all in view: \`RadioGroup\` and its \`RadioGroupItem\`, each inside
its \`Label\` (or a \`FieldLabel\` that wraps a \`Field\`, for a choice in a card).

- Named by \`aria-labelledby\` (the label of its field, or a legend). Tab reaches it; the
  arrows move the choice.
- A 16px circle with the hit area of the checkbox; the chosen one takes \`primary\`, and
  its focus ring stands 2px off it. Choices stand 12px apart.
- \`disabled\` on the group or on one item dims it and takes it out of the tab order;
  \`aria-invalid\` on the group draws each circle in \`danger\`.
- In a form, \`field.RadioGroup\` with \`field.Radio\` or \`field.RadioCard\` (each around
  a \`field.RadioItem\`) binds it to a field.
`,
    `h(P.RadioGroup, { 'aria-label': 'Discharge', defaultValue: 'conveyor' },
      h(P.Label, null, h(P.RadioGroupItem, { value: 'grab' }), 'Grab'),
      h(P.Label, null, h(P.RadioGroupItem, { value: 'conveyor' }), 'Conveyor'),
      h(P.Label, null, h(P.RadioGroupItem, { value: 'pump', disabled: true }), 'Pump (unavailable)'))`,
  ),
  card(
    'Select',
    'Forms',
    156,
    `# Select

One choice in a short list, named by a \`Label\`.

- Parts: \`Select\`, \`SelectTrigger\` (give it the \`id\` of the label), \`SelectValue\`
  (its \`placeholder\`), \`SelectContent\`, \`SelectItem\`.
- Opened and chosen with the keyboard. A long list that needs a search is a
  \`field.Combobox\` (card Combobox), not this one.
- The trigger is a control: hovering it darkens its border, its focus ring is drawn in
  \`ring\`, and its border keeps that colour while its list is open. A value longer than
  the trigger ends with an ellipsis.
- Its list fades and zooms in; under reduced motion it only fades.
- \`disabled\` on \`Select\` dims it and takes it out of the tab order; \`aria-invalid\`
  on \`SelectTrigger\` draws its border in \`danger\`, and on focus the ordinary \`ring\`,
  as an input.
- The list opens 4px below the trigger, above it when there is no room below, as wide as
  the trigger and edged in \`border-strong\`; a long option wraps.
- In the list, the highlighted option is filled with \`primary\`, the chosen one carries a
  check, and a \`disabled\` option is dimmed and skipped by the keyboard.
`,
    `h('div', { className: 'flex max-w-sm flex-col gap-2' },
      h(P.Label, { htmlFor: 'berth' }, 'Berth'),
      h(P.Select, null,
        h(P.SelectTrigger, { id: 'berth', className: 'w-full' }, h(P.SelectValue, { placeholder: 'Choose a berth' })),
        h(P.SelectContent, null,
          h(P.SelectItem, { value: 'north' }, 'North quay'),
          h(P.SelectItem, { value: 'south' }, 'South quay'),
          h(P.SelectItem, { value: 'west', disabled: true }, 'West quay (closed)'))),
      h(P.Label, { htmlFor: 'berth-invalid' }, 'Next berth'),
      h(P.Select, { defaultValue: 'south' },
        h(P.SelectTrigger, { id: 'berth-invalid', className: 'w-full', 'aria-invalid': true }, h(P.SelectValue, { placeholder: 'Choose a berth' })),
        h(P.SelectContent, null,
          h(P.SelectItem, { value: 'north' }, 'North quay'),
          h(P.SelectItem, { value: 'south' }, 'South quay'))))`,
  ),
  card(
    'Command',
    'Forms',
    330,
    `# Command

A list to search and choose from: the shadcn/ui command, on cmdk. In a form, use it
through \`field.Combobox\` (card Combobox), which puts it in a popover.

- Parts: \`Command\` (its \`label\` names the search, hidden), \`CommandInput\` (the search,
  its \`placeholder\`), \`CommandList\` (the options; its \`label\` names it),
  \`CommandEmpty\` (what it says when the search leaves no option), \`CommandGroup\` (its
  \`heading\`), \`CommandItem\`, \`CommandSeparator\`, \`CommandShortcut\`.
- The search is a combobox that points to the highlighted option; the list is a listbox
  of options, scrolled past 288px. Typing narrows the options to those whose text matches.
- An option is the height of a control; highlighted (arrow keys or pointer) it takes the
  \`primary\` fill. A \`disabled\` option is dimmed and skipped. Headings are captions in
  \`text-muted\`.
- Keyboard: the arrow keys move the highlight, Enter chooses it; the focus stays in the
  search, which draws its focus ring inside its box.
`,
    `h(P.Command, { label: 'Search a door', className: 'max-w-xs border border-border-strong shadow-overlay' },
      h(P.CommandInput, { placeholder: 'Search a door' }),
      h(P.CommandList, { label: 'Doors' },
        h(P.CommandEmpty, null, 'No door matches the search.'),
        h(P.CommandGroup, { heading: 'North shed' },
          h(P.CommandItem, null, 'Door N1'),
          h(P.CommandItem, null, 'Door N2'),
          h(P.CommandItem, { disabled: true }, 'Door N3 (closed)')),
        h(P.CommandSeparator),
        h(P.CommandGroup, { heading: 'South shed' },
          h(P.CommandItem, null, 'Door S7'))))`,
  ),
  card(
    'Combobox',
    'Forms',
    420,
    `# Combobox

One or several values chosen in a list too long for a \`Select\` or radio cards: a
button that opens a list to search (\`Command\`) in a \`Popover\`. A field of a form.

- One value: \`field.Combobox\`; several: \`field.MultiCombobox\`. Inside, the same parts:
  \`field.ComboboxTrigger\` around \`field.ComboboxValue placeholder="..."\`, whose children
  are the text of what is chosen, written by the screen from its data; then
  \`field.ComboboxContent label="..."\` (its \`label\` names the search), with
  \`field.ComboboxInput placeholder="..."\` and \`field.ComboboxList\`, which holds
  \`field.ComboboxEmpty\`, \`field.ComboboxItem value="..."\`, in \`field.ComboboxGroup
  heading="..."\`, apart by \`field.ComboboxSeparator\`.
- Its value: one value, the value of the option chosen, the empty string while none is;
  several, the values chosen, in the order they were chosen, empty while none is.
- The trigger looks like the trigger of a \`Select\`, named by the label of its field; a
  long text ends with an ellipsis. The list is as wide as the trigger, a dialog named by
  the label, its listbox named by the label too. A chosen option carries a check.
- Keyboard: Enter, Space or an arrow key opens it with the focus in the search; typing
  narrows the options (to those whose text matches), the arrow keys move, Enter chooses.
  One value: choosing closes the list and gives the focus back to the trigger. Several:
  choosing adds the option, or removes it once chosen, and the list stays open; Escape
  closes it.
- It is checked when the focus leaves it with the list closed, as a select; its server
  error goes as soon as its value changes. \`disabled\` on \`field.Field\` disables it.
`,
    `h(function ShiftForm() {
      var doors = [['n1', 'Door N1'], ['n2', 'Door N2'], ['s7', 'Door S7']]
      var form = P.useAppForm({
        defaultValues: { door: 'n2', crews: [] },
        validators: { onDynamic: function (props) {
          var fields = {}
          if (!props.value.door) fields.door = 'Choose a door'
          if (props.value.crews.length === 0) fields.crews = 'Choose at least one crew'
          return Object.keys(fields).length > 0 ? { fields: fields } : undefined
        } },
        onSubmit: function () { P.showSuccessToast('Shift recorded') },
      })
      return h('div', null, h(P.Toaster, { position: 'top-left' }),
        h(form.AppForm, null,
          h(form.Form, { 'aria-label': 'Shift', className: 'max-w-sm' },
            h(form.AppField, { name: 'door' }, function (f) {
              var chosen = doors.find(function (door) { return door[0] === f.state.value })
              return h(f.Field, null, h(f.Label, null, 'Door'),
                h(f.Combobox, null,
                  h(f.ComboboxTrigger, null,
                    h(f.ComboboxValue, { placeholder: 'Choose a door' }, chosen ? chosen[1] : null)),
                  h(f.ComboboxContent, { label: 'Search a door' },
                    h(f.ComboboxInput, { placeholder: 'Search a door' }),
                    h(f.ComboboxList, null,
                      h(f.ComboboxEmpty, null, 'No door matches the search.'),
                      doors.map(function (door) {
                        return h(f.ComboboxItem, { key: door[0], value: door[0] }, door[1])
                      })))),
                h(f.Error))
            }),
            h(form.AppField, { name: 'crews' }, function (f) {
              return h(f.Field, null, h(f.Label, null, 'Crews'),
                h(f.MultiCombobox, null,
                  h(f.ComboboxTrigger, null,
                    h(f.ComboboxValue, { placeholder: 'Choose the crews' }, f.state.value.join(', '))),
                  h(f.ComboboxContent, { label: 'Search a crew' },
                    h(f.ComboboxInput, { placeholder: 'Search a crew' }),
                    h(f.ComboboxList, null,
                      h(f.ComboboxEmpty, null, 'No crew matches the search.'),
                      ['Crew A', 'Crew B', 'Crew C'].map(function (crew) {
                        return h(f.ComboboxItem, { key: crew, value: crew }, crew)
                      })))),
                h(f.Error))
            }),
            h(form.SubmitButton, null, 'Record'))))
    })`,
  ),
  card(
    'Form',
    'Forms',
    260,
    `# Form

A form of a screen, built with \`useAppForm\` (TanStack Form) and assembled from small
parts, never configured through props.

- \`form.AppForm\` around \`form.Form\`; in it, one \`form.AppField name="..."\` per field,
  whose children assemble \`field.Field\`, \`field.Label\`, \`field.TextInput\`,
  \`field.NumberInput\` (the decimal keyboard, its figures in columns, aligned left) or
  \`field.TextArea\` (a text over several lines, as a comment) and
  \`field.Error\`; then
  \`form.SubmitButton\`, a \`PendingButton\` while the form is sent. The parts sit on
  the \`Field\` atom: \`form.Form\` stacks its children in a \`FieldGroup\`.
- A value counted in a unit puts its input in \`field.InputGroup\` with a \`field.Unit\`
  after it, whose children the screen gives (\`t\`, \`kg\`): the group draws the control,
  and the input names the unit as described by, first, before the description and the
  error. The label then names the value only.
- A password the user can show: see the card Password.
- A field may take a \`field.Description\` (what it asks for, which its input names as
  described by, before its error), \`orientation\` on \`field.Field\`, and
  \`field.Content\` to hold its label and description beside its input. The form is laid
  out with \`form.FieldSet\` and \`form.Legend\` (a named set of fields; disabled, it
  disables them), \`form.Description\` under a legend (the set names it as described
  by), \`form.Group\` and \`form.Separator\` (a \`FieldDivider\`).
- Choices: \`field.Checkbox\` (a boolean; in a horizontal \`field.Field\`, its label, its
  description and its error in \`field.Content\`; or in a \`field.CheckboxCard\` with a
  \`field.Content\` whose \`field.Title\` and \`field.Description\` name it),
  \`field.Select\` (the value of the option taken, empty while none is) around
  \`field.SelectTrigger\` with its \`field.SelectValue placeholder\`, then
  \`field.SelectContent\` and its \`field.SelectItem\` (in \`field.SelectGroup\` with a
  \`field.SelectLabel\`, apart by \`field.SelectSeparator\`); \`field.RadioGroup\` (the same value; named by the label of its field)
  with \`field.Radio\` choices (a \`field.RadioItem\` and its \`field.Label\`) or
  \`field.RadioCard\` choices in cards (a \`field.RadioItem\` and a \`field.Content\` whose
  \`field.Title\` and \`field.Description\` name it). A date and a time: see the card
  Date and time. Every part composes its atom: no prop
  stands for a part. Inside \`form.AppForm\`, a screen writes only \`form.*\` and
  \`field.*\`: it imports no atom for its form. Each is checked like an input: when
  it loses the focus (not while a select's list is open, nor between the radios of a
  group), and its server error goes as soon as it changes.
  A long list to search, for one value or several: see the card Combobox.
- The fields stack 16px apart, the label, the input and the error of a field 8px apart;
  the submit button stands 24px under the last field. The form takes the width the
  screen gives it; the submit button keeps the width of its label at the start of the
  form (\`self-stretch\` spreads it across).
- \`disabled\` on \`field.Field\` disables its input and dims its label (the label sits
  before the input, so only the field can tell it). An input can also be disabled by
  itself; a disabled field wins over it.
- The schema of the form (Zod) goes in \`validators.onDynamic\`. A field is checked when
  it loses the focus and when the form is submitted, then at each change once it shows
  an error.
- An error shows under its field, in words, in \`text-body\` and \`danger\`; its input
  takes the \`danger\` border and names the error as its description, and a screen reader
  reads it out when it appears. An error that no field can show, and a success, show in
  a toast.
`,
    `h(function WeighingForm() {
      var form = P.useAppForm({
        defaultValues: { truck: '', tonnage: '', berth: '' },
        validators: { onDynamic: function (props) {
          var fields = {}
          if (!props.value.truck.trim()) fields.truck = 'Enter the plate of the truck'
          if (!(Number(props.value.tonnage) > 0)) fields.tonnage = 'Enter a weight above zero'
          if (!props.value.berth) fields.berth = 'Choose a berth'
          return Object.keys(fields).length > 0 ? { fields: fields } : undefined
        } },
        onSubmit: function () { P.showSuccessToast('Weighing recorded') },
      })
      function field(name, label, Input) {
        return h(form.AppField, { name: name }, function (f) {
          return h(f.Field, null, h(f.Label, null, label), h(f[Input]), h(f.Error))
        })
      }
      return h('div', null, h(P.Toaster, { position: 'top-left' }),
        h(form.AppForm, null,
          h(form.Form, { 'aria-label': 'Weighing', className: 'max-w-sm' },
            field('truck', 'Truck', 'TextInput'),
            h(form.AppField, { name: 'tonnage' }, function (f) {
              return h(f.Field, null, h(f.Label, null, 'Gross weight'),
                h(f.InputGroup, null, h(f.NumberInput), h(f.Unit, null, 't')),
                h(f.Error))
            }),
            h(form.AppField, { name: 'berth' }, function (f) {
              return h(f.Field, null, h(f.Label, null, 'Berth'),
                h(f.Select, null,
                  h(f.SelectTrigger, null, h(f.SelectValue, { placeholder: 'Choose a berth' })),
                  h(f.SelectContent, null,
                    h(f.SelectItem, { value: 'north' }, 'North quay'),
                    h(f.SelectItem, { value: 'south' }, 'South quay'))),
                h(f.Error))
            }),
            h(form.SubmitButton, null, 'Record'))))
    })`,
  ),
  card(
    'Password',
    'Forms',
    192,
    `# Password

A password the user can show, then hide again, to check what they typed: an \`InputGroup\`
with a button at its end. A field of a form.

- \`field.PasswordGroup\` around \`field.PasswordInput autoComplete="..."\`
  (\`current-password\`, or \`new-password\` when the user chooses it), then
  \`field.PasswordToggle showLabel="..." hideLabel="..."\`, whose two labels the screen
  gives.
- It is hidden at first. The button shows it (an eye), then hides it (an eye crossed out):
  its name says what it will do, and changes with the state. It changes neither the value
  nor the error, and sends nothing.
- Keyboard: Tab goes from the input to the button, Enter or Space presses it. A click on it
  keeps the focus in the input, so that the user goes on typing.
- The field is checked when the focus leaves the input and its button, not between the two.
- A read-only password can be shown; \`disabled\` on \`field.Field\` disables the input and
  the button.
`,
    `h(function AccountForm() {
      var form = P.useAppForm({
        defaultValues: { password: 'harbour-crane-42' },
        validators: { onDynamic: function (props) {
          return props.value.password ? undefined : { fields: { password: 'Enter your password' } }
        } },
        onSubmit: function () { P.showSuccessToast('Password accepted') },
      })
      return h('div', null, h(P.Toaster, { position: 'top-left' }),
        h(form.AppForm, null,
          h(form.Form, { 'aria-label': 'Account', className: 'max-w-sm' },
            h(form.AppField, { name: 'password' }, function (f) {
              return h(f.Field, null, h(f.Label, null, 'Password'),
                h(f.PasswordGroup, null,
                  h(f.PasswordInput, { autoComplete: 'off' }),
                  h(f.PasswordToggle, { showLabel: 'Show password', hideLabel: 'Hide password' })),
                h(f.Error))
            }),
            h(form.SubmitButton, null, 'Confirm'))))
    })`,
  ),
  card(
    'Date and time',
    'Forms',
    460,
    `# Date and time

A date and a time in a form: the date chosen in a calendar that opens in a popover, the
time typed in an input of a time (shadcn/ui has no time picker). Each is a field of its
own, with its label and its error; a \`form.FieldSet\` and its \`form.Legend\` name the pair.

- \`field.DatePicker\` around \`field.DatePickerTrigger placeholder="..."\` (the button, the
  look of an input, named by the label of the field and the date it shows, \`Dec 9, 2026\`,
  or its placeholder in \`text-muted\`, a calendar icon at its end) and
  \`field.DatePickerCalendar\` (the \`Calendar\` in a \`Popover\`, a dialog named by the label;
  it takes the props of the calendar that restrict the days, such as \`disabled\`).
- Its value is the day chosen, \`YYYY-MM-DD\`, the empty string while none is.
  \`field.TimeInput\` gives the time as the browser's input of a time gives it, \`HH:mm\` on
  24 hours. Neither carries a time zone: how the two become the value the API expects is
  for the mapper of the screen.
- Keyboard: Enter or Space on the date opens the calendar, the focus on the day of the
  date or on today; the arrow keys move between the days, Page Up and Page Down change
  the month, Enter chooses and closes it, Escape closes it; the focus comes back to the
  button. The time is typed, hours then minutes.
- The date is checked when its button loses the focus with the calendar closed, as a
  select; its server error goes as soon as it changes. \`disabled\` on \`field.Field\`
  disables it and dims its label, as every field.
`,
    `h(function PlannedStart() {
      var form = P.useAppForm({
        defaultValues: { startDate: '2026-12-09', startTime: '' },
        validators: { onDynamic: function (props) {
          var fields = {}
          if (!props.value.startDate) fields.startDate = 'Choose a date'
          if (!props.value.startTime) fields.startTime = 'Enter a time'
          return Object.keys(fields).length > 0 ? { fields: fields } : undefined
        } },
        onSubmit: function () { P.showSuccessToast('Shift planned') },
      })
      return h('div', null, h(P.Toaster, { position: 'top-left' }),
        h(form.AppForm, null,
          h(form.Form, { 'aria-label': 'Planned start', className: 'max-w-sm' },
            h(form.FieldSet, null,
              h(form.Legend, null, 'Planned start'),
              h(form.Group, { className: 'grid grid-cols-2' },
                h(form.AppField, { name: 'startDate' }, function (f) {
                  return h(f.Field, null, h(f.Label, null, 'Date'),
                    h(f.DatePicker, null,
                      h(f.DatePickerTrigger, { placeholder: 'Choose a date' }),
                      h(f.DatePickerCalendar)),
                    h(f.Error))
                }),
                h(form.AppField, { name: 'startTime' }, function (f) {
                  return h(f.Field, null, h(f.Label, null, 'Time'), h(f.TimeInput), h(f.Error))
                }))),
            h(form.SubmitButton, null, 'Record'))))
    })`,
  ),
  card(
    'Calendar',
    'Forms',
    340,
    `# Calendar

The days of a month to choose from: the shadcn/ui calendar, on react-day-picker. In a
form, use it through \`field.DatePickerCalendar\` (card Date and time).

- A grid named by its month; each day a button the height of a control, named by its
  date. Buttons to the previous and the next month above it.
- Today on the muted fill; the selected day on the \`primary\` fill; the days of the
  months around in \`text-muted\`; a day that cannot be chosen (\`disabled\`) dims.
- \`captionLayout="dropdown"\` chooses the month and the year from lists.
- Keyboard: the arrow keys move between the days, Page Up and Page Down change the month,
  Home and End go to the start and the end of the week, Enter chooses. The day the
  keyboard is on draws the focus ring, set apart from a selected fill by a halo.
- Its days are named in American English, and its weeks start on Sunday.
`,
    `h(P.Calendar, { mode: 'single', defaultMonth: new Date(2026, 11, 1), selected: new Date(2026, 11, 9), className: 'rounded-card border' })`,
  ),
  card(
    'Dialog',
    'Overlays',
    320,
    `# Dialog

A task that must be finished or cancelled before going on, over the page.

- Parts: \`Dialog\`, \`DialogTrigger\`, \`DialogContent\` (with its close button),
  \`DialogHeader\`, \`DialogTitle\` (its accessible name), \`DialogDescription\`,
  \`DialogBody\`, \`DialogFooter\`, \`DialogClose\`.
- It sits on the \`surface\`, with \`rounded-card\` and \`shadow-dialog\`; the title is a
  \`text-section-title\`, the description \`text-body\` in \`text-muted\`. In \`dark\` its
  border is \`border-strong\`: the overlay barely dims a dark page.
- Its close button, named "Close", sits in the top right corner, centred on the first
  line of the title; a long title wraps before it. A dialog with one way out puts it in
  the footer instead (\`showCloseButton\` false on the content, true on the footer).
- The header is left aligned at every width. On a phone the actions stack, the main one
  on top; from \`sm\` they sit on the right, the main one last.
- It stays 1rem from each edge of the window. What may be longer than the window goes
  in \`DialogBody\`: it scrolls, and the header and the actions stay in view.
- It fades and zooms in; under reduced motion it only fades.
- Closed with Escape; the focus comes back to the trigger.
- Prefer a visible correction path (an undo toast) to a confirmation dialog.
`,
    `h(P.Dialog, { defaultOpen: true },
      h(P.DialogTrigger, { asChild: true }, h(P.Button, { variant: 'outline' }, 'Close the hold')),
      h(P.DialogContent, null,
        h(P.DialogHeader, null,
          h(P.DialogTitle, null, 'Close hold 3'),
          h(P.DialogDescription, null, 'No more weighings can be recorded on it.')),
        h(P.DialogFooter, null,
          h(P.DialogClose, { asChild: true }, h(P.Button, { variant: 'outline' }, 'Cancel')),
          h(P.Button, null, 'Close the hold'))))`,
  ),
  card(
    'Alert dialog',
    'Overlays',
    280,
    `# Alert dialog

A confirmation before an action that cannot be undone, over the page.

- Parts: \`AlertDialog\`, \`AlertDialogTrigger\`, \`AlertDialogContent\`,
  \`AlertDialogHeader\`, \`AlertDialogTitle\` (its accessible name),
  \`AlertDialogDescription\`, \`AlertDialogFooter\`, \`AlertDialogCancel\`,
  \`AlertDialogAction\` (\`variant\`: \`default\`, or \`destructive\` when it destroys).
- It looks like a dialog: the \`surface\`, \`rounded-card\`, \`shadow-dialog\`, the title a
  \`text-section-title\`, the description \`text-body\` in \`text-muted\`, a
  \`border-strong\` border in \`dark\`. No close button in its corner: Cancel, an
  outlined button, is the way out.
- Its role is \`alertdialog\`. The focus goes to Cancel, the least destructive action,
  and stays inside. Escape or an action closes it, never a click outside; the focus comes
  back to the trigger.
- The header is left aligned at every width. On a phone the actions stack, the confirm
  one on top; from \`sm\` they sit on the right, the confirm one last.
- It stays 1rem from each edge of the window and scrolls when taller. It fades and zooms
  in; under reduced motion it only fades.
- Only for what cannot be undone: prefer an undo toast when the action can be reversed.
  Which actions are confirmed, and their labels, belong to the specs.
`,
    `h(P.AlertDialog, { defaultOpen: true },
      h(P.AlertDialogTrigger, { asChild: true }, h(P.Button, { variant: 'outline' }, 'Delete the draft')),
      h(P.AlertDialogContent, null,
        h(P.AlertDialogHeader, null,
          h(P.AlertDialogTitle, null, 'Delete the draft?'),
          h(P.AlertDialogDescription, null, 'This cannot be undone.')),
        h(P.AlertDialogFooter, null,
          h(P.AlertDialogCancel, null, 'Cancel'),
          h(P.AlertDialogAction, { variant: 'destructive' }, 'Delete'))))`,
  ),
  card(
    'Tooltip',
    'Overlays',
    120,
    `# Tooltip

A short hint on a control, shown on hover and on keyboard focus.

- Parts: \`TooltipProvider\` (once, near the root), \`Tooltip\`, \`TooltipTrigger\`,
  \`TooltipContent\`.
- Inverted: the text colour as its fill, the page colour as its text, in caption type,
  with the corners of what floats. It casts the shadow of what floats in the light theme,
  none in the dark theme. An arrow points at the trigger, 4px off it.
- On hover it waits 300ms, then the next tooltip opens at once; on keyboard focus it shows
  at once. Escape hides it.
- One line or a few words. A longer hint wraps within 320px; near the edge of the window
  the tooltip keeps 8px from it.
- It fades and zooms in; under reduced motion it only fades.
- Gives the whole label of a truncated button, or names an icon button.
- Never the only place of an information the user needs: touch screens have no hover.
`,
    `h(P.TooltipProvider, null,
      h('div', { style: { paddingTop: '48px' } },
        h(P.Tooltip, { defaultOpen: true },
          h(P.TooltipTrigger, { asChild: true }, h(P.Button, { variant: 'outline' }, 'Export')),
          h(P.TooltipContent, null, 'Export the weighings as a spreadsheet'))))`,
  ),
  card(
    'Popover',
    'Overlays',
    240,
    `# Popover

A small panel a button opens next to it: a calendar, a few filters. Not a menu (use the
dropdown menu), not a hint (use the tooltip), not a task to finish (use the dialog).

- Parts: \`Popover\`, \`PopoverTrigger\`, \`PopoverContent\` (\`align\`, \`side\`), and for its
  text \`PopoverHeader\`, \`PopoverTitle\`, \`PopoverDescription\`; \`PopoverAnchor\` places it
  against another element than its trigger.
- On the \`surface\`, with the \`border-strong\` border, \`rounded-overlay\` and
  \`shadow-overlay\` of what floats, 4px off its trigger; 288px wide by default, 16px of
  padding. Near the edge of the window it keeps 8px from it.
- A dialog: it takes the focus when it opens; Escape or a click outside closes it, and the
  focus comes back to the trigger. Name it (\`aria-label\` or \`aria-labelledby\`).
- It fades and zooms in; under reduced motion it only fades.
`,
    `h(P.Popover, { defaultOpen: true },
      h(P.PopoverTrigger, { asChild: true }, h(P.Button, { variant: 'outline' }, 'Filters')),
      h(P.PopoverContent, { 'aria-label': 'Filters', align: 'start' },
        h('div', { className: 'flex flex-col gap-4' },
          h(P.PopoverHeader, null,
            h(P.PopoverTitle, null, 'Filters'),
            h(P.PopoverDescription, null, 'Narrow the list of rotations.')),
          h(P.Button, { className: 'self-start' }, 'Apply'))))`,
  ),
  card(
    'Sheet',
    'Overlays',
    320,
    `# Sheet

A dialog that slides in from an edge of the window: the navigation on a phone.

- Parts: \`Sheet\`, \`SheetTrigger\`, \`SheetContent\` (\`side\`: \`left\`, \`right\` by
  default, \`top\`, \`bottom\`; with its close button), \`SheetHeader\`, \`SheetTitle\`
  (its accessible name), \`SheetDescription\`, \`SheetFooter\`, \`SheetClose\`.
- It sits on the \`surface\` with \`shadow-dialog\`, behind the \`overlay\`, as a dialog;
  in \`dark\` its edge is \`border-strong\`. A side sheet is 3/4 of the window, at most
  384px from \`sm\`.
- Its close button, named "Close", sits in the top right corner.
- It slides in; under reduced motion it only fades. Closed with Escape; the focus comes
  back to the trigger.
`,
    `h(P.Sheet, { defaultOpen: true },
      h(P.SheetTrigger, { asChild: true }, h(P.Button, { variant: 'outline' }, 'Filters')),
      h(P.SheetContent, { side: 'left' },
        h(P.SheetHeader, null,
          h(P.SheetTitle, null, 'Filter the vessels'),
          h(P.SheetDescription, null, 'Only the vessels that match are listed.')),
        h(P.SheetFooter, null,
          h(P.SheetClose, { asChild: true }, h(P.Button, { variant: 'outline' }, 'Cancel')))))`,
  ),
  card(
    'Toaster',
    'Overlays',
    300,
    `# Toaster

Where the toasts of the app appear: rendered once, near the root. A toast tells the
result of an action, or a piece of information, without stopping the user.

- After a form or an action: \`showSuccessToast('Vessel announced')\` when it went well,
  \`showErrorToast(label)\` when it failed for a reason no field can show. Both stay the
  same time, 4 seconds, as the neutral, information and warning toasts.
- A neutral piece of information, neither the result of an action nor a failure:
  \`showInfoToast('Weighing area 2 is unavailable from 14:00.')\`.
- Something that needs attention without having failed:
  \`showWarningToast('Hold 2 is almost full.')\`.
- Something with no state and nothing to do: \`showNeutralToast('Export started')\`.
- **Undo toast**: \`showUndoToast({ message, undoLabel, onUndo })\` says what was just
  done and offers to undo it for 8 seconds: the correction path to prefer over a
  confirmation dialog.
- **Time**: it stops while the pointer is on the toasts or the focus is in them.
- **Colours**: a success, an error, a warning and an information are filled with the
  colour of their state (\`success\`, \`danger\`, \`warning\`, \`info\`), their text in its
  \`-text\` token; their action swaps the two. A neutral toast and the undo toast stay
  on the surface, their description in \`text-muted\` (as that of a loading toast),
  their action in \`primary\`,
  darker on hover. The colour never says the message alone: the icon and the text do too.
- **Shape**: a toast floats (\`rounded-overlay\`, \`shadow-overlay\`); its title and its
  action are \`text-label\`, its description \`text-body\`, in the typeface of the
  system. Every toast has a close button, a 24px circle on its corner, in its colours.
- **Motion**: under reduced motion the toasts and their list do not move, and the
  spinner of a loading toast stands still: its text says that it is working.
- **Keyboard**: Alt+T moves the focus to the toasts; Tab moves through them, then on to
  the rest of the page.
`,
    `(function () {
      setTimeout(function () {
        P.showSuccessToast('Weighing recorded')
        P.showInfoToast('Weighing area 2 is unavailable from 14:00.')
        P.showWarningToast('Hold 2 is almost full.')
        P.showUndoToast({ message: 'Weighing deleted', undoLabel: 'Undo', onUndo: function () {} })
      }, 50)
      return h('div', null, h(P.Toaster, { position: 'top-left', expand: true }),
        h(P.Button, { variant: 'destructive', onClick: function () {
          P.showUndoToast({ message: 'Weighing deleted', undoLabel: 'Undo', onUndo: function () {} })
        } }, 'Delete the weighing'))
    })()`,
  ),
  card(
    'Tabs',
    'Navigation',
    200,
    `# Tabs

Views of the same subject, one shown at a time.

- Parts: \`Tabs\`, \`TabsList\`, \`TabsTrigger\`, \`TabsContent\`. Arrow keys move between
  tabs; Tab moves to the panel.
- \`TabsList\` takes \`variant\`: \`default\`, a quiet track where the active tab is a raised
  surface edged like a control; \`line\`, no track, a 2px line in the text colour under the
  active tab. \`orientation="vertical"\` on \`Tabs\` stacks the tabs beside the panel.
- An inactive tab is muted and takes the text colour on hover; the active tab takes the
  text colour. \`disabled\` on a \`TabsTrigger\` dims it and the arrow keys skip it. An icon
  sits before the label, 16px.
- A list longer than its container scrolls inside itself, never the page.
- Name the list with \`aria-label\` on \`TabsList\` when the page holds more than one, or
  when no heading names the subject of its views.
- When the view must survive a reload or be shared, keep it in the URL.
`,
    `h('div', { className: 'flex flex-col gap-4' },
      h(P.Tabs, { defaultValue: 'holds' },
        h(P.TabsList, null,
          h(P.TabsTrigger, { value: 'holds' }, 'Holds'),
          h(P.TabsTrigger, { value: 'weighings' }, 'Weighings'),
          h(P.TabsTrigger, { value: 'stops', disabled: true }, 'Stops')),
        h(P.TabsContent, { value: 'holds' }, 'Three holds.'),
        h(P.TabsContent, { value: 'weighings' }, 'Twelve weighings.'),
        h(P.TabsContent, { value: 'stops' }, 'No stop.')),
      h(P.Tabs, { defaultValue: 'weighings' },
        h(P.TabsList, { variant: 'line' },
          h(P.TabsTrigger, { value: 'holds' }, 'Holds'),
          h(P.TabsTrigger, { value: 'weighings' }, 'Weighings')),
        h(P.TabsContent, { value: 'holds' }, 'Three holds.'),
        h(P.TabsContent, { value: 'weighings' }, 'Twelve weighings.')))`,
  ),
  card(
    'Sidebar',
    'Navigation',
    360,
    `# Sidebar

The shadcn/ui sidebar, on the tokens: the navigation of the app (\`AppLayout\` is built on
it). Use \`AppLayout\` for a screen; the sidebar is its material.

- Parts: \`SidebarProvider\`, \`Sidebar\` (\`collapsible\`: \`offcanvas\`, \`icon\`,
  \`none\`; \`mobileTitle\` names its sheet), \`SidebarTrigger\` (\`label\`, "Toggle
  sidebar" by default), \`SidebarInset\` (the \`main\`), \`SidebarHeader\`,
  \`SidebarContent\`, \`SidebarGroup\`, \`SidebarGroupLabel\`, \`SidebarMenu\`,
  \`SidebarMenuItem\`, \`SidebarMenuButton\` (\`isActive\`, \`tooltip\`, \`asChild\`),
  \`SidebarMenuBadge\`, \`SidebarMenuSub\`, \`SidebarMenuSkeleton\`, \`SidebarSeparator\`,
  \`SidebarFooter\`, and \`useSidebar\`.
- On \`surface-muted\`; a hovered or current link is filled with \`secondary\`. A link is
  the height of a control, its label \`text-label\`; the group label \`text-caption\` in
  \`text-muted\`.
- From 768px a column of 256px, collapsed to a column of icons; below 768px a sheet of
  288px from the left. The trigger says \`aria-expanded\` and gets the focus back when
  the sheet closes. Ctrl+B (Cmd+B) toggles it; its state is written to the
  \`sidebar_state\` cookie for a week. Under reduced motion it collapses and opens at once.
`,
    `h('div', { className: 'h-80 transform-gpu overflow-hidden' },
      h(P.SidebarProvider, { className: 'h-full min-h-0' },
        h(P.Sidebar, { collapsible: 'icon' },
          h(P.SidebarContent, null,
            h(P.SidebarGroup, null,
              h(P.SidebarGroupLabel, null, 'Sections'),
              h(P.SidebarMenu, null, ['Vessels', 'Discharges', 'Weighings'].map(function (s, i) {
                return h(P.SidebarMenuItem, { key: s },
                  h(P.SidebarMenuButton, { isActive: i === 0, tooltip: s }, h('span', null, s)))
              }))))),
        h(P.SidebarInset, { className: 'p-3' }, h(P.SidebarTrigger))))`,
  ),
  card(
    'Breadcrumb',
    'Navigation',
    80,
    `# Breadcrumb

The path to the page shown: links to the pages above in \`text-muted\`, which turn to
\`text\` on hover, a chevron between them, then the page itself in \`text\`, not a link,
with \`aria-current="page"\`. A navigation named "Breadcrumb"; its list wraps on a
narrow screen.

- Parts: \`Breadcrumb\`, \`BreadcrumbList\`, \`BreadcrumbItem\`, \`BreadcrumbLink\`
  (\`asChild\` for the link of the router), \`BreadcrumbSeparator\`, \`BreadcrumbPage\`
  (\`asChild\` to make the heading of the page the last step), \`BreadcrumbEllipsis\`.
- In the app, the breadcrumb is the title of the page, beside the trigger of the
  navigation (\`AppLayoutBreadcrumb\`).
`,
    `h(P.Breadcrumb, null,
      h(P.BreadcrumbList, null,
        h(P.BreadcrumbItem, null, h(P.BreadcrumbLink, { href: '#' }, 'Discharges')),
        h(P.BreadcrumbSeparator),
        h(P.BreadcrumbItem, null, h(P.BreadcrumbPage, null, 'Northern Gull'))))`,
  ),
  card(
    'DropdownMenu',
    'Navigation',
    80,
    `# DropdownMenu

A menu of actions that a button opens, floating as the content of a select does
(\`rounded-overlay\`, \`shadow-overlay\`, a \`border-strong\` edge). Its items take the
height of a control and fill with \`primary\` when the pointer or the keyboard is on
one.

- Parts: \`DropdownMenu\`, \`DropdownMenuTrigger\` (\`asChild\` on a \`Button\`),
  \`DropdownMenuContent\`, \`DropdownMenuGroup\`, \`DropdownMenuLabel\` (a title in
  \`text-caption\`, skipped by the keyboard), \`DropdownMenuItem\` (\`onSelect\`,
  \`disabled\`), \`DropdownMenuSeparator\`.
- Arrow keys move between the items, Enter runs one, Escape closes the menu and gives the
  focus back to the trigger.
- It fades and zooms in; under reduced motion it only fades.
- In the app, the user signed in opens one at the foot of the navigation
  (\`AppLayoutNavUser\` with menu items).
`,
    `h(P.DropdownMenu, null,
      h(P.DropdownMenuTrigger, { asChild: true }, h(P.Button, { variant: 'outline' }, 'Account')),
      h(P.DropdownMenuContent, { align: 'start' },
        h(P.DropdownMenuLabel, null, 'Camille Martin'),
        h(P.DropdownMenuSeparator),
        h(P.DropdownMenuItem, null, 'Log out')))`,
  ),
  card(
    'Separator',
    'Navigation',
    80,
    `# Separator

A hairline in \`border\` between two groups, horizontal or vertical (\`orientation\`).

- Decorative by default: a screen reader skips it. \`decorative={false}\` makes it a
  \`separator\` that is announced, when it divides content a reader must know about.
- Between fields, use \`FieldDivider\`.
`,
    `h('div', { className: 'flex flex-col gap-3 text-body' },
      h('p', null, 'Hold 3'),
      h(P.Separator),
      h('div', { className: 'flex h-5 items-center gap-3' },
        h('span', null, 'Vessels'),
        h(P.Separator, { orientation: 'vertical' }),
        h('span', null, 'Discharges')))`,
  ),
  card(
    'Table',
    'Data',
    320,
    `# Table

A table of data, named by its caption, which sits above it, at its start. Its rows take
the padding of a cell.

- Parts: \`Table\`, \`TableCaption\`, \`TableHeader\`, \`TableBody\`, \`TableFooter\`,
  \`TableRow\`, \`TableHead\`, \`TableCell\`. A header of a row is a \`TableHead\` with
  \`scope="row"\`. To sort: \`TableSortHead\` and \`TableSortButton\`. To open the detail
  of a row: \`TableExpandButton\`, \`TableDetailRow\` and \`TableDetailCell\`.
- Type: cells in \`body\`, with figures of one width; headers of a column or a row and
  the total in \`label\`; the caption in \`body\`, \`text-muted\`. A column of
  quantities is aligned right, its header too.
- Heights: the header row is as tall as a control (36px); a row of the body takes the
  padding of a cell, with a row header or without.
- States: a row of the body takes the \`surface-muted\` fill on hover, and while a
  control in it is open (\`aria-expanded\`); a selected row (\`data-state="selected"\`)
  takes the \`border\` fill, hovered or not, and says so by a checked box too; its text
  and secondary text keep 4.5:1 in each theme. The header and the total never tint.
- Sorting: the screen owns the order and sorts the rows. \`TableSortHead\` takes
  \`sort\` (\`ascending\`, \`descending\` or \`none\`) and sets \`aria-sort\` on one
  column at a time; its \`TableSortButton\`, the whole label and icon, sorts with a click,
  Enter or Space. A 14px arrow, 6px after the label (before it in a column aligned right):
  up, down, or up and down in \`text-muted\` when unsorted. Only the icon answers the
  hover, in a muted box; the focus ring is that of a control.
- Detail of a row: a 24px ghost \`TableExpandButton\` in the row, named by the screen
  (\`aria-expanded\`, \`aria-controls\`), its chevron pointing right, down when open.
  Below the row, its \`TableDetailRow\` (\`open\`) holds one \`TableDetailCell\` that
  spans every column: the fill of the open row, joined to it with no line between them,
  a line below, wrapping text, no hover tint. It opens and closes like an accordion in
  200ms as the chevron turns, at once under reduced motion; closed, it stays in the
  table, inert and hidden from assistive technologies.
- A table wider than its room scrolls inside itself, never the page. The edge where
  columns are hidden fades, on any ground; the table then becomes a region named by its
  caption, which Tab reaches to scroll it with the arrows. A table that fits is no stop
  of the keyboard.
`,
    `h(P.Table, null,
      h(P.TableCaption, null, 'Holds of the vessel'),
      h(P.TableHeader, null, h(P.TableRow, null,
        h(P.TableSortHead, { sort: 'none' }, h(P.TableSortButton, null, 'Hold')),
        h(P.TableSortHead, { sort: 'none' }, h(P.TableSortButton, null, 'Product')),
        h(P.TableSortHead, { sort: 'descending', className: 'text-right' }, h(P.TableSortButton, null, 'Tonnage')),
        h(P.TableHead, null, h('span', { className: 'sr-only' }, 'Weighings')))),
      h(P.TableBody, null,
        [['Hold 1', 'Wheat', '4,210 t', false], ['Hold 3', 'Wheat', '4,005 t', true], ['Hold 2', 'Barley', '3,980 t', false]].map(function (row) {
          var id = 'preview-detail-' + row[0].replace(' ', '-')
          return [
            h(P.TableRow, { key: row[0] },
              h(P.TableHead, { scope: 'row' }, row[0]), h(P.TableCell, null, row[1]), h(P.TableCell, { className: 'text-right' }, row[2]),
              h(P.TableCell, { className: 'w-0' }, h(P.TableExpandButton, { 'aria-expanded': row[3], 'aria-controls': id, 'aria-label': 'Weighings of ' + row[0] }))),
            h(P.TableDetailRow, { key: id, id: id, open: row[3] },
              h(P.TableDetailCell, { colSpan: 4 }, '13 trucks weighed for ' + row[0] + '.'))
          ]
        })),
      h(P.TableFooter, null, h(P.TableRow, null,
        h(P.TableHead, { scope: 'row' }, 'Total'), h(P.TableCell, null), h(P.TableCell, { className: 'text-right' }, '12,195 t'), h(P.TableCell, null))))`,
  ),
  card(
    'DataTable',
    'Data',
    300,
    `# DataTable

A table of data whose rows the user sorts, opens on a detail and selects: the \`Table\`
atoms bound to TanStack Table by \`useDataTable\`, assembled from small parts, never
configured through props. It carries no data and no label: the screen gives the columns,
the rows, the content of a detail and every name.

- \`createDataTableColumnHelper()\` builds the columns. Each column renders its header
  and its cells with the \`Table\` atoms: \`TableHead\`, \`TableCell\`, or a \`TableHead\`
  with \`scope="row"\` that heads the row.
- A column the user sorts: \`header.SortHead\` around \`header.SortButton\`, named by its
  label. One column sorts at a time: up, then down, then a third click unsorts it;
  \`aria-sort\` on that column only. The sort is local, or kept in the URL by the screen (\`state.sorting\` and
  \`onSortingChange\`). A list the API sorts takes \`manualSorting\`: the rows keep the
  order the API gave.
- Selecting: \`header.SelectAllCheckbox\` in a \`TableHead\`, partly checked (a dash)
  while only some rows are selected; \`cell.SelectRowCheckbox\` in a \`TableCell\`. Both
  take an \`aria-label\` from the screen. One box at a time: no range on Shift-click.
  A selected row says so
  (\`data-state="selected"\`) with the \`border\` fill.
- A detail: \`cell.ExpandButton\` (an \`aria-label\` from the screen) opens the
  \`table.DetailRow\` the screen renders below the row.
- \`table.AppTable\` around a \`Table\`; in it \`table.Header\` and \`table.Body\`, whose
  rows are \`table.Row\` and \`table.DetailRow\`.
`,
    `h(function SamplesTable() {
      var c = P.createDataTableColumnHelper()
      var columns = React.useMemo(function () { return c.columns([
        c.display({ id: 'select',
          header: function (p) { return h(P.TableHead, { className: 'w-0' }, h(p.header.SelectAllCheckbox, { 'aria-label': 'Select every row' })) },
          cell: function (p) { return h(P.TableCell, { className: 'w-0' }, h(p.cell.SelectRowCheckbox, { 'aria-label': 'Select ' + p.row.original.name })) } }),
        c.accessor('name', {
          header: function (p) { return h(p.header.SortHead, null, h(p.header.SortButton, null, 'Name')) },
          cell: function (p) { return h(P.TableHead, { scope: 'row' }, p.getValue()) } }),
        c.accessor('quantity', {
          header: function (p) { return h(p.header.SortHead, { className: 'text-right' }, h(p.header.SortButton, null, 'Quantity')) },
          cell: function (p) { return h(P.TableCell, { className: 'text-right' }, p.getValue().toLocaleString('en-GB')) } }),
        c.display({ id: 'detail',
          header: function () { return h(P.TableHead, null, h('span', { className: 'sr-only' }, 'Detail')) },
          cell: function (p) { return h(P.TableCell, { className: 'w-0' }, h(p.cell.ExpandButton, { 'aria-label': 'Detail of ' + p.row.original.name })) } }),
      ]) }, [])
      var data = React.useMemo(function () { return [
        { id: 's1', name: 'Sample 1', quantity: 4210 },
        { id: 's2', name: 'Sample 2', quantity: 3980 },
        { id: 's3', name: 'Sample 3', quantity: 4005 },
      ] }, [])
      var table = P.useDataTable({
        data: data, columns: columns, getRowId: function (r) { return r.id },
        initialState: { sorting: [{ id: 'quantity', desc: true }], rowSelection: { s2: true }, expanded: { s2: true } },
      })
      return h(table.AppTable, null,
        h(P.Table, null,
          h(P.TableCaption, null, 'Placeholder caption'),
          h(table.Header),
          h(table.Body, null, table.getRowModel().rows.map(function (row) {
            return h(React.Fragment, { key: row.id },
              h(table.Row, { row: row }),
              h(table.DetailRow, { row: row }, 'Placeholder detail of ' + row.original.name + '.'))
          }))))
    })`,
  ),
  card(
    'Skeleton',
    'Feedback',
    96,
    `# Skeleton

A grey shape standing for content that loads. Used by \`LoadingState\`; on its own, hide
it from assistive technologies and give the section a status.

- It pulses, and stays still when the user asks for reduced motion.
- Give it the size of what it stands for: \`h-control\` for a line, a width in fractions.
`,
    `h('div', { className: 'flex max-w-sm flex-col gap-2' },
      h(P.Skeleton, { className: 'h-control w-full' }),
      h(P.Skeleton, { className: 'h-control w-2/3' }))`,
  ),
  card(
    'LoadingState',
    'Feedback',
    160,
    `# LoadingState

What a page or a section shows while its data loads: a live region that reads its label,
and a placeholder of the content.

- Parts: \`LoadingState\` (an \`<output>\`, role \`status\`), \`LoadingStateLabel\` ("Loading…",
  in \`text-body\`, muted), \`LoadingStatePlaceholder\` (hidden from assistive technologies).
- Shape the placeholder like the content it stands for: give it \`Skeleton\` children (a
  title line, the rows of a table), so that the page moves less when the content comes.
  With no child it shows three lines.
`,
    `h(P.LoadingState, null,
      h(P.LoadingStateLabel, null, 'Loading…'),
      h(P.LoadingStatePlaceholder, null))`,
  ),
  card(
    'EmptyState',
    'Feedback',
    176,
    `# EmptyState

What a list or a page shows when there is nothing yet: what is missing, and the action
that fills it.

- Parts: \`EmptyState\`, \`EmptyStateTitle\`, \`EmptyStateDescription\`,
  \`EmptyStateActions\`.
- A region named by its title: no \`aria-labelledby\` to write. A title with its own
  \`id\`, or an \`asChild\` heading with one, names it by that id; an
  \`aria-labelledby\` given to \`EmptyState\` wins.
- The title is an \`h2\`. Inside a section that has its own \`h2\`, give it the heading
  of the right level with \`asChild\`: \`EmptyStateTitle asChild\` around an \`h3\`.
- \`variant\`: \`default\`, a dashed box, for an empty state on the page;
  \`plain\`, no border and no box, inside a surface that is already the box (a card, a
  table).
- Centred: the title, the description and the actions.
- A filtered list that finds nothing offers to change the filters, not to create.
`,
    `h(P.EmptyState, null,
      h(P.EmptyStateTitle, null, 'No vessel yet'),
      h(P.EmptyStateDescription, null, 'Vessels appear here once announced.'),
      h(P.EmptyStateActions, null, h(P.Button, null, 'Announce a vessel')))`,
  ),
  card(
    'ErrorState',
    'Feedback',
    176,
    `# ErrorState

What a page or a section shows when its data could not be read: an alert, read out when
it appears, with what went wrong and a way to try again.

- Parts: \`ErrorState\` (role \`alert\`), \`ErrorStateTitle\` (optional),
  \`ErrorStateMessage\` (in the words of the user, never a technical code),
  \`ErrorStateActions\` (usually "Try again").
- With a title, the alert is named by it: no \`aria-labelledby\` to write. A title with
  its own \`id\`, or an \`asChild\` heading with one, names it by that id; an
  \`aria-labelledby\` given to \`ErrorState\` wins. Without a title, the alert has no
  name: its message is read out as it appears.
- The title is an \`h2\`. Inside a section that has its own \`h2\`, give it the heading
  of the right level with \`asChild\`: \`ErrorStateTitle asChild\` around an \`h3\`.
- \`variant\`: \`default\`, a box bordered in danger, for an error state on the page;
  \`plain\`, no border and no box, inside a surface that is already the box (a card, a
  table).
- Centred, as an empty state: the title, the message and the actions.
`,
    `h(P.ErrorState, null,
      h(P.ErrorStateTitle, null, 'The vessels cannot be read'),
      h(P.ErrorStateMessage, null, 'The service cannot be reached. Try again in a moment.'),
      h(P.ErrorStateActions, null, h(P.Button, { variant: 'outline' }, 'Try again')))`,
  ),
  card(
    'AccessLayout',
    'Templates',
    320,
    `# AccessLayout

The frame of the screens a user sees before the app layout, when they log in or get their
access back (login, invitation, password reset and renewal). A frame only: the content of
each screen, its labels and its messages are the screen's.

- Parts: \`AccessLayout\` (the \`main\` of the page, on \`surface\`, with its decorative
  picture: a background, no image, no name), \`AccessLayoutColumn\` (the content, no card),
  \`AccessLayoutHeader\` (its centred heading), with \`AccessLayoutProduct\` (the Portflow
  mark, in a square of 56px, navy or white by theme: one image named "Portflow", no content, no
  heading), \`AccessLayoutTitle\` (the \`h1\`) and \`AccessLayoutDescription\`, both
  optional. The content of the screen follows the header in the column.
- From 768px, two sides: the picture on the left (47% of the width), the column in the
  middle of the rest. Below, no picture: the column alone, centred in the window.
- The picture is the same dark port map in both themes; the mark and the content follow the
  theme. Nothing is written on the picture.
- The column is as wide as the room, up to 20rem. A content taller than the window scrolls
  with the page; the picture stays at the height of the window.
- Always one \`main\` and, with a title, one \`h1\`: the mark is not a heading.
`,
    `h(P.AccessLayout, { className: 'min-h-0' },
      h(P.AccessLayoutColumn, null,
        h(P.AccessLayoutHeader, null,
          h(P.AccessLayoutProduct),
          h(P.AccessLayoutTitle, null, 'Title of the screen'),
          h(P.AccessLayoutDescription, null, 'A short description of the screen.')),
        h(P.Button, null, 'Action')))`,
  ),
  card(
    'AppLayout',
    'Templates',
    360,
    `# AppLayout

The layout of the app once the user is signed in: a navigation and the content, built on
the \`Sidebar\`.

- Parts: \`AppLayout\` (the sidebar provider), \`AppLayoutNav\` (a \`nav\` in the sidebar;
  name it with \`aria-label\`, which also names the sheet on a phone),
  \`AppLayoutNavHeader\` (\`AppLayoutNavLogo\` alone; \`AppLayoutNavTitle\` only for a
  navigation with no logo),
  \`AppLayoutNavContent\` and its \`AppLayoutNavGroup\`s (a section: its \`label\` names
  its list), or \`AppLayoutNavList\` for a navigation with no sections,
  \`AppLayoutNavItem\`, \`AppLayoutNavLink\`, \`AppLayoutNavFooter\` with
  \`AppLayoutNavUser\` (\`name\`, \`detail\`, and its menu items \`AppLayoutNavUserItem\`
  when it has a menu),
  \`AppLayoutContent\` (the \`main\`), and at its top \`AppLayoutHeader\`:
  \`AppLayoutTrigger\`, then \`AppLayoutBreadcrumb\` with \`AppLayoutBreadcrumbLink\`s and
  \`AppLayoutBreadcrumbPage\`.
- The user signed in sits at the foot of the navigation: a button with their initials in
  a \`secondary\` circle, their name and a second line (their role), that opens their
  menu (Log out) beside the column, or above it on a phone. With no menu item, the same
  circle, name and second line are text at the same place: no chevron, no hover, no focus.
  Collapsed, only the circle shows; the name and the second line are still read.
- The title of the page is its breadcrumb, beside the trigger: the pages above as links,
  then the page itself, the \`h1\` of the page, in \`text-label\`.
- The logo (\`AppLayoutNavLogo\`) is one image named "Portflow", not a heading, alone in the
  header with no title beside it. Open, and in the sheet of a phone, it is the full logo
  (mark, name, tagline); collapsed, the square mark at the height of a control.
- From 768px (\`md\`) the navigation is a column on the left, on \`surface-muted\`, that
  stays in view when the page scrolls. The trigger, or Ctrl+B (Cmd+B), collapses it to
  its icons, where the logo becomes its mark, the section titles hide, a line sets the sections
  apart, and each link shows its name in a tooltip.
- Below 768px it is a sheet from the left, which \`AppLayoutTrigger\` opens, at the top
  of the content; Escape, the overlay or a link closes it, and the focus comes back to
  the trigger. The page never scrolls sideways.
- A link (\`AppLayoutNavLink\`) is an icon, then its name in a \`span\`, at the height of
  a control; \`tooltip\` is its name collapsed. The current one (\`current\`) is filled
  with \`secondary\`, marked by a bar of \`primary\` on its left edge, and says
  \`aria-current="page"\`. \`asChild\` renders the link of
  the router.
- Its former name, \`OfficeLayout\` (and \`OfficeLayoutNav\`...), is deprecated.
`,
    `h('div', { className: 'h-80 transform-gpu overflow-hidden' },
      h(P.AppLayout, { className: 'h-full min-h-0' },
        h(P.AppLayoutNav, { 'aria-label': 'Sections' },
          h(P.AppLayoutNavHeader, null,
            h(P.AppLayoutNavLogo, null)),
          h(P.AppLayoutNavContent, null,
            h(P.AppLayoutNavGroup, { label: 'Operations' }, ['Vessels', 'Discharges', 'Trucks'].map(function (s, i) {
              return h(P.AppLayoutNavItem, { key: s },
                h(P.AppLayoutNavLink, { href: '#', current: i === 0, tooltip: s }, h('span', null, s)))
            })),
            h(P.AppLayoutNavGroup, { label: 'Administration' },
              h(P.AppLayoutNavItem, null,
                h(P.AppLayoutNavLink, { href: '#', tooltip: 'Settings' }, h('span', null, 'Settings'))))),
          h(P.AppLayoutNavFooter, null,
            h(P.AppLayoutNavUser, { name: 'Camille Martin', detail: 'Operations lead' },
              h(P.AppLayoutNavUserItem, null, 'Log out')))),
        h(P.AppLayoutContent, null,
          h(P.AppLayoutHeader, null,
            h(P.AppLayoutTrigger),
            h(P.AppLayoutBreadcrumb, null,
              h(P.AppLayoutBreadcrumbPage, null, 'Vessels'))),
          h(P.EmptyState, null,
            h(P.EmptyStateTitle, null, 'No vessel yet'),
            h(P.EmptyStateActions, null, h(P.Button, null, 'Announce a vessel'))))))`,
  ),
]

/**
 * The cover: the palette as blocks and a stack of containers cut from the radius tokens,
 * with the name. Every fill is a token, so it follows the theme.
 */
export const COVER = `<!-- @dsCard height=288 -->
<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Portflow — cover</title>
<style>
  html, body { margin: 0; background: var(--background); }
  .cover { position: relative; width: 960px; height: 288px; overflow: hidden; font-family: var(--font-sans); }
  .cover svg { position: absolute; inset: 0; }
  .primary { fill: var(--primary); }
  .ink { fill: var(--text); }
  .muted { fill: var(--surface-muted); }
  .warning { fill: var(--warning); }
  .success { fill: var(--success); }
  .danger { fill: var(--danger); }
  .tile { rx: var(--radius-sm); }
  .block { rx: var(--radius-lg); }
  .name { position: absolute; left: 48px; bottom: 48px; max-width: 440px; }
  .name h1 { margin: 0; font-size: 88px; line-height: .95; font-weight: 700; color: var(--text); letter-spacing: -0.02em; }
  .name p { margin: 12px 0 0; font-size: 14px; color: var(--text-muted); }
</style>
</head>
<body>
<div class="cover">
  <svg viewBox="0 0 960 288" width="960" height="288" aria-hidden="true">
    <!--
      blocks: primary 192×288 (bleeds top and bottom), ink 112×136, surface-muted 112×136 tint
      arrangement: one tall slab on the right edge with two satellites, containers stacked on the quay to its left
      pattern: geometric modular tiles (dense UI, a port): containers 48×24 cut by radius-sm, a gap of spacing 2 (8px)
      steps and radii: tiles 48×24, gap 8, blocks radius-lg, tiles radius-sm
    -->
    <rect class="block primary" x="768" y="-16" width="192" height="320"/>
    <rect class="block ink" x="640" y="0" width="112" height="136"/>
    <rect class="block muted" x="640" y="152" width="112" height="136"/>
    <g>
      <rect class="tile primary" x="504" y="240" width="48" height="24"/>
      <rect class="tile ink" x="560" y="240" width="48" height="24"/>
      <rect class="tile warning" x="504" y="208" width="48" height="24"/>
      <rect class="tile primary" x="560" y="208" width="48" height="24"/>
      <rect class="tile ink" x="504" y="176" width="48" height="24"/>
      <rect class="tile success" x="560" y="176" width="48" height="24"/>
      <rect class="tile primary" x="560" y="144" width="48" height="24"/>
      <rect class="tile muted" x="672" y="184" width="48" height="24"/>
      <rect class="tile primary" x="672" y="216" width="48" height="24"/>
      <rect class="tile ink" x="672" y="248" width="48" height="24"/>
      <rect class="tile muted" x="800" y="24" width="48" height="24"/>
      <rect class="tile muted" x="856" y="24" width="48" height="24"/>
      <rect class="tile muted" x="800" y="56" width="48" height="24"/>
    </g>
  </svg>
  <div class="name">
    <h1>Portflow</h1>
    <p>Office screens and field screens, one set of tokens.</p>
  </div>
</div>
</body>
</html>
`
