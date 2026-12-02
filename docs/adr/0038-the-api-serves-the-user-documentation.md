# 0038. The API serves the user documentation and checks the session

Status: accepted (2026-12-02)

Completes ADR 0026, which left undecided whether the API or a reverse proxy checks the
session before `/docs` is served, and made that check wait for the hosting. The rest of
ADR 0026 stands.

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

## Consequences

- The check no longer waits for the hosting: #238 builds it, and it can be tested like the
  rest of the API.
- A reverse proxy, if the hosting has one, forwards `/docs` to the API. It never serves the
  files of the site itself: that would bypass the check.
- The API needs the built site of `apps/docs` where it runs. A change of the documentation
  reaches the users with a new build of the site given to the API.
- Each file requested under `/docs` costs the API a check of the session.

## Not decided here

- The hosting, and whether it has a reverse proxy.
- How the built site reaches the API: inside its binary, or as files beside it.
- How the routes of `/docs` stand beside the OpenAPI document. The consequences of ADR 0015
  say that no route but those of the page of `/api/docs` is served outside it.
