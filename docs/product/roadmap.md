# Roadmap

What Portflow builds and in which order (ADR 0028). The slices are the milestones of
the repository, and the themes are its epics (ADR 0029).

This page decides the scope and the order. It decides no behaviour: the spec of a
feature does. The names are those of `CONTEXT.md`.

## The MVP

The MVP is the shortest chain that takes one discharge from its preparation to its
final discharge report without paper: log in, manage the users, configure the site
references, prepare a discharge, run it, validate its rotations and generate its
report.

What comes after the MVP: corrections after the fact, the consultation of the
discharge activity log, the operations dashboard, and the life of site references and
user accesses (archiving, suspension, invitations that go wrong).

## Slices

Each slice is a usable step of the product. Slice 6 is the last one of the MVP.

| # | Milestone | Scope |
|---|---|---|
| 1 | `1 · Log in to the application` | MVP |
| 2 | `2 · Manage users and their access` | MVP |
| 3 | `3 · Configure the site references` | MVP |
| 4 | `4 · Prepare a discharge` | MVP |
| 5 | `5 · Run a discharge` | MVP |
| 6 | `6 · Validate rotations and report a discharge` | MVP |
| 7 | `7 · Correct and trace operations` | Post-MVP |
| 8 | `8 · Follow operations in real time` | Post-MVP |
| 9 | `9 · Manage the life of references and accesses` | Post-MVP |

## Features by theme

A theme is an epic. The number is the slice of the feature. A feature is one user
action; its title here is the title of its issue.

### Login and passwords

Bounded context: `auth`.

| Feature | Slice |
|---|---|
| Login: log in with an email and a password | 1 |
| Login: log out | 1 |
| Passwords: renew a password when it is required | 2 |
| Login: stay connected on a browser | 9 |
| Passwords: change one's own password | 9 |

### Organization, users and roles

Bounded context: `users`.

| Feature | Slice |
|---|---|
| Users: invite a user with a role | 2 |
| Users: accept an invitation | 2 |
| Users: consult the users of the operating organization | 2 |
| Users: change the role of a user | 2 |
| Users: deactivate a user | 2 |
| Users: reactivate a user | 2 |
| Passwords: reset the password of a user | 2 |
| Users: renew a user activation link | 9 |
| Users: cancel a user invitation | 9 |
| Users: restore a user invitation | 9 |
| Users: remove a pending user | 9 |
| Users: update the identity of a user | 9 |
| Profile: update one's own identity | 9 |
| Users: consult the access status changes of a user | 9 |

Slice 1 also needs the operating organization and its first organization admin to
exist. No screen creates them: it is a chore of slice 1, not a feature.

### Site references

Bounded context: `references`.

Each cell is one feature per action, for example `Customers: add a customer`.

| Site reference | Consult, add, update | Archive, reactivate | Other |
|---|---|---|---|
| Customers | 3 | 9 | |
| Transport companies | 3 | 9 | |
| Trucks | 3 | 9 | Suspend, return to service: 9 |
| Docks | 3 | 9 | |
| Weighing areas | 3 | 9 | |
| Warehouses, with their footprint | 3 | 9 | |
| Warehouse doors | 3 | 9 | |

### Discharge preparation

Bounded context: `discharges`.

| Feature | Slice |
|---|---|
| Discharges: create a planned discharge | 4 |
| Discharges: consult the discharges and one discharge | 4 |
| Discharges: update a planned discharge | 4 |
| Product lots: add a product lot to a discharge | 4 |
| Warehouse doors: assign a warehouse door to a product lot | 4 |
| Trucks: assign trucks to a discharge | 4 |
| Shifts: plan a shift | 4 |
| Shifts: reschedule a planned shift | 7 |
| Shifts: remove a planned shift | 7 |
| Trucks: withdraw a truck from the pool of a planned discharge | 7 |

### Shifts and downtimes

Bounded context: `discharges`.

| Feature | Slice |
|---|---|
| Shifts: start the first shift and confirm the discharge start | 5 |
| Shifts: start a following shift | 5 |
| Shifts: complete a shift | 5 |
| Downtimes: start and end a downtime | 5 |
| Discharges: close a discharge | 5 |
| Downtimes: enter a downtime retrospectively | 7 |
| Downtimes: correct a downtime | 7 |
| Downtimes: cancel a downtime | 7 |
| Shifts: adjust the responsible or the resources of an active shift | 7 |
| Discharges: reassign the dock of an active discharge | 7 |

### Rotations and weighings

Bounded context: `discharges`.

| Feature | Slice |
|---|---|
| Rotations: start a rotation with an empty weighing | 5 |
| Weighings: record a loaded weighing, truck capacity exceedance included | 5 |
| Rotations: confirm the empty return, with or without continuation | 5 |
| Rotations: cancel a rotation | 5 |
| Discharges: follow the realized tonnage and the validation progress | 5 |
| Weighings: correct a weighing before validation | 6 |
| Rotations: validate a rotation | 6 |
| Rotations: correct the target warehouse door | 7 |
| Weighings: correct the weighing area of a rotation | 7 |
| Rotations: adjust a validated rotation, truck capacity breach included | 7 |

### Reports and activity log

Bounded context: `reporting`.

| Feature | Slice |
|---|---|
| Reports: generate a report snapshot | 6 |
| Reports: download a report snapshot | 6 |
| Reports: generate the final discharge report | 6 |
| Reports: mark a report snapshot as outdated after a rotation adjustment | 7 |
| Discharges: correct the vessel description after closure | 7 |
| Product lots: correct a product lot description after closure | 7 |
| Activity log: consult and filter the discharge activity log | 7 |

### Operations dashboard

Bounded context: `discharges`.

| Feature | Slice |
|---|---|
| Dashboard: follow the active discharges in real time | 8 |
| Dashboard: see the operational alerts | 8 |

## Choices of scope

- **The discharge activity log is recorded from slice 4**, although it is consulted
  only in slice 7: the first discharges keep their history.
- **No operations dashboard in the MVP.** The list of discharges and the page of one
  discharge are enough to start.
- **A user invitation is sent by email**, which adds a chore to slice 2: sending mail.
- **No archiving in the MVP.** A site reference added by mistake stays visible until
  slice 9.
- **No self-service password recovery.** `CONTEXT.md` has only the password reset by
  an organization admin, so the roadmap has nothing else.

## How it reaches GitHub

Once this page is merged: the nine milestones, the eight epics, and the feature
issues of slice 1 only. The features of a later slice are created when it is next
(ADR 0029).
