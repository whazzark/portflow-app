# 0024. The values of a form's controls

Status: accepted (2026-12-01)

Completes ADR 0021 on the values a form's Zod schema reads, now that the form family
binds a checkbox, a select and a radio group. The rest of ADR 0021 stands.

## Context

ADR 0021 writes one Zod schema per form, "on the values the user types: the text of
each input", and binds the state of a field to the atoms `Label`, `Input` and `Button`.
The style review of the form (issue #60) bound three more controls to a field, each on
its atom: `field.Checkbox`, `field.Select` and `field.RadioGroup`. A checkbox does not
hold a text, and a select or a radio group holds the value of the option chosen, not
something the user typed. Read literally, ADR 0021 leaves their schema undecided.

## Decision

- **The schema reads the raw value of each control**, as the control holds it:
  - an input: its text, as before;
  - a checkbox: a boolean;
  - a select or a radio group: the value of the option chosen, the empty string while
    none is.
- What ADR 0021 says of those values stays: the schema lives in `features/<context>/model/`,
  only spares a round trip, and a mapper next to it turns the values into the body of
  the request; the pointer function maps the body back to the fields.
- The form family binds each control to its atom (`Input`, `Checkbox`, `Select`,
  `RadioGroup`), and a screen composes only its `form.*` and `field.*` parts inside
  `form.AppForm`: it never imports an atom for its form.

## Consequences

- A schema writes `z.boolean()` for a checkbox and an enumeration of the option
  values for a select or a radio group, with the empty string refused when a choice is
  required.
- The mapper turns an option value into what the contract expects; the schemas of the
  forms and of the responses still never share a schema (ADR 0020).
