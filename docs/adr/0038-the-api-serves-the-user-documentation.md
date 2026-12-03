# 0038. The API serves the user documentation and checks the session

Status: accepted (2026-12-02)

Completes ADR 0026, which left undecided whether the API or a reverse proxy checks the
session before `/docs` is served, and made that check wait for the hosting. The rest of
ADR 0026 stands.

Completes ADR 0015, whose consequences say that no route but those of the page of
`/api/docs` is served outside the OpenAPI document: the files under `/docs` are a second
exception.

## Context

The user documentation is a static site, served under `/docs` on the same origin as the web
app and the API, only to a user with a valid session (ADR 0026). The spec of the login
(#202) needs that check now: without a session, no page, asset or search index of the site
is given. The hosting is not decided, so nothing says yet whether a reverse proxy stands in
front of the API, nor what it can do.

The sessions are in PostgreSQL, and the API turns the cookie into the current user (ADR
0006). The alternatives:

- **A reverse proxy serves the files and checks the session**: the API serves no file, but
  the proxy has to ask the API whether each session is valid, and the protection depends on
  a hosting that is not chosen.
- **The API serves the files and checks the session**: the API has to serve static files,
  but the check is the one it already makes, and it works whatever the hosting.

## Decision

- **The API serves the built user documentation under `/docs` itself**, whatever the hosting.
- **It checks the session before it gives any file**: pages, assets and search index alike.
  The check is the one of the API's own sessions (ADR 0006), with no second mechanism for the
  documentation.
- **The built site reaches the API as files beside its binary**, not inside it. The Rust and
  Astro builds stay independent, and a page can be corrected without recompiling the API.
  Inside the binary, there would be a single deliverable, always the version of the API; but
  compiling the release API would need the site built first, and each correction would need a
  recompilation.
- **The files under `/docs` are served outside the OpenAPI document**, like the page of
  `/api/docs`: they are not part of the contract of the API.
- **The responses under `/docs` and under `/api/docs` carry `Cache-Control: no-store`.** A
  shared cache in front of the API could otherwise give someone without a session a response
  meant for a logged-in user.

## Consequences

- The check no longer waits for the hosting: #238 builds it, and it can be tested like the
  rest of the API.
- A reverse proxy, if the hosting has one, forwards `/docs` to the API. It never serves the
  files of the site itself: that would bypass the check.
- The deployment has to deliver the folder of the built site and tell the API where it is. The
  folder can be forgotten, or its version can differ from the API's.
- A change of the documentation reaches the users with a new build of the site given to the
  API.
- Each file requested under `/docs` costs the API a check of the session.
- The browser downloads the files again at each page. The site is small: 1.4 MB built today.
- #238 builds `Cache-Control: no-store` for `/docs`. The responses under `/api/docs` do not
  carry it yet.

## Not decided here

- The hosting, and whether it has a reverse proxy.
