# Admin account management

Status: Implemented

## Goal

Allow administrators to manage administrator accounts and active sessions from
the protected admin UI.

## Scope

- Create and deactivate administrator accounts.
- Change passwords for the current account and accounts managed by an owner.
- View a list of active administrator sessions.
- Revoke one selected session or all sessions for one account.
- Add a database-backed administrator role: `owner` or `admin`.
- Provision the initial account as `owner`.
- Protect account-management APIs independently in addition to proxy/page checks.
- Prevent accidental loss of all owner access.

## Out of scope

- Public account registration.
- Public password recovery or reset links.
- Email notifications.
- OAuth and external identity providers.
- Multi-factor authentication.
- Customer account management.
- Audit-log records beyond session timestamps.

## User scenarios

1. An owner opens account management and sees existing administrators.
2. An owner creates a new active administrator with a username and temporary
   password.
3. An owner or the account holder changes a password.
4. An owner deactivates an administrator account.
5. An owner revokes a selected session or all sessions belonging to an account.
6. An administrator tries to open account management and receives a forbidden
   response if the account role is `admin`.
7. The application prevents the last owner from being deactivated or changing
   to a non-owner role.

## Functional requirements

- Store the administrator role in `AdminUser`.
- Restrict account-management operations to active users with the `owner` role.
- Allow an account holder to change only their own password.
- Allow an owner to change the password of any administrator account.
- Never store or return plaintext passwords.
- Use scrypt password hashing for new and changed passwords.
- Require a password of at least 12 characters.
- Return a generic credential error for invalid login attempts.
- Display only active users and sessions by default.
- Reject operations that would deactivate or demote the last owner.
- Revoke all sessions for an account when that account is deactivated.
- Revoke the current session after a password change when the user changes
  their own password.
- Keep public `/api/store` reads unchanged.

## Data and API changes

Extend `AdminUser` with:

- `role`: `owner` or `admin`.

Add protected Route Handlers:

- `GET /api/admin/users`
- `POST /api/admin/users`
- `PATCH /api/admin/users/[id]`
- `DELETE /api/admin/users/[id]`
- `GET /api/admin/sessions`
- `DELETE /api/admin/sessions/[id]`
- `DELETE /api/admin/users/[id]/sessions`
- `PATCH /api/admin/password`

Authorization rules:

- Account list and account mutations require an active `owner`.
- Password change requires the current account for self-service or an active
  `owner` for another account.
- Session listing and session revocation require an active `owner`.

Existing login and session validation must verify that the `AdminUser.role`
field is available to authorized UI and API checks.

Seed/configuration:

- `ADMIN_USERNAME` and `ADMIN_PASSWORD` remain provisioning values.
- The seeded initial account is assigned the `owner` role.

## UI behavior

- Add an `Адміністратори` section to the protected admin sidebar.
- Show a table of username, role, status and creation date.
- Add a create-account form with username, password and role.
- Show an inline edit form for role and password changes.
- Require confirmation before deactivation or session revocation.
- Show a password-change form for the current account.
- Show active sessions with account username, creation time and expiry time.
- Mark the current session clearly.
- Hide or disable account-management actions for non-owner accounts.
- Preserve the existing loading, database error and success/error message states.

## Edge cases and errors

- Duplicate usernames return `400`.
- Username or password validation failure returns `400`.
- An account lookup for a missing user returns `404`.
- A missing or invalid session returns `401`.
- A non-owner account attempting management returns `403`.
- Repository/database failures return `500`.
- Deactivation of the last owner returns `409`.
- Revoking the last owner session is allowed if another owner remains.
- Self-password changes revoke the old session and redirect to login.
- An owner changing another account password revokes that account's sessions.

## Acceptance criteria

- [x] An owner can create an administrator account.
- [x] An owner can deactivate an administrator account.
- [x] Deactivation revokes all sessions for that account.
- [x] A non-owner cannot access account-management APIs or UI actions.
- [x] A user can change their own password.
- [x] An owner can change another account password.
- [x] Password changes invalidate the appropriate sessions.
- [x] An owner can list active sessions.
- [x] An owner can revoke one session or all sessions for one account.
- [x] The last owner cannot be deactivated or demoted.
- [x] Existing login and logout behavior remains working.
- [x] Password and raw session values are never exposed by API responses.

## Test plan

- [x] Unit tests for role guards and password-policy validation.
- [x] Unit/API tests for account creation, update, deactivation and password change.
- [x] Unit/API tests for session listing and selected/all-session revocation.
- [x] API tests proving non-owner accounts receive `403`.
- [x] API tests proving unauthenticated requests receive `401`.
- [x] Component/Storybook tests for account tables, forms and session actions.
- [x] Manual owner/admin account-management checks.
- [x] Manual last-owner protection and session revocation checks.

## Validation

```bash
npm run db:generate
npm run lint
npm run typecheck
npm run test:unit
npm run test:storybook
npm run build
npm run db:deploy
```

## Open questions

- Resolved: only active accounts with the `owner` role may manage accounts and
  sessions.
- The initial account created from `ADMIN_USERNAME` and `ADMIN_PASSWORD`
  is provisioned as `owner`.
