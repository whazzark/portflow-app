# Story map

The user activities of the product in the order they happen, and the user actions under
each one. Terms are those of `CONTEXT.md`. Each action is one line, phrased as what the
user does, with the actor, most essential first.

Under each activity, a line separates the actions of the **MVP** (above) from the ones
that come after it (below). The MVP is the first release that can run a discharge from
the ship to its report. The line is a proposal until the human has merged this page.

The flow starts after the bootstrap of the first organization admin, which is done
outside the product.

## Backbone

1. Invite people
2. Activate access
3. Log in and out
4. Keep a password safe
5. Manage access over time
6. Maintain site references
7. Prepare a discharge
8. Run a shift
9. Record rotations and weighings
10. Follow discharges
11. Validate and close a discharge
12. Report

## 1. Invite people

MVP
- Organization admin invites a person with a role (user invitation)
- Organization admin renews the activation link of a pending user

After the MVP
- Organization admin cancels the invitation of a pending user
- Organization admin restores a cancelled invitation
- Organization admin removes a user whose access was never activated

## 2. Activate access

MVP
- Pending user accepts their invitation by choosing an initial password

After the MVP
- Pending user whose activation link no longer works is told so, without more detail

## 3. Log in and out

MVP
- User logs in with their identifier and password
- User knows who they are logged in as, and whether a password renewal is required
- User logs out
- User does not retype their password at each visit on a workstation they use daily (remembered connection)
- User with a password renewal requirement chooses a new password (reached at login after a password reset or a user reactivation)

## 4. Keep a password safe

MVP
- Organization admin resets the password of an active user

After the MVP
- User changes their own password, giving the current one

## 5. Manage access over time

MVP
- Organization admin consults the users and their access status
- Operations admin and operations lead consult the active users (to choose a shift responsible)
- Organization admin deactivates a user
- Organization admin reactivates a deactivated user

After the MVP
- Organization admin changes the role of a user
- User updates their own identity (profile)
- Organization admin updates the identity of a user
- Organization admin consults the access status changes of a user

## 6. Maintain site references

One activity, grouped by family of reference because each family has its own rules.
Every role consults the references it needs to prepare and run a discharge. The line
between the MVP and what follows is drawn in each group.

### Customers and transport companies

MVP
- Operations admin consults the customers and the transport companies
- Operations admin registers a customer with its customer code
- Operations admin registers a transport company
- Operations admin updates a customer or a transport company

After the MVP
- Operations admin archives a customer or a transport company, and reactivates it

### Trucks

MVP
- Operations admin consults the trucks
- Operations admin registers a truck with its registration, vehicle model, capacity and transport company
- Operations admin updates a truck

After the MVP
- Operations admin suspends a truck, and returns it to service
- Operations admin archives a truck, and reactivates it

### Docks and weighing areas

MVP
- Operations admin consults the docks and the weighing areas
- Operations admin registers a dock with its GPS location
- Operations admin registers a weighing area with its GPS location
- Operations admin updates a dock or a weighing area

After the MVP
- Operations admin archives a dock or a weighing area, and reactivates it

### Warehouses and their doors

MVP
- Operations admin consults the warehouses and their doors
- Operations admin registers a warehouse with its footprint
- Operations admin adds a door with its GPS location to a warehouse
- Operations admin updates a warehouse or a door

After the MVP
- Operations admin archives a warehouse, and reactivates it
- Operations admin archives a warehouse door on its own, and reactivates it

## 7. Prepare a discharge

MVP
- Operations lead creates a planned discharge with its vessel, dock and expected start
- Operations lead adds a customer and its product lots, with their expected quantity, to a planned discharge
- Operations lead assigns a warehouse door to a product lot
- Operations lead assigns trucks to a planned discharge
- Operations lead prepares a planned shift: time range, responsible, trucks, warehouse doors and weighing areas
- Operations lead consults the planned discharges
- Operations lead updates the vessel, dock or expected start of a planned discharge
- Operations lead removes a customer, a product lot or a door assignment from a planned discharge
- Operations lead withdraws a truck from the pool of a planned discharge
- Operations lead reschedules a planned shift
- Operations lead removes a planned shift
- Operations lead cancels a planned discharge

After the MVP
- Operations lead adds a product lot or assigns a warehouse door on an active discharge
- Operations lead reassigns the dock of an active discharge (dock reassignment)
- Operations lead releases a truck from an active discharge
- Operations lead corrects the vessel description or a product lot description, with a comment, after closure

## 8. Run a shift

MVP
- Operations lead starts the first shift of a discharge, confirming that the planned customers, product lots and door assignments match (discharge start confirmation)
- Operations lead starts a planned shift
- Operations lead completes a shift
- Operations lead starts a downtime with its reason
- Operations lead ends a downtime
- Operations lead changes the responsible of an active shift
- Operations lead changes the resources of an active shift

After the MVP
- Operations lead records a downtime after the fact
- Operations lead corrects a downtime, with a comment
- Operations lead cancels a downtime, with a comment

## 9. Record rotations and weighings

MVP
- Operations lead starts a rotation of an eligible truck with its empty weighing and a target warehouse door
- Operations lead records the loaded weighing of a rotation, and weighs again after a truck capacity exceedance
- Operations lead confirms the empty return of a truck, which completes its rotation, optionally with the empty weighing of its next rotation
- Operations lead corrects a weighing, with a comment, before the rotation is validated
- Operations lead cancels an in-progress rotation before loading, with a comment

After the MVP
- Operations lead corrects the weighing area of a rotation, with a comment
- Operations lead corrects the target warehouse door of a rotation, with a comment

## 10. Follow discharges

MVP
- User consults a discharge and its shifts
- User consults the rotations and weighings of a discharge
- User consults the realized tonnage of a discharge
- User consults the validation progress of a discharge

After the MVP
- User follows all the active discharges on the operations dashboard
- User sees the operational alerts of a discharge

## 11. Validate and close a discharge

MVP
- Operations lead consults the completed rotations still to validate
- Operations lead validates a completed rotation, with an optional comment
- Operations lead closes a discharge once its shifts are completed, with an optional comment

After the MVP
- Operations lead adjusts a validated rotation, with a comment

## 12. Report

MVP
- Operations lead generates a report snapshot of a discharge
- Operations lead generates the final discharge report once every non-cancelled rotation is validated
- User consults the report snapshots of a discharge
- User downloads a report snapshot as a PDF
- User consults who did what, and when, on a discharge (discharge activity log)

After the MVP
- User sees which report snapshots are outdated

## Open points

Business questions the map raised, to settle in the spec of the action they touch, not
here:

- Access: who consults which users per role; which events end a session, and what a
  user whose session ended loses of what they were entering; which identity fields a
  user changes themselves; deactivating the responsible of a shift that is not
  completed.
- Roles: what the observer consults and downloads; whether only an operations lead or
  above enters rotations at the weighing post.
- Preparation: cancelling a planned discharge is not a term of `CONTEXT.md`; its spec
  adds it. Which changes an active discharge accepts beyond the ones listed after the
  MVP.
- Rotations: the deposit at a warehouse door is not entered; the empty return
  confirmation completes the rotation (decided).
- Validation is irreversible in the MVP, without an adjustment of a validated rotation
  (decided): a wrong figure is corrected before validation only.
