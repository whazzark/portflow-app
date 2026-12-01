# Vision

Terms are those of `CONTEXT.md`. This page is written from the discovery of
authentication (issue #157): it states the vision of the product as far as access to
it is concerned, and is refined when the other activities are discovered.

## Who uses Portflow, and where

Portflow is used by the people of the operating organization of one port site, to
manage bulk discharges. They reach it from two places:

- **The office, on a fixed workstation.** An organization admin invites people and
  manages their access; an operations admin configures the site; an operations lead
  prepares and follows discharges and reads reports.
- **The weighing post, on a fixed workstation.** People enter rotations and weighings
  there.

The product is not reached from the public: nobody gets in without an invitation from
an organization admin of their operating organization.

## The problem

Everything a person enters in Portflow, a rotation, a weighing, a correction, becomes
operational data of the site, and a discharge is reported on afterwards. Without
authentication that carries a role:

- nobody can tell who did what, so a doubtful figure cannot be traced to a person;
- anybody who reaches the product can change operational data, instead of the people
  responsible for it.

## What success looks like

- **One action, one identified person.** Every action on operational data is
  attributed to a named user. There is no shared account on the weighing post.
- **Quick to come back to on a fixed workstation.** A user who ticked the remembered
  connection does not retype their password every morning on the same browser.
- **A departure leaves no hole.** Deactivating a user cuts their access, on every
  browser, while their past actions stay visible.

## Principles

When two goals conflict, the order of these principles settles it.

1. **Security before comfort.** When in doubt about a session or an access, revoke it
   rather than leave it open.
2. **No leak of information.** A login refusal never tells whether the user exists or
   why it failed.
3. **The organization admin keeps control.** Access is created, withdrawn and given
   back by an organization admin; no self-service path goes around them.
4. **One gesture, one responsibility.** An invitation, a password reset, a password
   renewal and a password change are four different actions with their own names,
   screens and rules; none stands in for another.

## What the product will not do

- Sign in through an external identity provider (no single sign-on, no social login).
  Access is an identifier and a password owned by Portflow.
- Let anybody create their own access. There is no sign-up: a user exists because an
  organization admin invited them.

## Open questions for the human

- Multi-factor authentication and the list of a user's connected devices are neither
  planned nor excluded: they are not in the Now release and are to be decided
  when it is next.
- The first organization admin of an operating organization is created outside the
  product, by a technical bootstrap of the delivery team. The product starts at the
  invitations that admin sends. How that bootstrap is done is not a product
  decision.
