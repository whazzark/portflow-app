# 0022. One density and two themes

Status: accepted (2026-11-30)

Supersedes the themes and densities of ADR 0012, and the stories shown in each density
of ADR 0019. The rest of those ADRs stands.

## Context

ADR 0012 gave the design system three themes (light, dark, and high contrast for
sunlight) and two densities (office, and field for touch targets of at least 44px),
for a product used on office desktops and on field tablets and phones. Issue #14 built
them: a `contrast` theme, a `field` density chosen by `data-density` or by a coarse
pointer, and a `FieldLayout` template that set the field density on the document.

The maintainer has since settled who uses Portflow (issue #88): every user works at a
computer, indoors, with a mouse and a screen. A touch density and a theme for sunlight
serve nobody, and each one doubles what a style issue must look at, every story and
every review.

## Decision

- **One density.** The controls, the table cells and the type of the body, the
  controls and the labels have one set of sizes: those of the former `office`
  density (controls 36px high). There is no `data-density` attribute and no rule on
  the pointer: a touch screen gets the same sizes. The size tokens stay
  (`--control-height`, `--control-padding-x`, `--cell-padding-y`, `--type-<role>-size`),
  so that a component still names a role and never a value.
- **Two themes.** `light` (the default) and `dark`, chosen by `data-theme`. No
  `contrast` theme.
- **The high contrast of the operating system.** A user who needs more contrast uses
  the one of the operating system. The components honour forced colours: a focus
  indicator stays visible there (`outline-hidden`). The tokens do not react to
  `prefers-contrast`: the contrast the user chose in the system is the one shown.
- **No field template.** `FieldLayout` is removed. A screen uses `OfficeLayout`, or
  `PageLayout` for technical pages and the states of a route.

## Consequences

- `packages/design-system/` loses the `contrast` theme, the `field` density, the
  `FieldLayout` template, the density toolbar of Storybook, and their stories and
  tests. The contrast test measures two themes. The design system in Claude Design is
  built with two themes and one density.
- A style issue looks at two themes and at its widths: the style issue form drops the
  `contrast` theme and the densities.
- `text-task-title`, the title of a field screen, is removed: without the field
  layout, a screen is a page, and its title is `text-page-title`.
- The responsive rules of ADR 0004 and of the front-end rules (every width, from a
  phone) are not changed by this ADR: whether they still hold for users at a computer
  is for the human to decide.
