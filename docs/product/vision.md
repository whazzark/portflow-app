# Vision

Terms are those of `CONTEXT.md`. This page states the vision of the product. It was
first written for the discovery of authentication (issue #157) and widened to the
whole product afterwards; the activities other than access are mapped when they are
discovered.

## Who uses Portflow, and where

Portflow is used by the people of the operating organization of one site, to manage
the bulk discharges of that site. Nobody else reaches it: a user exists because an
organization admin invited them. They work from two places:

- **The office, on a fixed workstation.** An organization admin invites people and
  manages their access; an operations admin configures the site; an operations lead
  prepares discharges and reads reports.
- **The weighing post, on a fixed workstation.** People enter rotations and weighings
  there while trucks are being discharged.

## The problem

A bulk discharge moves a great tonnage through a site, one truck rotation and one
weighing at a time. Without a tool, the people who run it face four problems:

- **The tonnage cannot be trusted.** Weighings, rotations and documents disagree, and
  a truck weighed twice, or never, goes unnoticed.
- **A discharge cannot be followed as it happens.** Nobody knows where it stands, nor
  how long a weighing area has stood idle.
- **Reports are made by hand.** The figures are keyed again at the end of a shift or
  of a discharge, from scattered sources.
- **A figure cannot be justified.** Nobody can show a customer or an auditor who
  entered it, when, and what was corrected since.

## What success looks like

- **A discharge goes from the ship to its report without being keyed twice.** It is
  prepared, executed in rotations and weighings, validated, closed, and its report
  snapshot is generated from what was entered.
- **One action, one identified person.** Every action on operational data is
  attributed to a named user. There is no shared account on the weighing post.
- **A figure can be justified.** A correction keeps what it corrects, and the
  discharge activity log tells who did what, and when.
- **Quick to come back to on a fixed workstation.** A user who ticked the remembered
  connection does not retype their password every morning on the same browser.
- **A departure leaves no hole.** Deactivating a user cuts their access, on every
  browser, while their past actions stay visible.

## Principles

When two goals conflict, the order of these principles settles it.

1. **Security before comfort.** When in doubt about a session or an access, revoke it
   rather than leave it open.
2. **A controlled figure before a fast entry.** On the quay, an entry must not be
   slowed down more than needed, but an inconsistent weighing is not let through to
   keep the pace: it is stopped where it is entered.
3. **A correction never erases.** What was entered stays visible next to what
   corrects it.
4. **No leak of information.** A login refusal never tells whether the user exists or
   why it failed.
5. **The organization admin keeps control.** Access is created, withdrawn and given
   back by an organization admin; no self-service path goes around them.
6. **One gesture, one responsibility.** An invitation, a password reset, a password
   renewal and a password change are four different actions with their own names,
   screens and rules; none stands in for another.

## What the product will not do

- Sign in through an external identity provider (no single sign-on, no social login).
  Access is an identifier and a password owned by Portflow.
- Let anybody create their own access. There is no sign-up.

## Open questions for the human

- Multi-factor authentication and the list of a user's connected devices are neither
  planned nor excluded.
- The first organization admin of an operating organization is created outside the
  product, by a technical bootstrap of the delivery team. How is not a product
  decision.
- The product has no stated non-goal yet beyond access (for example whether it
  replaces or only feeds the documents a customer already receives). To settle when
  the other activities are discovered.
