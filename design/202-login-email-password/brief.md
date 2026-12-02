# Brief: Login and the operations dashboard of slice 1

Spec: #202, "Login: log in with an email and a password". Bounded contexts: `auth` (the
login page) and `users` (the user shown at the foot of the navigation).

Every label below is a proposal until the human merges the design pull request; the
new ones are listed in "Labels" for the human to confirm.

## Actor and context of use

- **Actor.** Any user of an operating organization (organization admin, operations
  admin, operations lead, observer), at a computer, indoors, with a mouse and a keyboard
  (ADR 0022). Also someone with no session who followed a shared link, and someone whose
  session has just expired.
- **Context.** Login is the door to everything Portflow serves: it is seen at the start
  of a working day, after the browser was closed, and after 8 hours without activity or
  12 hours after the last login. It must be fast to get through and say nothing about
  the accounts that exist.
- **Main user.** The operations lead, who works in Portflow at every shift (`CONTEXT.md`).
  The spec does not say which role logs in the most: a proposal, for the human to confirm.
- **Starting role.** None: whoever opens the login page is a visitor. Every role sees the
  operations dashboard, which is not drawn (see "Screens and states").
- **Templates.** The login page sits in the access layout (`AccessLayout`), the frame of
  the screens before the app layout, which version F changes (see "Gaps of the design
  system"). The operations dashboard sits in the app layout
  (`AppLayout`), the layout of the app once the user is logged in.

## Screens and states

### 1. Login page (`AccessLayout`)

The dark port on one side, decorative, not shown on a phone, where the form is centred. On the other, on a
plain surface, one column: the Portflow mark alone, the title (the one `h1`), one line
under it, then the login form: the email, the password with its control to show it, and
the submit button. No "forgot password" (out of scope).

| State | What shows |
|---|---|
| Empty | The form as it opens: both fields empty, no error, the button ready |
| Empty email | Submitted with an empty email: the error under the email field, its border `danger`; nothing sent |
| Invalid email | `ada.example.com`-like text typed, then the field lost focus: the error under the email field; nothing sent on submit |
| Empty password | Submitted with an email and an empty password: the error under the password field; nothing sent |
| Password shown (S13) | The control in the password field was pressed: the password is readable, the control now hides it |
| Submitting | The request runs: the submit button pending (`PendingButton`: spinner, `aria-busy`, cannot be pressed again), the values kept |
| Failed login | The failed-login message in an error toast (ADR 0021: an error no field can show), attached to no field; the email kept, the password field empty |
| Throttled | The throttling message in an error toast, distinct wording, no waiting time; the email kept, the password field empty |

A field error goes away as soon as the value is valid (ADR 0021, `useAppForm`): no
separate state is drawn for it.

### 2. Operations dashboard of slice 1 (`AppLayout`), not drawn

Not drawn, by decision of the human: it is built with `AppLayout` as documented, from this
description and from the labels below.

The navigation (`AppLayoutNav`): the logo alone in its header (`AppLayoutNavLogo`), no
section and no link (no business entry in slice 1), the logged-in user at its foot
(`AppLayoutNavFooter`: the circle with the initials, first and last name, then role, with no menu; see "Gaps of the design
system"). The content (`AppLayoutContent`): the header with the trigger of the navigation
and the breadcrumb, whose one step is the title of the page, the `h1` "Operations dashboard";
under it the welcome message with the first name. No data, no empty state with an
action (nothing can fill it in this slice), no success toast after login, no user menu.

| State | What shows |
|---|---|
| Nominal, desktop | The column of the navigation open on the left, the user at its foot |
| Nominal, phone | The header with the trigger, the title and the welcome message; the navigation closed |
| Navigation open, phone | The sheet of the navigation open: the logo, then the user at its foot |

### States that reuse what exists, not drawn

- **Redirect to the login page** (a protected page, a deep link, an expired session, an
  unknown path, `/docs`): the user sees the login page, the same artboards as above.
  Nothing tells them why (no "your session has expired" message): the spec asks for
  none, see "Questions on the spec".
- **A logged-in user who opens the login page**: sent on; nothing new shows.
- **The not-found page after login**: the existing route state (`RouteNotFound`, its
  title "This page does not exist" and its link "Go to the home page"), now inside the
  same app layout as the operations dashboard (navigation with the user at its foot).
  No new label, so no artboard.
- **The loading and error states of a route** (`RoutePending`, `RouteError`): the
  existing ones, inside the app layout.

## Roles

| Role | Login page | Operations dashboard | Foot of the navigation |
|---|---|---|---|
| Visitor (no authenticated session) | Shown | No access: sent to the login page (S8) | No access |
| Organization admin (starting role) | No access with a session: sent on (S9) | Shown | First name, last name, "Organization admin" (S7) |
| Operations admin | Same | Shown, the same | The same, "Operations admin" |
| Operations lead | Same | Shown, the same | The same, "Operations lead" |
| Observer | Same | Shown, the same | The same, "Observer" |

Only the name and the role of the user change from one role to another: no role has an
action, a business entry or a user menu in this spec. A user whose access status is not
active never gets past the login page (S5). The spec leaves no point open on what a role
sees or does.

## Versions

Version chosen: F, with the text 1 ("Log in to Portflow", "Your site's discharges, from
vessel to warehouse."), the Portflow mark alone, the error in a toast and the control to
show the password. The login page is drawn in full on the page `Final`, with its own
component, and only that page is exported in `mockup/`. The operations dashboard is not
drawn, by decision of the human.

The page has one row per state of the login page, the desktop (1280px) and the phone (390px)
side by side. The file that the screens share, `FinalLogin`, is not a screen: it is on a page of
its own, `Components`. The code has no such component: the page is built with the access
template (#214) and the form.

### Third set, page `Exploration 3`

The second set was set aside by the human: not plain enough, B above all, and its failed
login was not in a toast. The reference is now the login blocks of shadcn/ui
(https://ui.shadcn.com/blocks/login). Decided by the human: the failed login is an error
toast (ADR 0021), in every version. This set draws the login page alone, empty and failed,
on a desktop; the phone and the other states come with the version chosen.

| | A. Plain page | B. Card | C. Two halves | D. Proposed |
|---|---|---|---|---|
| Reference | `login-05` | `login-03` | `login-02` | `login-04` |
| Structure | Logo, title and form centred on `surface`, no card, no picture | Logo above a card, on `background` | Logo in the corner, form centred on the left half, port on the right half | One card on `background`: logo, title and form on its left, port on its right |

D takes the calm background and the card from B, the port from C, the logo close to the
title from A. Each needs a style issue on the access template: the picture leaves the
whole background, and the logo is drawn at 56px instead of 96px.

**E, asked by the human**, starts from B: the port picture fills the whole page, as
`AccessLayout` does today; the logo stands 56px above the card; a line under the title
("Enter your email and password to continue.", a proposal); a smaller card (360px instead
of 448px) with more room inside (40px and 32px of padding, 32px under the heading, 24px
between the fields). It keeps the structure of the template: only its sizes and its
spacing change, in a style issue.

**F, asked by the human** from a picture they gave: the dark port on the left (47% of the
width, decorative, no text on it), the form on `surface` on the right, under the logo, the
title and one line. Its fields are those of the design system. It shows a control to show
the password, drawn by hand in the mock-up: it needs an `InputGroupButton` (see "Gaps of
the design system"). The picture is the dark one in the light theme too: to decide.

E and F show the Portflow mark alone (`--app-logo-image`, 56px), without the name and the
tagline, asked by the human. The access template has the full logo only: a style issue,
with a larger file of the mark (it is 72px wide today, made for 36px).

### Second set, page `Exploration 2`

The first set was set aside: one centred card everywhere, its versions looked too much
alike. This set may leave the `AccessLayout` template. It keeps the tokens, the controls,
the logo and the port picture of the design system, and transposes structures seen on the
web, never a brand, a picture or a text.

| | A. Split screen | B. Typography | C. Immersive | D. Proposed |
|---|---|---|---|---|
| Axis | Two halves: the form on a plain surface, the port beside it | No picture and no card: a large title, a marine rule, a grid | The port fills the window, in the dark theme; the form is in a docked panel | The whole login on one line at the top, the port below |
| References | NWORX, Coda, Wise, Frontend AI | OptiFlow, Tines | Rive, Adobe Creative Cloud, HBO Max, Ricochet360 | The three others |
| Login, desktop | Form on the left, picture and logo on the right | Title on the left of the grid, form on the right | Full-height panel on the right | Title, email, password and button side by side |
| Login, phone | Picture as a band at the top, the form under it | One column, aligned left, no picture | Logo on the picture, a panel that rises from the bottom | Form at the top, the picture under it |
| Dashboard, desktop | Welcome on the left half, picture on the right half | Large welcome under a marine rule | Welcome centred on the picture, on a surface, in the dark theme | Welcome on a line, the picture under it |
| Dashboard, phone | Picture, then the welcome | The same, smaller | The same | Welcome, then the picture |

D borrows the plain surface under the form from A, the grid and the alignment from B, the
docked form and the wide picture from C. It is proposed because the login reads from left
to right in one line, and on a phone the keyboard covers the picture, not the form. Its
limit: a line holds two or three fields, so the longer access forms to come (user
invitation acceptance, password renewal) would stack their fields.

In every version the title is "Log in to Portflow", the failure is one lasting
line (`FieldError`) above the fields, and the user at the foot of the navigation is
`AppLayoutNavUser`, so that only the structure is compared. None of these settles the
undecided points.

Quick wins of composition: nothing of the form sits on the picture (A); the title and the
first field start on one line (B); on a phone, the form is under the thumb (C); one line
to read, and the form above the keyboard (D). Quick wins of behaviour, proposals the spec
does not have, for any version: the focus on the email when the page opens, and on the
empty password after a failed or throttled login.

What each needs from the design system, a style issue if it is chosen:

- A, B, C, D: a new or changed access template, for the structure of the login page.
- A, C, D: a part of the app layout for a picture in the content area. On the dashboard
  the picture holds the place of the data of slice 8, and leaves when they arrive.
- B: a type role larger than `text-page-title` (24px). It is drawn at 48px, 36px on a
  phone, a multiple of that token.
- C: access screens that are always dark, or the dark theme only when the user has it: to
  decide. In the light theme the same structure is drawn with the light picture.

### First set, page `Exploration`

The page `Exploration` of the mock-up (link at the end) compares four versions, with the
same data and the same labels but the title of the login page, which is undecided. It
draws the key states only: the empty form, the failed login, the operations dashboard
and, on a phone, its navigation open.

| | A. The form comes first | B. The answer comes first | C. Everything in one block | D. Proposed |
|---|---|---|---|---|
| Axis | The form is all there is, and nothing ever moves it | What Portflow has to say comes before what it asks, in a box of its own | The logo, the form and the answer share the card; the title and the welcome message share one line | A, with the best of B and C |
| Logo | Above the card | Above the card | In the card | Above the card |
| Title of the login page | Log in to Portflow | Log in to Portflow | Log in | Log in |
| Failed login | Error toast (ADR 0021), 4 seconds | `ErrorState` between the logo and the card, lasting | `FieldError` under the button, lasting | `FieldError` between the title and the form, lasting |
| Focus after a failure | Not moved | To the password | Not moved | To the password |
| Welcome message | First line of the page | Title of an `EmptyState` | In the header, at the end of the line | First line of the page |
| User in the navigation | `AppLayoutNavUser`, a button with no menu | `AppLayoutNavUser`, a button with no menu | Two lines of text | Two lines of text |

**D starts from A**: the shortest way to log in, with the two templates used as they are
documented, and a welcome message where the first data will come.

- From B, the message lasts and is read before the fields: a toast can leave before it is
  read, and the failure is what the user needs to try again.
- From C, the message is one line inside the card, not a second box; the title is short,
  as the logo above already names Portflow; the user is plain text, since the spec has no
  user menu to open.

Quick wins of composition, part of the versions:

- A: one column, the button as wide as the fields.
- B: the message is as wide as the form, on the way to the fields.
- C: the answer is next to the action that caused it.
- D: the message sits between the title and the fields, in the reading order.

Quick wins of behaviour, which the spec does not have: proposals, for the human.

- The email field has the focus when the login page opens (A, D).
- After a failed or throttled login, the focus goes to the empty password (B, D).
- The message leaves as soon as the user types again (C). With a lasting message, how it
  ends is to be decided: at the next attempt, or as soon as the user types.

The sides taken on the undecided points are proposals too: a toast or a lasting message,
the focus after a failure, the title, the user as a button or as text.

## Widths

Each state of the login page at a phone width (390px) and a desktop width (1280px). The access layout
is one column on a phone, centred, with no picture, and two sides from `md`
(768px): 47% for the picture, the rest for the form, its column up to 20rem wide. The app layout is a column from
`md` (768px) and a sheet below. The dashboard has no table, so no narrow form of a table.

Width of comparison (ADR 0033): desktop. The users are at a computer, indoors (ADR 0022).
The version chosen comes from the third set, drawn on a desktop only; its phone width was
drawn once it was chosen. The first two sets, older than ADR 0033, were drawn at both.

## Scenario, screen and state

The acceptance scenarios with something visible on screen. "Not drawn": the operations
dashboard, see "Screens and states". The others (cookie, CSRF,
input bounds, timing, throttling counts, expiry, independent browsers, protected
documentation contents) are checked through the API and change nothing that is drawn.

| Acceptance scenario | Screen | State | Artboards |
|---|---|---|---|
| S1 An active user logs in (operations dashboard, no success toast) | Operations dashboard | Nominal | Not drawn |
| S1 The first organization admin of the seed can log in | Operations dashboard | Nominal (role Organization admin) | Not drawn |
| S2 Email matched whatever its case or surrounding spaces | Login page | Submitting, then Operations dashboard | `Final-login-submitting-desktop`, `Final-login-submitting-phone`; the dashboard: not drawn |
| S3 An empty email is refused before sending | Login page | Empty email | `Final-login-empty-email-desktop`, `Final-login-empty-email-phone` |
| S3 An empty password is refused before sending | Login page | Empty password | `Final-login-empty-password-desktop`, `Final-login-empty-password-phone` |
| S3 An invalid email address is refused before sending | Login page | Invalid email | `Final-login-invalid-email-desktop`, `Final-login-invalid-email-phone` |
| S3 Errors wait for the field to lose focus, and go away once corrected | Login page | Empty, then Invalid email | `Final-login-empty-desktop`, `Final-login-empty-phone`, `Final-login-invalid-email-*` |
| S3 An email with spaces around it passes the form | Login page | Submitting | `Final-login-submitting-*` |
| S4 A wrong password gets the failed-login outcome | Login page | Failed login | `Final-login-failed-desktop`, `Final-login-failed-phone` |
| S4 After a failure, the email is kept and the password cleared | Login page | Failed login | `Final-login-failed-*` |
| S4 The failure is attached to no field | Login page | Failed login | `Final-login-failed-*` |
| S5 A user who is not active is refused like wrong credentials | Login page | Failed login | `Final-login-failed-*` |
| S6 The web app shows the throttling message | Login page | Throttled | `Final-login-throttled-desktop`, `Final-login-throttled-phone` |
| S7 The operations dashboard shows who is logged in | Operations dashboard | Nominal | Not drawn |
| S7 Each role is shown | Operations dashboard | Nominal, one role per user | Not drawn |
| S7 The operations dashboard holds no data and offers no logout | Operations dashboard | Nominal | Not drawn |
| S8 A protected page leads to the login page | Login page | Empty | `Final-login-empty-desktop`, `Final-login-empty-phone` |
| S8 A deep link comes back after login; the return path survives a failure | Login page, then the page | Empty, Failed login | `Final-login-empty-desktop`, `Final-login-failed-*` (the page itself is not drawn) |
| S8 An expired session leads back to the login page | Login page | Empty | `Final-login-empty-desktop`, `Final-login-empty-phone` |
| S8 An unknown path leads to the login page, then the not-found page | Login page, then not-found | Empty; existing route state | `Final-login-empty-desktop`; not-found not drawn (reused) |
| S8 The health page of the web app is gone | (none) | No screen | Not drawn |
| S9 A logged-in user is sent on from the login page | Operations dashboard | Nominal | Not drawn |
| S9 With an expired session, the login form | Login page | Empty | `Final-login-empty-desktop` |
| S10 A browser that discards its session cookies is logged out | Login page | Empty | `Final-login-empty-desktop` |
| S11 Another user logging in on the same browser takes it over | Operations dashboard | Nominal, the other user at the foot | Not drawn |
| S12 The user documentation leads to the login page, then back | Login page | Empty | `Final-login-empty-desktop` |
| S13 The password is shown, then hidden | Login page | Password shown | `Final-login-password-shown-desktop`, `Final-login-password-shown-phone` |

## Labels

The labels already in the web app are reused as they are: "This page does not exist",
"Go to the home page", "Loading…", "Something went wrong. Try again in a moment.",
"Try again". No approved mock-up exists yet in `design/`.

New labels, each a proposal for the human to confirm:

| Where | Proposed label | Note |
|---|---|---|
| Title of the login page | Log in to Portflow | Chosen by the human. CONTEXT.md: "Login", avoid "sign in" |
| Line under the title | Your site's discharges, from vessel to warehouse. | Chosen by the human |
| Name of the control that shows the password | Show password | Read by a screen reader only |
| The same, once the password is shown | Hide password | |
| Label of the email field | Email | The term is User Email; "Email" is its short form on the field. "User email" is the alternative |
| Label of the password field | Password | |
| Submit button | Log in | Same while pending: the spinner says it is working |
| Empty email | Enter your email | |
| Invalid email | Enter a valid email, like name@example.com | Same word, "email", as the empty-email error |
| Empty password | Enter your password | |
| Failed-login message | The email or the password is incorrect. Check them and try again. | The one message for every reason (unknown email, wrong password, user not active) |
| Throttling message | Too many failed attempts. Try again later. | No waiting time (S6) |
| Title of the operations dashboard (`h1`, breadcrumb) | Operations dashboard | The CONTEXT.md term |
| Welcome message | Welcome, Noor | The first name of the logged-in user, here an invented one |
| Accessible name of the navigation | Main navigation | Names the `nav` and the sheet on a phone |
| Accessible name of the trigger | Toggle navigation | The default of the atom is "Toggle sidebar" |
| Role, organization admin | Organization admin | The CONTEXT.md term, sentence case |
| Role, operations admin | Operations admin | |
| Role, operations lead | Operations lead | |
| Role, observer | Observer | |

The data of the mock-up is invented: Noor Haddad, `noor.haddad@example.com`.

## Components and template

- Login page: the access template, changed as version F (see "Gaps of the design system"),
  with `AccessLayoutProduct`, `AccessLayoutTitle` and `AccessLayoutDescription`; the form
  with `useAppForm` (`form.AppForm`, `form.Form`, `form.AppField`, `field.Field`,
  `field.Label`, `field.TextInput`, `field.Error`, `form.SubmitButton`), drawn in the
  mock-up with the atoms that molecule renders (`FieldGroup`, `Field`, `FieldLabel`,
  `Input`, `FieldLiveError`, `PendingButton`), and `InputGroup`, `InputGroupInput`,
  `InputGroupAddon` for the password. The email input: `type="email"`,
  `autoComplete="username"`; the password input: `type="password"` (`text` while shown),
  `autoComplete="current-password"`. The submit button spans the column (`self-stretch`),
  the one action of the screen. `Toaster` and `showErrorToast` for the failed-login and
  throttling messages.
- Operations dashboard: `AppLayout`, `AppLayoutNav`, `AppLayoutNavHeader`,
  `AppLayoutNavLogo`, `AppLayoutNavContent` (empty), `AppLayoutNavFooter`,
  `AppLayoutNavUser` without a menu (#216), `AppLayoutContent`,
  `AppLayoutHeader`, `AppLayoutTrigger`, `AppLayoutBreadcrumb`, `AppLayoutBreadcrumbPage`.
- Screens to stay consistent with: the route states of `apps/web/src/app/route-states/`
  and the app shell of `apps/web/src/shared/layout/app-shell.tsx`, which already titles
  each page with its breadcrumb.

## UX rules of `.claude/rules/frontend.md` that apply

- Forms (ADR 0021): one schema in `validators.onDynamic`; an error under its field,
  shown once the field lost focus or the form was submitted, gone as soon as it is
  corrected; a refusal of the API that names no field in a toast with its label; the
  button cannot be pressed again while the request runs. The one exception the spec
  makes: the password is cleared after a failed or throttled login, and takes the focus.
- The email field has the focus when the login page opens (the spec). The mock-up shows no
  focus ring: it is the one of the components.
- No success toast after login (the spec).
- Real elements: `<form>`, `<label>`, `<input>`, `<button>`; every control named.
- Responsive: usable from a phone to a wide screen, with no horizontal scroll; the
  templates carry the layout.
- Loading and error states of a read through the route states; the dashboard has no
  read of its own besides the session representation.
- UI copy in English.

## Gaps of the design system

Each is a style issue, delivered before the ticket that needs it. The mock-up draws them by
hand, with the tokens, until then.

- **The access template has no two sides** (#214). `AccessLayout` centres its content on the
  picture. Version F needs the picture beside the form from `md`, and no
  picture below, where the form is centred; always the dark picture, with no dimming since nothing is read on
  it; the form on `surface`, in a column up to 20rem wide with no card. The invitation and
  password renewal screens to come use the same template.
- **The access template has no mark alone** (#214). `AccessLayoutProduct` is the full logo. Version
  F shows the mark at 56px, still one image named "Portflow". Its file is 72px wide, made
  for 36px: a larger one is needed.
- **No control to show the password** (#215). The input group leaves the button of shadcn/ui out
  (`InputGroupButton`): a button with an icon, its name "Show password" or "Hide password",
  the focus ring of the tokens, a target of 24px at least. The molecule of the form needs
  a password field that uses it.
- **No user without a menu** (#216). `AppLayoutNavUser` is always a menu button, and the spec has
  no user menu (logout is #203). It keeps the circle with the
  initials, so that the user is still there when the navigation is collapsed.
- **The toasts cover the form on a small window** (#217). At 320x568 the toast at the bottom
  hides the password to type again or the button. It goes to the top below `md`; the
  mock-up still shows it at the bottom on a phone.

## Questions on the spec

- **Loading the session on first open.** Before it knows whether a session exists, the
  web app reads the session representation. What shows meanwhile is not said: the route
  pending state in which layout, or nothing.
- **The reason for a redirect.** After an expired session, the user lands on the login
  page with no word on why. The spec asks for none; a neutral line ("Your session has
  ended. Log in again.") would need a scenario.

Mock-up: https://claude.ai/artifact/4dKrRLcnr7gKTDt4J4pZrW
