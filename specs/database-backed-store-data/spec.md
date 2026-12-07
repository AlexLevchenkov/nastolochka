# Database-backed store data

Status: Approved

## Goal

Remove runtime mock data from the storefront and admin workflows. Read mutable
store data from PostgreSQL and keep only genuinely static presentation defaults
as code constants.

## Scope

- Read storefront categories from the database-backed store snapshot.
- Remove runtime `mockDb` data and the mock snapshot fallback.
- Persist checkout delivery options and promotions in PostgreSQL and manage them
  from the admin settings UI.
- Use persisted store settings throughout the storefront and make all existing
  settings editable in the admin.
- Show the authenticated administrator instead of a placeholder identity.
- Replace simulated admin overview values with metrics derived from persisted
  customer orders.
- Include the pending `layout.tsx` hydration-warning adjustment in this branch.

## Out of scope

- Payment processing or delivery-provider integration.
- Adding new delivery-provider workflows beyond configuring the existing
  `post` and `pickup` methods.
- Removing seed data used to initialize a database.
- Removing test and Storybook fixtures.
- Changing catalog, product, or category business rules beyond sourcing their
  runtime data from PostgreSQL.

## User scenarios

1. A visitor sees categories, products, store information, delivery options and
   active promotions loaded from the database.
2. A newly created, edited or deleted category is reflected in the storefront
   after a successful refresh.
3. An administrator configures delivery prices and promotions; checkout and
   server-side order totals use the same persisted values.
4. An administrator sees their real account identity in the admin header.
5. An administrator sees overview metrics based on persisted customer orders,
   not sample orders or synthetic dates.
6. During data loading or failure, the app shows its existing loading/error
   state instead of presenting mock records as live data.

## Functional requirements

- Remove production imports and use of `mockDb` and `store-data.ts`; retain
  ordinary constants for static UI labels, catalog filter bounds and product
  form defaults.
- Keep “Усі ігри” as a static catalog option, not a database category.
- Initialize the store hook without mock products, categories, orders or
  settings. Existing loading and error states must prevent incomplete data from
  being presented as a successful snapshot.
- Load `coverImprint` and `sampleProductDescription` from the saved store
  settings wherever they are displayed, and expose all store settings in the
  admin settings form.
- Remove example personal details from checkout placeholders and remove
  example-promotion messaging. Unknown promotion codes retain the current
  behavior: no discount is applied, and checkout may still proceed.
- Store configurable delivery option fields (`id`, label, note, price and
  optional free-shipping threshold) in PostgreSQL. The existing `post` and
  `pickup` methods remain the supported method identifiers.
- Store promotion codes and discount percentages in PostgreSQL, with an
  enabled/disabled state.
- Allow authenticated administrators to update delivery options and create,
  update, enable/disable and delete promotions through protected APIs and the
  admin settings UI.
- The order API must resolve delivery and promotion data from PostgreSQL and
  calculate totals on the server. It must not trust totals or discounts from the
  browser.
- Persist the selected delivery label on each new order so changing the current
  delivery configuration does not alter historical order details.
- Keep customer order details available through protected admin order APIs only;
  the public `/api/store` response must not contain customer orders or personal
  information.
- Use the authenticated user's username and role from `/api/admin/auth/me` in
  the admin header.
- Derive admin overview counts and totals from persisted orders. The weekly
  chart must use actual order creation dates; label order totals as order
  amounts, not revenue, because payment is not integrated.
- Remove admin notices that claim orders are fabricated or that changes are
  stored only in the browser.
- Seed the existing delivery options and promotion as initial database records.
  Seeded products, categories and store settings remain database content, not a
  runtime fallback.
- Add the existing `suppressHydrationWarning` change on `<html>` to this
  branch; it is a narrow allowance for attributes injected by browser
  extensions and does not suppress hydration checks on child elements.

## Data and API

- Add Prisma models and a migration for delivery options and promotions.
- Extend the public store snapshot with delivery options and enabled promotion
  data; remove customer orders from that public snapshot.
- Extend repository/database contracts and guarded APIs for delivery-option
  updates and promotion CRUD.
- Keep `/api/admin/orders` as the protected source for admin order details and
  include the fields needed for date-based overview metrics.
- Keep all Prisma access in the server-side repository or Route Handlers.

## UI behavior

- Catalog category tiles, directory and filter counts use the database snapshot.
- Store settings, product cover imprint and product detail copy use values from
  the database snapshot.
- Checkout renders configured delivery options and accepts database-backed
  active promotion codes.
- Admin settings provide controls for existing delivery methods, store
  information and promotions, with visible loading, success and error feedback.
- Admin overview uses actual persisted orders and handles an empty order list
  without invalid calculations.
- Loading and API failures remain visible; the UI must not silently fall back to
  static or mock store records.

## Edge cases and errors

- An empty category list remains valid; the static “Усі ігри” option remains
  available.
- A category with products cannot be deleted, preserving existing behavior.
- Duplicate promotion codes and invalid percentages/prices are rejected with a
  validation error.
- Disabled or unknown promotion codes produce no discount.
- Missing/disabled delivery methods cannot be used to create an order.
- A database failure during checkout configuration or order creation returns a
  visible error and does not clear the cart.
- An empty order list produces zero totals and a zero average order amount.
- Customer contact data is never included in the public store snapshot.

## Acceptance criteria

- [x] Production storefront and admin flows no longer depend on runtime mock
  data.
- [x] Storefront categories come from the database-backed snapshot.
- [x] The store hook does not display mock data while loading or after failure.
- [x] Static catalog/UI defaults remain static and “Усі ігри” is not persisted.
- [x] Delivery options and promotions are persisted and editable as specified.
- [x] Checkout display and server-side totals use the same database values.
- [x] All persisted store settings are rendered from and editable through the
  database-backed admin settings UI.
- [x] The admin header displays the authenticated administrator.
- [x] Admin overview metrics are derived from real persisted order data and
  dates.
- [x] Public `/api/store` responses do not include customer order data.
- [x] Seed data initializes the new configuration without becoming a runtime
  fallback.
- [x] The hydration-warning adjustment is included in this branch.

## Test plan

- [x] Repository and API tests for database-backed snapshot, delivery and
  promotion operations.
- [x] API tests for validation, admin authorization and server-side order totals
  using persisted configuration.
- [x] Tests proving unknown/disabled promotions and invalid delivery options are
  handled correctly.
- [x] Tests proving customer orders are absent from the public snapshot and
  remain available through authenticated admin routes.
- [x] Component/Storybook tests for database-backed categories, checkout options,
  admin settings and real admin identity.
- [x] Tests for overview metrics with recent, older and empty order sets.
- [x] Manual checks for category changes appearing in the storefront and
  delivery/promotion changes affecting checkout and created orders.

## Validation

```bash
npm run db:generate
npm run lint
npm run typecheck
npm run test:unit
npm run test:storybook
npm run build
npm run build-storybook
```

The migration and seed were applied to the configured database. The seed was
run without `ADMIN_USERNAME` and `ADMIN_PASSWORD` so it would not update the
existing administrator account.

## Open questions

- Resolved: delivery options and promotions are database-backed and manageable
  from the admin UI.
- Resolved: current delivery identifiers stay `post` and `pickup`; adding real
  provider integrations is out of scope.
- Resolved: seed records remain as initial database content; runtime fallback
  mock data and test/story fixtures are treated separately.
