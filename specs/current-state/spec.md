# Current project state

Status: Implemented baseline

## Goal

Describe the functionality and architecture already present in Nastolochka so
future specs build on an explicit baseline instead of repeating completed work.

## Scope

- Customer storefront.
- Product catalog and category browsing.
- Shopping cart UI.
- Admin UI protected by database-backed authentication.
- PostgreSQL persistence through Prisma.
- API-based data access.
- Unit, Storybook and build validation.

## Out of scope

- Real payment processing.
- Real delivery/provider integration.
- Server-side cart persistence.
- Public registration and password recovery.
- External identity providers and multi-factor authentication.

## Implemented routes

- `/` renders the storefront.
- `/admin` renders the authenticated admin UI.
- `/admin/login` renders the administrator login UI.
- `POST /api/admin/auth/login` creates an administrator session.
- `POST /api/admin/auth/logout` revokes an administrator session.
- `GET /api/admin/auth/me` returns the authenticated administrator.
- `GET /api/admin/checkout-config` returns delivery options and promotions to
  authenticated administrators.
- `GET /api/admin/products` lists published and unpublished products for
  authenticated administrators.
- `GET /api/admin/users` and `POST /api/admin/users` manage owner-visible accounts.
- `PATCH /api/admin/users/[id]` changes an account role.
- `DELETE /api/admin/users/[id]` deactivates an account.
- `PATCH /api/admin/password` changes an account password.
- `GET /api/admin/sessions` lists active sessions.
- `DELETE /api/admin/sessions/[id]` revokes one session.
- `DELETE /api/admin/users/[id]/sessions` revokes all account sessions.
- `POST /api/orders` creates or returns an idempotent customer order.
- `GET /api/admin/orders` lists persisted customer orders.
- `GET /api/admin/orders/[id]` returns order details.
- `PATCH /api/admin/orders/[id]/status` changes an order status.
- `GET /api/store` returns the store snapshot.
- `PUT /api/store/products` replaces/saves the provided product list.
- `POST /api/store/products` creates or updates one product, including its
  category assignments and primary category.
- `DELETE /api/store/products/[id]` deletes a product.
- `PUT /api/store/categories` creates or updates a category.
- `DELETE /api/store/categories/[name]` deletes an unused category.
- `PUT /api/store/delivery-options` updates a delivery option for an
  authenticated administrator.
- `PUT /api/store/promotions` creates or updates a promotion for an
  authenticated administrator.
- `DELETE /api/store/promotions/[code]` deletes a promotion for an
  authenticated administrator.
- `PUT /api/store/settings` updates store settings.

## Customer storefront

The storefront supports:

- Game listing and category filtering; products appear under every assigned
  category, while cards and detail pages show the primary category.
- Only published products appear in the public catalog; checkout rejects
  unpublished products, including stale cart entries.
- Search.
- Maximum price, two-player and sale filters.
- Cheap, expensive and popular ordering.
- Favorites in client state.
- Product details.
- Add/remove cart quantities.
- Checkout with database-backed delivery options and active promotions.
- Server-calculated, persisted orders using current database prices and
  checkout configuration.
- Store name, slogan and contact information from the store snapshot.
- Product cover imprint and default description from saved store settings.

The cart is browser-local under `nastolochka-cart`. It is not stored in PostgreSQL.

## Admin

The authenticated admin UI supports:

- Overview metrics derived from persisted orders and their creation dates.
- Product list, search and category filtering across all product assignments.
- Product create and edit with multiple optional categories and one explicitly
  selected primary category when assignments exist.
- Product publication controls; new products start unpublished, and admins can
  publish or unpublish products from the list or editor.
- Product delete.
- Category create and edit.
- Category delete with protection for categories that contain products.
- Store settings edit.
- Login and logout.
- Server-side session validation for `/admin` and admin mutation APIs.
- Protected API route checks are centralized in `withAdmin` and `withOwner`;
  `/admin` retains its independent server-side check, while public and
  login/logout routes remain unwrapped.
- Owner-only administrator account management.
- Administrator account creation and deactivation.
- Role changes between `owner` and `admin`.
- Password changes and session revocation.
- Persisted customer orders with item snapshots and contact data.
- Admin order details and status changes.
- Store settings, delivery options and promotion management.

