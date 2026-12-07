# Centralized admin API route guards

Status: Implemented

## Goal

Remove repeated authentication and authorization response boilerplate from
protected API handlers while preserving existing access rules and responses.

## Scope

- Add reusable `withAdmin` and `withOwner` wrappers for Next.js Route Handlers.
- Pass the authenticated user and route context to wrapped handlers.
- Apply wrappers to all API handlers that currently call `requireAdmin` or
  `requireOwner`.
- Preserve owner-only restrictions, including conditional owner checks for
  changing another administrator's password.
- Keep `/admin` page authentication through its existing server-side session
  check.

## Out of scope

- Moving authentication exclusively to Next.js Proxy or a URL allowlist.
- Changing login/logout behavior, session storage, roles, or authorization
  semantics.
- Reworking authorization for server actions or other non-route code.

## User scenarios

- An unauthenticated request to an admin-only API still receives the current
  authentication error response.
- A non-owner still receives the current forbidden response on owner-only APIs.
- An authenticated admin or owner reaches the existing route logic with its
  identity and dynamic route parameters intact.

## Functional requirements

1. `withAdmin` validates the session once, returns the existing 401 response
   when no active admin session exists, and passes the admin identity to the
   handler.
2. `withOwner` validates the session and owner role once, returning the existing
   403 response and route-specific message when access is denied.
3. Wrapped handlers retain Next.js request and async `params` typing.
4. Every API handler currently performing a direct `requireAdmin` or
   `requireOwner` guard uses the corresponding wrapper, except for conditional
   authorization inside a route that otherwise permits all administrators.
5. Session details needed by a handler are made available without repeating
   session validation.
6. Existing public API handlers and login/logout routes remain unwrapped.
7. The `/admin` server page continues to enforce authentication independently
   and redirect unauthenticated users to `/admin/login`.

## Data and API

- Add server-only route guard helpers under `src/lib/auth/`.
- No endpoint URLs, request/response payloads, or database schema change.
- Preserve existing authentication and authorization status codes and error
  messages.

## UI behavior

- No intended UI behavior change.
- The protected admin page retains its existing redirect behavior.

## Edge cases and errors

- Expired, revoked, or inactive-user sessions remain denied by the existing
  session validator.
- Dynamic route `params` remain awaitable and available to handlers.
- Owner endpoints retain their current route-specific forbidden messages.

## Acceptance criteria

- [x] Shared admin and owner wrappers centralize session checks and denial
  responses.
- [x] All currently protected API handlers use the wrappers without changing
  their access semantics.
- [x] Dynamic route contexts and required session details remain available.
- [x] Public and login/logout endpoints remain unaffected.
- [x] `/admin` still performs its server-side session check and redirects.
- [x] Tests cover unauthorized, non-owner, authorized, and dynamic-context
  behavior.

## Test plan

- [x] Unit tests for both wrappers, including authorization responses and
  handler arguments.
- [x] Existing API authorization tests pass after route conversion.
- [x] Run lint, typecheck, unit tests, and production build.

All validation commands completed successfully:

- `npm run lint`
- `npm run typecheck`
- `npm run test:unit`
- `npm run build`

## Validation

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run build
```

## Open questions

None. API route handlers will opt into the appropriate wrapper explicitly;
Next.js Proxy will not be the sole authorization boundary.
