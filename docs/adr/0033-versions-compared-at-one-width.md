# 0033. The versions of a mock-up compared at one width

Status: accepted (2026-12-02)

Supersedes in part ADR 0032: the two bands, desktop and phone, of the page where the
versions are compared. The rest of ADR 0032 stands.

## Context

ADR 0032 has each version drawn at a desktop and at a phone width before the human
chooses. On the login of #202, the first mock-up drawn that way, the maintainer stopped
the phone screens: they doubled the drawing of versions that were then thrown away, and
the choice was made on the desktop screens. The phone screens were drawn once the version
was chosen, beside the desktop ones.

Some screens are used mostly on a phone, on the quay or in a warehouse. Comparing their
versions on a desktop would judge them where they are not used.

## Decision

- **The versions are compared at one width**: desktop (1280px), or phone (390px) when the
  brief says that the screen is used mostly on a phone. The page has one column per
  version and one row per screen and state, with no second band.
- **The brief says which width, and why**, from the context of use the spec gives. When the
  spec does not settle it, desktop.
- **The other width comes with the final version**, which is drawn at both, side by side.

## Alternatives

- **Both widths for every version**, as ADR 0032 decided: a problem of the narrow form is
  seen before the choice, for twice the drawing.
- **Desktop always**: one rule, but the wrong width for the screens used on the quay.

## Consequences

- An exploration takes half the drawing, and the human reads half the screens.
- A problem proper to the other width is seen only after the choice. It is corrected on the
  final version, before the design pull request; when it cannot be, the human may choose
  another version.
