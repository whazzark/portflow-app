# Story map

Written from the discovery of authentication (issue #157): only the activities about
access to the product are mapped. The other activities (maintain references, prepare a
discharge, execute, validate, close, report) are added when they are discovered.

Terms are those of `CONTEXT.md`. Each action is one line, phrased as what the user
does, with the actor. Most essential first, in each activity. The flow starts after the
bootstrap of the first organization admin, which is done outside the product.

## Backbone

Invite people, then Activate access, then Log in and out, then Keep a password safe,
then Manage access over time.

## Invite people

- Organization admin invites a person with a role (user invitation)
- Organization admin renews the activation link of a pending user
- Organization admin cancels the invitation of a pending user
- Organization admin restores a cancelled invitation
- Organization admin removes a user whose access was never activated

## Activate access

- Pending user accepts their invitation by choosing an initial password
- Pending user whose activation link no longer works is told so, without more detail

## Log in and out

- User logs in with their identifier and password
- User consults who they are logged in as: identity, role, and whether a password renewal is required
- User logs out
- User stays recognised on this browser at their next visits (remembered connection)
- User with a password renewal requirement chooses a new password (reached at login after a password reset or a user reactivation)

## Keep a password safe

- Organization admin resets the password of an active user
- User changes their own password, giving the current one

## Manage access over time

- Organization admin deactivates a user
- Organization admin consults the users and their access status
- Organization admin reactivates a deactivated user
- Organization admin changes the role of a user
- User updates their own identity (profile)
- Organization admin updates the identity of a user
- Organization admin consults the access status changes of a user

## Open points

Business questions the map raised, to settle in the spec of the action they touch, not
here: who consults which users per role, what a user who lost their password does,
which events end a session, which identity fields a user changes themselves.
