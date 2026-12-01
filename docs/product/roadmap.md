# Roadmap

Written from the discovery of authentication (issue #157). Three levels, no dates. Only
Now is broken down; Next and Later stay as titles. The activities are those of
`story-map.md`; the other activities of the product are added when they are discovered.

## Now: access to the product, end to end

The minimum in each activity that lets an organization admin bring a person in, that
person work under their own name, and the admin cut the access when they leave. A user
who forgot their password asks an organization admin for a password reset (decided in
the discovery of authentication).

Issues to create after the human has merged this page: one epic per activity, one
feature per action, in delivery order.

### Epic: Invite people

1. `Users: invite a person with a role`. An organization admin invites a person, who
   becomes a pending user with a role and an activation link to pass on.

### Epic: Activate access

2. `Login: accept an invitation`. A pending user opens their activation link and chooses
   an initial password, which makes them an active user.

### Epic: Log in and out

3. `Login: log in`. An active user establishes a session with their identifier and
   password; every refusal looks the same.
4. `Login: consult who I am logged in as`. The application knows the identity and role
   of the logged-in user, and whether a password renewal is required, on every page.
5. `Login: log out`. A user ends their session on this browser.
6. `Login: stay recognised on this browser`. A user who asked to be remembered at login
   comes back on the same browser without typing their password.
7. `Login: choose a new password after a reset`. A user with a password renewal
   requirement chooses a new password before reaching anything else.

### Epic: Manage access over time

8. `Users: consult the users and their access status`. An organization admin sees who
   has access, and in which status.
9. `Users: deactivate a user`. An organization admin cuts a user's access on every
   browser while their past actions stay visible.

### Epic: Keep a password safe

10. `Users: reset the password of a user`. An organization admin requires an active user
    to choose a new password, which unblocks a user who lost theirs.

Features 7 and 10 are the two halves of one flow: 10 is delivered after 7, but they
ship in the same release.

## Next

- Users: renew the activation link of a pending user
- Users: cancel an invitation
- Users: restore a cancelled invitation
- Users: remove a user whose access was never activated
- Login: tell a pending user that their activation link no longer works
- Login: change my own password
- Users: reactivate a deactivated user
- Users: change the role of a user
- Profile: update my own identity
- Users: update the identity of a user
- Users: consult the access status changes of a user

## Later

Nothing is planned yet. Multi-factor authentication and the list of a user's connected
devices are neither planned nor excluded (see the open questions of `vision.md`).
