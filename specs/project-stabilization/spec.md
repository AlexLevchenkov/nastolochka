# Project stabilization

Status: Partially implemented

## Goal

Remove discrepancies and weak areas found in the current implementation before
starting new major product features.

## Scope

- Correct UI text that describes database behavior incorrectly.
- Add explicit loading and error states for database-backed data.
- Remove unused database operation interfaces.
- Improve tests for data loading and repository/API boundaries.
- Add Storybook scenarios for the stabilized UI paths.
- Evaluate and, if approved by a breaking-change compatibility check, plan the
  Prisma 7 upgrade separately from this stabilization implementation.
- Update the current-state baseline only after implementation is confirmed.

## Out of scope

- Real authentication or admin authorization.
- Real payments or delivery-provider integrations.
- Real order persistence.
- Server-side cart persistence.
- New catalog or admin product fields.
- Production deployment configuration.
- Automatic dependency upgrades without explicit compatibility approval.

## User scenarios

### Admin status

An administrator opens `/admin` and sees information that accurately reflects
PostgreSQL/Prisma-backed data operations instead of a “no backend” label.

### Database loading

A customer or administrator opens a database-backed screen:

- While data is loading, an appropriate loading state is displayed.
- If loading succeeds, the store snapshot is shown.
- If loading fails, the failure is visible to the user.
- The UI does not silently present demo fallback data as live data.

### Mutations

After product, category or settings mutation:

- Loading and success/error states remain understandable.
- Failed mutations are reported through existing user-facing error UI.
- A successful mutation refreshes the relevant snapshot.

### Storybook

New or changed UI states can be inspected in Storybook without depending on
PostgreSQL or hidden fallback behavior.

## Functional requirements

### Admin presentation

- Replace “Демо · без бекенду” in the admin header.
- The replacement must describe the real demo/admin condition without claiming
  that backend data is absent.
- Use concise Ukrainian text.

### Database hook

- `useStoreDatabase()` must expose loading and error state.
- Loading and error states replace database-dependent page content.
- Initial fallback behavior must not hide an API failure.
- Demo snapshot fallback may remain as initial UI state only if its status is
  explicit to the user.
- A database request must be retryable or refreshable.
- Existing refresh behavior must remain available.
- Stale state must not be presented as a successful database result.

### Type cleanup

- Remove database operation interfaces that are not implemented or used.
- Keep only contracts that represent real behavior.
- Preserve `StoreDatabase`, `StoreRepository`, snapshot and request DTO types.

### Tests

Add tests for:

- Loading state entry.
- Successful snapshot loading.
- API failure handling and visible error state.
- Retry or refresh behavior if implemented.
- Admin header text.
- Database client success and error paths.
- Repository mapping and guarded mutation payloads.

Add or update Storybook scenarios for:

- Admin header in the database-backed state.
- Loading state.
- Error state.
- Successful snapshot state.

Tests must cover behavior, not constants or framework internals.

### Prisma dependency status

- Document the Prisma 6/`npm audit` finding.
- Do not run a forced dependency upgrade as part of the stabilization implementation.
- If Prisma 7 upgrade compatibility is included in a later step, create a separate
  compatibility spec and acceptance plan.

## Data and API

- No database schema changes are required in the stabilization pass.
- The existing `/api/store` endpoints remain the data boundary.
- No new public API endpoint is required unless tests reveal a missing contract.
- Loading/error data belongs to the React hook or component state.
- No Prisma client access may be introduced in components.

## UI behavior

- Loading states must be visible, concise and accessible.
- Error states must use an appropriate alert or status role.
- Retry actions must be present only when the retry behavior works.
- User-facing text must remain in Ukrainian.
- Existing shopping and admin flows must remain usable.

## Edge cases and errors

- `/api/store` returns a network failure.
- `/api/store` returns HTTP 500.
- `/api/store` returns malformed JSON or an unexpected payload.
- Refresh is triggered repeatedly.
- Refresh occurs after a component unmount.
- Database loading succeeds after fallback UI was rendered.
- Database loading fails after a previously successful snapshot.
- Category or product mutations fail after optimistic UI assumptions.

## Acceptance criteria

- [x] No UI text falsely says that the project has no backend.
- [x] Loading database data produces a visible loading state.
- [x] Database API failure produces a visible error state.
- [x] Demo fallback is not silently represented as live database data.
- [x] Successful loading replaces the fallback without stale-state leakage.
- [x] Refresh/retry behavior works or is omitted without dead controls.
- [x] Unused operation interfaces are removed or fully implemented.
- [x] StoreDatabase, StoreRepository and runtime guards remain type-safe.
- [x] New behavior has unit/component tests.
- [x] Changed visual states have Storybook stories or interaction scenarios.
- [x] `npm run lint` passes.
- [x] `npm run typecheck` passes.
- [x] `npm run test:unit` passes.
- [x] `npm test` passes.
- [x] `npm run build` passes.
- [x] `npm run build-storybook` passes.
- [x] No forced Prisma upgrade or unrelated dependency change is included.

## Test plan

- [ ] Unit tests for `useStoreDatabase()` loading, success and error paths.
- [x] Unit tests for API client and request guards.
- [x] Component test or Storybook scenario for admin header.
- [x] Component test or Storybook scenarios for loading/error states.
- [x] Repository test for mapping or mutation behavior where infrastructure permits.
- [ ] Manual `/` and `/admin` UI checks with network available.
- [ ] Manual `/` and `/admin` checks with `/api/store` blocked.
- [ ] Manual mutation failure check.

## Validation

```bash
npm run lint
npm run typecheck
npm run test:unit
npm test
npm run build
npm run build-storybook
```

## Rollout

Implementation will stay on `feat/project-stabilization`.
The baseline-spec update is proposed only after implementation and validation.
Baseline updates require confirmation before editing.
Merge and push require an explicit final request.

## Open questions

- Loading and error states replace database-dependent page content.
- The last successful snapshot is not displayed after an error.
- Retry should be manual with a visible "Повторити" action.
