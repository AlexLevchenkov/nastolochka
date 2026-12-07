# Product publication controls

Status: Implemented

## Goal

Let administrators control whether a product is available in the public
catalog, with new products unpublished by default.

## Scope

- Add a persisted publication state to products.
- Keep existing catalog products published when the migration is applied.
- Let administrators see every product and publish or unpublish it.
- Keep unpublished products out of the public catalog and prevent checkout.
- Keep seeded storefront products published.

## Out of scope

- Scheduled publication.
- Stock or inventory management.
- Product deletion behavior.

## User scenarios

- An administrator creates a product and sees it as unpublished by default.
- An administrator can publish or unpublish a product from the product list or
  editor.
- A customer sees and can order only published products.

## Functional requirements

1. A product has a boolean `isPublished` field, defaulting to `false` for new
   database records.
2. The migration preserves current products as published.
3. Newly created products default to unpublished, including when created by
   existing bulk-save paths. Seeded storefront products are explicitly
   published.
4. The public store snapshot includes only published products.
5. An authenticated administrator can retrieve all products, including
   unpublished products.
6. Administrators can persist publication changes. The product list displays
   the current state and offers a publish/unpublish action; the editor exposes
   the state with an unpublished default for new products.
7. Order creation rejects unpublished products, including products left in a
   stale client cart.

## Data and API

- Add `Product.isPublished` to the Prisma model and a migration that marks
  existing products published while setting the column default to `false`.
- Add an authenticated `GET /api/admin/products` endpoint for the complete
  administrative product list.
- Extend the existing product-save contract with `isPublished`.
- Filter public snapshots and checkout product lookups by publication state.

## UI behavior

- The product table shows a published or unpublished status and a direct action
  to change it.
- The product editor has a publication control. A newly opened product starts
  unpublished; publishing requires an explicit administrator action.
- After a status change, the admin list and public catalog refresh.

## Edge cases and errors

- Unauthenticated requests to the administrative product endpoint return 401.
- Checkout returns the existing unavailable-product error if any requested
  product is unpublished or missing.
- Database and save errors remain visible through the existing admin error
  handling.

## Acceptance criteria

- [x] New products are unpublished by default.
- [x] Existing products remain published after migration; seed products remain
  published.
- [x] Administrators can see all products and publish or unpublish any product.
- [x] Unpublished products are absent from the public store snapshot.
- [x] Checkout rejects unpublished products.
- [x] Automated tests cover publication persistence, admin access, public
  filtering, and checkout rejection.
- [x] Product component stories cover publication controls.

## Test plan

- [x] Unit tests for repository mapping, filtering, and save behavior.
- [x] API tests for admin authorization and unpublished-product checkout.
- [x] Storybook interaction test for changing publication state.
- [x] Run targeted tests, lint, typecheck, and production build.
- [x] Build Storybook.
- [x] Apply the migration and verify existing products stay published.

## Validation

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run build
```

## Open questions

None. Existing products are presumed to remain published; unpublished products
are presumed unavailable for both browsing and checkout.
