# 0023. Data tables with TanStack Table

Status: accepted (2026-12-01)

Completes ADR 0012 and 0019 (the design system) and ADR 0021, which binds TanStack
Form to the atoms in a molecule: tables follow the same pattern. The rest of those ADRs
stands.

## Context

The screens of Portflow show lists of data: holds, rotations, weighings. A list has to
be sorted, its rows opened on a detail, and some of them selected. The atoms of the
table (`atoms/table.tsx`, `atoms/table-sort.tsx`, `atoms/table-expand.tsx`) draw a
sortable header, an expand button and a detail row, with their roles and states
(`aria-sort`, `aria-expanded`), but they hold no state. Without a decision, each screen
would sort its rows, track which rows are open and which are selected, and wire the
atoms to that state by hand, each in its own way.

## Decision

- **TanStack Table** (`@tanstack/react-table`) holds the state of a table of data:
  sorting, expanded rows, selection. It is headless: it draws nothing, so the atoms
  stay the only look of a table.
- **A molecule of the design system binds it once**, in
  `packages/design-system/src/molecules/data-table/`, one file per part, like the form
  molecules of ADR 0021. It binds the state of the table to the atoms: a sortable
  column renders `TableSortHead`, an expandable row `TableExpandButton` and
  `TableDetailRow`, a selectable row a `Checkbox` and `data-state="selected"`. It
  carries no data, no label and no domain vocabulary.
- **The atoms stay presentational.** They take their state as props and never import
  TanStack Table. A table with no sorting, no expansion and no selection may still use
  the atoms alone.
- **Composition, not configuration.** A screen gives the columns, the data and the
  content of a detail row, and assembles the parts it needs; it never wires an atom to
  the state of the table by hand. Labels come from the approved mock-up, through the
  screen.
- **Where the state lives.** Sorting is navigable state, so a screen keeps it in the
  URL (`.claude/rules/frontend.md`) and passes it to the table as controlled state.
  Expanded and selected rows are local to the table unless the spec says otherwise.
- **Where the rows are sorted.** On the client, on the rows a read returned, by default.
  A read that the API pages is sorted by the API: the table is then in manual mode, and
  its sort keys are part of the contract (ADR 0003).
- **The design system imports nothing of the API**: the rows are typed by the screen,
  which reads them with TanStack Query (ADR 0017, ADR 0020).
- **Version:** `@tanstack/react-table` 9.3.1, pinned, released weeks before this
  decision and maintained.

## Consequences

- The design system depends on `@tanstack/react-table`. The data table molecule is
  shown in Storybook and in Claude Design like the others, with invented data.
- Building the molecule is a style issue of its own, after this decision; the atoms it
  uses come from the review of the table (issue 53).
- A screen with a list builds it from the data table molecule. `HealthTable` of
  `apps/web`, a fixed table of two rows with no sorting, keeps the atoms alone.
- A paged list needs its sort keys in the contract before its screen sorts it; the
  spec of that screen says which columns sort.