Products, categories, store settings, delivery options, promotions, customer
orders, administrator accounts and sessions are persisted in PostgreSQL. Order
totals are not revenue because payment is not integrated. Customer order details
are available only through protected admin APIs, not the public store snapshot.
Passwords are stored only as scrypt hashes, while session records store hashed
random tokens. Administrator accounts have an `owner` or `admin` role. Owners
manage administrator accounts and sessions; regular administrators have no
account-management UI or API access.

## Database

PostgreSQL is the database provider. Prisma reads `DATABASE_URL`.

The project uses Prisma 7.10.1 and `@prisma/adapter-pg` for the PostgreSQL
runtime connection. `DATABASE_URL` is configured in `prisma.config.ts` and in
the generated Prisma client adapter; the `datasource` block no longer contains
a URL in `prisma/schema.prisma`.

The Prisma schema contains:

- `Category`
- `Product`
- `ProductCategory`
- `StoreSettings`
- `DeliveryOption`
- `Promotion`
- `CustomerOrder`
- `CustomerOrderItem`
- `AdminUser`
- `AdminSession`

Relations and fields are defined in `prisma/schema.prisma`.
`Product.isPublished` defaults to `false` for new records; the publication
migration preserves existing products as published, and seed products are
explicitly published.
Products may have no category assignments; each product with assignments has
exactly one primary assignment. Category deletion remains blocked while any
product is assigned to that category.

Schema migrations and initial database seed records are in
`prisma/migrations/` and `prisma/seed.ts`. Order records retain the delivery
label selected when the order was created.

Database access follows this flow:

```text
React component
  -> database client
  -> /api/store route
  -> StoreRepository
  -> PrismaStoreRepository
  -> PostgreSQL
```

The public store snapshot contains products, categories, store settings, enabled
delivery options and active promotions; it does not contain customer orders.
The snapshot includes published products only; the protected admin products
endpoint returns all publication states.
Product DTOs expose `categories: string[]` and
`primaryCategory: string | null`; category filters match any assignment.
Protected admin order APIs provide order details and creation timestamps.
UI code must not import Prisma or `@prisma/client`. Frequent source areas use
domain aliases such as `@components/*`, `@catalog/*`, `@admin/*`,
`@database/*`, `@store/*` and `@prisma-lib/*`.

## Contracts and validation

- `StoreSnapshot` contains database-backed products, categories, settings,
  enabled delivery options and active promotions.
- Products expose every assigned category and an optional primary category.
- `StoreDatabase` describes browser-to-server operations.
- `StoreRepository` describes server-side operations.
- Request DTO types are declared centrally.
- API requests use runtime guards instead of unstructured `Reflect.get` access.
- Product API validation requires a primary category among assigned categories,
  rejects duplicate or unknown categories, and allows an empty assignment list.
- API failures return `{ error: string }`.
- Invalid request payloads use status `400`.
- Server/repository failures use status `500`.

## Runtime data behavior

Mutable storefront and checkout data is loaded from PostgreSQL through
`StoreRepository` and the API. Seed records initialize the database; they are
not runtime fallbacks. Static presentation defaults remain typed constants in
`src/lib/store/static-data.ts`.

The React store hook starts with an empty snapshot while data is loading. It
shows the existing loading or error state rather than treating fallback records
as live data. Database-backed UI state refreshes after successful mutations.

Loading and error states replace database-dependent storefront and admin
content. The UI exposes a manual retry action on database failure. The admin
header displays the authenticated administrator.

## Testing

The project uses:

- Vitest unit tests.
- Storybook interaction testing through Playwright.
- ESLint.
- Strict TypeScript checking.
- Next.js production build.

Focused coverage includes database-backed store snapshots, checkout
configuration, API validation and authorization, server-side order totals,
admin order metrics, multi-category assignments, primary category selection,
categoryless products, publication filtering and persistence, admin product
authorization, unavailable unpublished products, and store loading/error
states. Storybook interaction tests cover category filtering and presentation,
product publication controls, checkout options, admin settings and
authenticated admin identity.

## Development rules

Rules are indexed in `AGENTS.md` and implemented as focused skills under
`.agents/skills/`.

Significant future features should be defined in `specs/<feature>/spec.md`
before implementation.
