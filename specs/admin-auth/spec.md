# Admin authentication

Status: Implemented

## Goal

Restrict access to the administration panel and admin mutations to authenticated
accounts stored in PostgreSQL.

## Scope

- Multiple administrator accounts with a username and password.
- Login and logout for `/admin`.
- Server-side session validation.
- Protection of the admin page and store mutation APIs.
- Account provisioning and password management through the database/seed tooling.

## Out of scope

- Public registration or password recovery.
- Role-based permissions beyond the administrator role.
- OAuth, SSO or external identity providers.
- Multi-factor authentication.
- Customer accounts.

## User scenarios

1. An administrator opens `/admin` without a valid session and is redirected to
   `/admin/login`.
2. A valid administrator enters credentials and receives a secure session cookie.
3. An authenticated administrator opens and uses the admin panel.
4. An authenticated administrator logs out and is redirected to login.
5. An inactive account or an account with invalid credentials cannot log in.
6. A request to an admin mutation API without a valid session returns `401`.

## Functional requirements

- Store administrator accounts in PostgreSQL.
- Store password hashes, never plaintext passwords.
- Verify credentials using a timing-safe password comparison.
- Store only a session-token hash in the database.
- Issue an `HttpOnly`, `Secure` in production, `SameSite=Lax` session cookie.
- Use a session lifetime of 8 hours.
- Delete or invalidate the session on logout.
- Return generic login errors so account existence is not disclosed.
- Require authentication for all admin mutations.

## Data and API changes

Add `AdminUser` and `AdminSession` Prisma models:

- `AdminUser`: unique username, password hash, active status and timestamps.
- `AdminSession`: random token hash, user relation, expiry and timestamps.

Add Route Handlers:

- `POST /api/admin/auth/login`
- `POST /api/admin/auth/logout`
- `GET /api/admin/auth/me`

Add Next.js proxy logic for optimistic `/admin` route protection. Route Handlers
must independently verify the session and must not rely solely on proxy checks.

Protect existing mutation endpoints:

- `POST` and `PUT` product endpoints.
- `DELETE` product endpoint.
- `PUT` category endpoint.
- `DELETE` category endpoint.
- `PUT` settings endpoint.

The public `GET /api/store` endpoint remains public.

## UI behavior

- `/admin/login` displays username and password fields, validation errors and a
  submit state.
- Successful login redirects to `/admin`.
- Logout is available from the admin UI.
- Expired or invalid sessions redirect to `/admin/login`.
- Admin loading and database error states remain unchanged after authentication.

## Edge cases and errors

- Invalid JSON or missing credentials return `400`.
- Invalid or inactive credentials return `401` with a generic message.
- Missing, expired or revoked sessions return `401` for protected APIs.
- Database or session creation failures return `500`.
- Cookie deletion remains safe for already logged-out users.
- Expired sessions are rejected and may be cleaned up opportunistically.

## Acceptance criteria

- [x] `/admin` redirects unauthenticated users to `/admin/login`.
- [x] Valid credentials create a database-backed session and login cookie.
- [x] Invalid, missing or inactive credentials cannot create a session.
- [x] Authenticated users can load `/admin` and perform store mutations.
- [x] Logout invalidates the session.
- [x] Protected mutation APIs reject requests without a valid session.
- [x] Public store reads remain accessible.
- [x] Passwords and raw session tokens are never stored in client-visible data.
- [x] Added behavior has focused unit/API/component coverage.

## Test plan

- [x] Unit tests for password hashing and verification.
- [x] Unit/API tests for login and session validation.
- [x] API tests proving protected mutations reject unauthenticated requests.
- [x] Component or Storybook coverage for login states and logout where practical.
- [x] Manual login, logout and protected-route checks.

## Validation

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run build
```

## Open questions

- Resolved: accounts are stored in PostgreSQL.
- Password provisioning: resolved for initial implementation by Prisma tooling
  and seed configuration; no public account-management UI.
