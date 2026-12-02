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
- **Starting role.** None to draw: whoever opens the login page is a visitor. Every role
  sees the operations dashboard, which is not drawn (see "Screens and states").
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
| Organization admin | No access with a session: sent on (S9) | Shown | First name, last name, "Organization admin" (S7) |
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
show the password. The login page is drawn in full on the page `Log in #202` of the canvas
`Portflow - Login and passwords` (link at the end). The operations dashboard is not drawn,
by decision of the human.

The page has one row per state of the login page, the desktop (1280px) and the phone (390px)
side by side. The file that the screens share, `LoginPage`, is not a screen: it is on a page of
its own, `Components`. The code has no such component: the page is built with the access
template (#214) and the form.

**Structure of F.** The dark port on the left (47% of the width, decorative, no text on it),
the form on `surface` on the right, under the mark, the title and one line, with no card. The
picture is the dark one in the light theme too. The fields are those of the design system.

**Why F.** Asked by the human from a picture they gave, after versions judged too much alike,
then not plain enough. The form is on a plain surface, nothing is read on the picture, and the
port says what Portflow is about.

## Widths

Each state of the login page at a phone width (390px) and a desktop width (1280px). The access layout
is one column on a phone, centred, with no picture, and two sides from `md`
(768px): 47% for the picture, the rest for the form, its column up to 20rem wide. The app layout is a column from
`md` (768px) and a sheet below. The dashboard has no table, so no narrow form of a table.

Width of comparison (ADR 0033): desktop. The users are at a computer, indoors (ADR 0022).
The phone width was drawn once the version was chosen.

## Scenario, screen and state

The acceptance scenarios with something visible on screen. "Not drawn": the operations
dashboard, see "Screens and states". The others (cookie, CSRF,
input bounds, timing, throttling counts, expiry, independent browsers, protected
documentation contents) are checked through the API and change nothing that is drawn.

| Acceptance scenario | Screen | State | Artboards |
|---|---|---|---|
| S1 An active user logs in (operations dashboard, no success toast) | Operations dashboard | Nominal | Not drawn |
| S1 The first organization admin of the seed can log in | Operations dashboard | Nominal (role Organization admin) | Not drawn |
| S2 Email matched whatever its case or surrounding spaces | Login page | Submitting, then Operations dashboard | `202-login-submitting-desktop`, `202-login-submitting-phone`; the dashboard: not drawn |
| S3 An empty email is refused before sending | Login page | Empty email | `202-login-empty-email-desktop`, `202-login-empty-email-phone` |
| S3 An empty password is refused before sending | Login page | Empty password | `202-login-empty-password-desktop`, `202-login-empty-password-phone` |
| S3 An invalid email address is refused before sending | Login page | Invalid email | `202-login-invalid-email-desktop`, `202-login-invalid-email-phone` |
| S3 Errors wait for the field to lose focus, and go away once corrected | Login page | Empty, then Invalid email | `202-login-empty-desktop`, `202-login-empty-phone`, `202-login-invalid-email-*` |
| S3 An email with spaces around it passes the form | Login page | Submitting | `202-login-submitting-*` |
| S4 A wrong password gets the failed-login outcome | Login page | Failed login | `202-login-failed-desktop`, `202-login-failed-phone` |
| S4 After a failure, the email is kept and the password cleared | Login page | Failed login | `202-login-failed-*` |
| S4 The failure is attached to no field | Login page | Failed login | `202-login-failed-*` |
| S5 A user who is not active is refused like wrong credentials | Login page | Failed login | `202-login-failed-*` |
| S6 The web app shows the throttling message | Login page | Throttled | `202-login-throttled-desktop`, `202-login-throttled-phone` |
| S7 The operations dashboard shows who is logged in | Operations dashboard | Nominal | Not drawn |
| S7 Each role is shown | Operations dashboard | Nominal, one role per user | Not drawn |
| S7 The operations dashboard holds no data and offers no logout | Operations dashboard | Nominal | Not drawn |
| S8 A protected page leads to the login page | Login page | Empty | `202-login-empty-desktop`, `202-login-empty-phone` |
| S8 A deep link comes back after login; the return path survives a failure | Login page, then the page | Empty, Failed login | `202-login-empty-desktop`, `202-login-failed-*` (the page itself is not drawn) |
| S8 An expired session leads back to the login page | Login page | Empty | `202-login-empty-desktop`, `202-login-empty-phone` |
| S8 An unknown path leads to the login page, then the not-found page | Login page, then not-found | Empty; existing route state | `202-login-empty-desktop`; not-found not drawn (reused) |
| S8 The health page of the web app is gone | (none) | No screen | Not drawn |
| S9 A logged-in user is sent on from the login page | Operations dashboard | Nominal | Not drawn |
| S9 With an expired session, the login form | Login page | Empty | `202-login-empty-desktop` |
| S10 A browser that discards its session cookies is logged out | Login page | Empty | `202-login-empty-desktop` |
| S11 Another user logging in on the same browser takes it over | Operations dashboard | Nominal, the other user at the foot | Not drawn |
| S12 The user documentation leads to the login page, then back | Login page | Empty | `202-login-empty-desktop` |
| S13 The password is shown, then hidden | Login page | Password shown | `202-login-password-shown-desktop`, `202-login-password-shown-phone` |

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

Mock-up: https://claude.ai/artifact/Nv6BBveUKBtxoXJGrkWYqs#page-spec-202
