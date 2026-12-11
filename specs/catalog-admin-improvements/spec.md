# Catalog and admin improvements

Status: Implemented

## Goal

Make storefront price and player-count filters useful across the full catalog,
make product editing complete, clarify popularity ordering, and let
administrators manage publication status for multiple products efficiently.

## Scope

- Replace the fixed price-filter ceiling with a catalog-derived range that
  supports editing both endpoints numerically and with one dual-handle slider.
- Store each product's supported player-count range and filter by any supported
  count.
- Expose every persisted, customer-facing product field in the admin editor.
- Rank storefront products by the quantity of product units in persisted orders.
- Add publication filtering and bulk publish/unpublish actions to the admin
  product list.

## Out of scope

- Storefront price or player-count configuration in admin settings.
- Changing how customer orders are paid or fulfilled.
- Changing category assignment or product deletion behavior.

## User scenarios

- A customer can enter minimum and maximum prices directly or adjust either
  handle on one slider; all controls stay synchronized.
- A customer can filter games by a player count supported exactly or within a
  game's inclusive player-count range.
- An administrator can create or edit all customer-facing product details,
  including its minimum and maximum player counts.
- A customer can sort games by how many units have been ordered, and the sort
  label reflects that meaning.
- An administrator can filter products by publication status, select matching
  products, and publish or unpublish them together.

## Functional requirements

1. The storefront price filter has editable minimum and maximum numeric values
   and one slider with separate minimum and maximum handles. Changing any
   representation updates the others immediately.
2. The minimum price cannot exceed the maximum. The filter includes products
   whose prices are within the selected inclusive range.
3. The slider's lower bound is zero. Its upper bound and the initial maximum
   filter value are derived from the highest-priced published product in the
   loaded catalog; no fixed product-price ceiling is used.
4. Product player counts are represented by positive integer `minPlayers` and
   `maxPlayers` values, with `minPlayers <= maxPlayers`. Equal values represent
   an exact count; a larger maximum represents an inclusive range.
5. The product editor lets an administrator set both player-count bounds.
   Existing player-count values are migrated without changing their meaning.
6. The storefront offers player counts supported by published products.
   Selecting count `n` includes a product exactly when
   `minPlayers <= n <= maxPlayers`.
7. The admin editor can create and edit all persisted customer-facing product
   fields: name, subtitle, category assignments and primary category, price,
   optional old price, color, ink, art, player-count bounds, duration, age,
   optional badge, and publication state. Product identifiers remain
   system-managed.
8. The storefront's popularity sort orders products by the total quantity of
   their line items across persisted orders, descending. Products with equal
   quantities use ascending product ID as a stable tie-breaker. This measures
   ordered quantity, not confirmed or paid sales.
9. The admin product list can filter by all, published, or unpublished products
   in addition to its existing search and category filters.
10. Administrators can select individual filtered products or all filtered
    results, then publish or unpublish the selection in one action. A bulk
    action changes only selected products and reports failures through the
    existing admin error handling.
11. Public catalog data exposes only the popularity ordering needed by the
    storefront; order details and buyer data remain protected.

## Data and API

- Replace the persisted free-form product player-count string with integer
  minimum and maximum fields, updating product DTOs, runtime guards, repository
  mapping, and admin/store API contracts.
- Add a migration that converts existing exact player counts and ranges to
  their equivalent bounds without losing product data.
- Return published products in deterministic popularity order, derived from
  persisted `CustomerOrderItem.quantity` totals. Do not expose order line items
  or customer information in the public response.
- Support updating publication state for a validated set of product IDs through
  an authenticated admin operation; reject malformed IDs and handle unknown
  products using the existing API error conventions.
- Persist product edits and bulk publication changes using existing repository
  and authorization patterns.

## Rollout and migration

- Apply the player-count migration before deploying the application version
  that reads `minPlayers` and `maxPlayers`.
- Existing exact counts and ranges are converted in place; no product records
  are recreated.

## UI behavior

- Show minimum and maximum price inputs alongside a single dual-handle slider.
  Keep both endpoints valid when either endpoint is edited, and reset the range
  to zero through the highest current catalog price.
- Present available player-count values as a storefront filter. Display each
  product's supported range in the existing player-count product presentation.
- Keep all product editor sections expanded and group controls into:
  "Основне" (name, subtitle, and categories), "Ціна й акція" (prices and badge),
  "Параметри гри" (player bounds, duration, and age), "Оформлення" (colors and
  art), and "Публікація" (publication state).
- Label popularity sorting so customers understand it is based on ordered
  quantity.
- Add a publication-status filter, per-product selection, select-all-filtered
  behavior, and explicit bulk publish and unpublish actions. Show the number of
  selected products and prevent an empty selection from triggering a request.
- Refresh the admin list and public catalog after successful product or bulk
  status changes.

## Edge cases and errors

- An empty published catalog must not produce an invalid slider range or a
  non-finite value.
- Numeric price input must reject non-numeric values and preserve
  `minimum <= maximum` throughout edits.
- Player counts must be positive integers; reject a missing or inverted range.
- Existing exact player counts migrate to equal bounds; existing ranges retain
  both endpoints.
- A player-count filter option is available only when at least one published
  product supports it.
- Products with no order items receive zero ordered quantity and sort after
  products with one or more ordered units.
- Bulk actions on products that are no longer available or fail persistence
  must return an explicit error and must not report success for failed updates.
- Unauthenticated bulk publication requests are rejected using existing admin
  authorization behavior.

## Acceptance criteria

- [x] Price minimum and maximum can be edited numerically and with two handles
      on one shared slider track, and all controls remain synchronized.
- [x] Price filtering enforces a valid inclusive range and derives its ceiling
      from the highest-priced published product.
- [x] Existing product player values migrate to validated minimum/maximum
      fields, and the admin editor can set the range.
- [x] Player-count filtering matches exact values and inclusive ranges.
- [x] The admin product editor creates and edits every customer-facing product
      field listed in the requirements.
- [x] The product editor presents all fields in the agreed, always-expanded
      sections for basic details, pricing, game parameters, appearance, and
      publication.
- [x] Popularity sorting follows ordered-unit totals with a stable tie-breaker,
      and the UI label explains its meaning.
- [x] Admins can filter products by publication state and bulk publish or
      unpublish selected filtered products.
- [x] API, repository, and component tests plus targeted migration validation
      cover the added behavior and relevant error cases.

## Test plan

- [x] Component tests cover price range synchronization, bounds, empty
      catalogs, and the single track with two handles.
- [x] Unit and repository tests cover player-count validation and inclusive
      filter matching.
- [x] API and repository tests cover product-field persistence, popularity
      ranking, and authorized bulk publication updates, including failures.
- [x] Storybook interaction tests cover price and player-count filters, the
      grouped complete product editor, and publication filtering and bulk
      actions.
- [x] A temporary PostgreSQL fixture verifies migration of exact and ranged
      player counts. A browser check confirms that moving a slider handle by
      pointer or keyboard updates the numeric input; Storybook confirms the
      popularity label is clear.
- [x] Run targeted tests, lint, typecheck, Storybook tests/build, and production
      build.

## Validation

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run test:storybook
npm run build
npm run build-storybook
```

## Open questions

None. Player counts are modeled as per-product minimum and maximum integers.
Popularity is based on ordered quantities in persisted orders, not confirmed
payments.
