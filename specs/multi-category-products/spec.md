# Multi-category products

Status: Implemented

## Goal

Allow each product to belong to zero or more categories while retaining one
explicit primary category for storefront presentation when categories are
assigned.

## Scope

- Replace the product-to-category one-to-many relationship with a
  many-to-many relationship.
- Preserve each existing product's current category as its only category and
  its primary category during migration.
- Update product contracts, persistence, admin editing and storefront filtering
  and presentation.

## Out of scope

- Changing category creation, editing or ordering.
- Allowing deletion of categories that are assigned to products.
- Supporting more than one primary category per product.

## User scenarios

- An administrator assigns several categories to a product and explicitly
  chooses one of them as primary.
- An administrator saves a product with no categories.
- A customer finds a product through any category assigned to it and sees its
  primary category on the product card and detail page.

## Functional requirements

- Products may have zero or more category assignments.
- A product with assignments must have exactly one primary category, and that
  primary category must also be assigned to the product. A product with no
  assignments has no primary category.
- A product appears in the storefront results and category counts for every
  category assigned to it.
- The product card and detail page show only the primary category; omit the
  category label when a product has no categories.
- The admin product editor supports assigning multiple categories and
  explicitly selecting a primary from the assigned categories.
- The admin product list displays all assigned categories and identifies the
  primary category. Products without assignments display “Без категорії”.
- Deleting a category remains blocked while at least one product is assigned
  to it, including when it is not that product's primary category.
- Renaming a category retains all product assignments.

## Data and API

- Use a relational join model for product-category assignments, including a
  primary marker.
- Update store and admin product DTOs and runtime guards to represent
  `categories: string[]` and `primaryCategory: string | null`.
- Reject duplicate category names, unknown category names, and a primary
  category that is not among the product's assigned categories.
- Persist a product and its category assignments atomically.
- Migrate existing `Product.categoryId` values into assignments, marking each
  existing assignment as primary; remove the obsolete single-category field.

## UI behavior

- The admin editor uses a multi-select category control and a primary-category
  selector limited to assigned categories.
- Clearing all category assignments clears the primary selection.
- Category filtering matches any assigned category; category counts include
  all matching products.
- Storefront cards and product details display the primary category only, or
  no category label if none is assigned.

## Edge cases and errors

- Saving a product with no categories is valid and stores no primary category.
- Saving a product with categories but no primary category is invalid.
- Changing assignments must not leave a primary category outside the assigned
  set.
- A category deletion request fails while any product is assigned to it.
- Existing product assignments survive the database migration and category
  renames.

## Acceptance criteria

- [x] A database migration converts each existing single-category assignment
      into a primary product-category assignment without losing products.
- [x] The database and repository support multiple category assignments and
      products with none.
- [x] Product create/update APIs validate category assignments and primary
      category consistency.
- [x] The admin editor can assign multiple categories, select a primary, and
      save a product without categories.
- [x] The admin list, category filter, storefront filter and category counts
      reflect all assignments.
- [x] Storefront cards and product details show only the primary category and
      omit it when none is set.
- [x] Category deletion remains blocked for every assigned category, and
      category renames retain assignments.

## Test plan

- [x] Unit tests cover request validation for empty, multiple, duplicate,
      unknown and inconsistent category assignments.
- [x] Repository tests cover persistence, primary selection, categoryless
      products, and category deletion protection for non-primary assignments.
- [x] Component/Storybook tests cover multi-category editing, primary
      selection, categoryless products and category-based filtering.
- [x] Migration/manual check confirms existing assignments are preserved and
      marked primary.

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

None. Storefront display, empty-category behavior, deletion protection and
primary-category selection were confirmed with the user.
